import { collection, doc, query, where, getDoc, getDocs, runTransaction, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase'
import type { Track, Portfolio, Holding } from '../types'
import {
  calculatePurchasePrice,
  getPurchasePercent,
  getSeasonStatus,
  normalizePurchasePercent,
  isFeeFreeTradingPeriod,
  type PurchasePercentages,
  type SeasonPricingOverride,
} from './seasons'

export const STARTING_CAPITAL = 10_000
export const MAX_PORTFOLIO_SIZE = 25

export async function ensurePortfolio(uid: string) {
  if (!db) throw new Error('Firebase is niet beschikbaar.')
  const ref = doc(db, 'portfolios', uid)
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref)
    if (!snapshot.exists()) {
      transaction.set(ref, {
        cash: STARTING_CAPITAL,
        holdings: {},
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    }
  })
}

function readPurchasePercentages(data: Record<string, unknown>): PurchasePercentages {
  return {
    active: normalizePurchasePercent(data.purchasePercentActive),
    finalMonth: normalizePurchasePercent(data.purchasePercentFinalMonth),
    offSeason: normalizePurchasePercent(data.purchasePercentOffSeason, 150),
  }
}

async function getTradeSettings(transaction: import('firebase/firestore').Transaction) {
  if (!db) throw new Error('Firebase is niet beschikbaar.')
  const settingsSnapshot = await transaction.get(doc(db, 'settings', 'game'))
  const data = settingsSnapshot.exists() ? settingsSnapshot.data() : {}
  if (data.gameEnabled === false) throw new Error('De spelmodus staat momenteel uit.')

  const override: SeasonPricingOverride = data.seasonPricingOverride === 'active'
    || data.seasonPricingOverride === 'final-month'
    || data.seasonPricingOverride === 'off-season'
    ? data.seasonPricingOverride
    : 'auto'
  const offSeasonThroughDecemberDay = Number.isInteger(data.offSeasonThroughDecemberDay)
    ? Math.max(14, Math.min(31, Number(data.offSeasonThroughDecemberDay)))
    : 14
  const season = getSeasonStatus(new Date(), override, offSeasonThroughDecemberDay)
  const feeFree = isFeeFreeTradingPeriod(new Date())
  const startupPhaseEnabled = data.startupPhaseEnabled !== false
  const purchasePercent = feeFree ? 100 : getPurchasePercent(startupPhaseEnabled, season.phase, readPurchasePercentages(data))
  return { purchasePercent, feeFree }
}

export async function buyTrack(uid: string, track: Track) {
  if (!db) throw new Error('Firebase is niet beschikbaar.')
  if (!Number.isInteger(track.rank) || track.rank < 1 || track.rank > 2000 || track.price !== 2001 - track.rank) {
    throw new Error('De gegevens van dit nummer zijn ongeldig. Vernieuw de pagina en probeer opnieuw.')
  }

  const ref = doc(db, 'portfolios', uid)
  const quizProfileRef = doc(db, 'quizProfiles', uid)
  const transactionRef = doc(collection(db, 'transactions'))
  await runTransaction(db, async (transaction) => {
    const { purchasePercent } = await getTradeSettings(transaction)
    const quizProfileSnapshot = await transaction.get(quizProfileRef)
    const portfolioCapacity = MAX_PORTFOLIO_SIZE + (quizProfileSnapshot.exists() ? Math.max(0, Number(quizProfileSnapshot.data().purchasedSlots || 0)) : 0)
    const purchasePrice = calculatePurchasePrice(track.price, purchasePercent)
    const snapshot = await transaction.get(ref)
    if (!snapshot.exists()) throw new Error('Je portfolio is nog niet aangemaakt. Vernieuw de pagina en probeer opnieuw.')
    const portfolio = snapshot.data() as Portfolio
    const key = String(track.rank)
    if (portfolio.holdings?.[key]) throw new Error('Je hebt dit nummer al in je portfolio.')
    if (Object.keys(portfolio.holdings ?? {}).length >= portfolioCapacity) throw new Error(`Je portfolio is vol. Je kunt maximaal ${portfolioCapacity} nummers bezitten.`)
    if (portfolio.cash < purchasePrice) throw new Error('Je hebt onvoldoende vrij saldo voor dit nummer.')

    const at = Date.now()
    transaction.set(transactionRef, { playerId: uid, type: 'buy', rank: track.rank, title: track.title, artist: track.artist, amount: purchasePrice, at })
    transaction.update(ref, {
      cash: portfolio.cash - purchasePrice,
      [`holdings.${key}`]: {
        rank: track.rank,
        title: track.title,
        artist: track.artist,
        year: track.year,
        price: purchasePrice,
        originalPurchasePrice: purchasePrice,
        purchasePercent,
        basePrice: track.price,
        rankHistory: track.rankHistory ?? {},
        boughtAt: at,
        purchaseTransactionId: transactionRef.id,
      },
      lastPurchase: { transactionId: transactionRef.id, rankKey: key, rank: track.rank, price: purchasePrice, basePrice: track.price, purchasePercent, at },
      updatedAt: serverTimestamp(),
    })
  })
}

export async function sellTrack(uid: string, holding: Holding): Promise<number> {
  const firestore = db
  if (!firestore) throw new Error('Firebase is niet beschikbaar.')
  const ref = doc(firestore, 'portfolios', uid)
  const transactionRef = doc(collection(firestore, 'transactions'))
  const key = holding.holdingId || String(holding.rank)

  // Resolve the original immutable buy transaction. New holdings carry its ID;
  // legacy holdings are matched by exact identity, paid amount and purchase time.
  const portfolioSnapshot = await getDoc(ref)
  if (!portfolioSnapshot.exists()) throw new Error('Je portfolio kon niet worden gevonden.')
  const portfolio = portfolioSnapshot.data() as Portfolio
  const current = portfolio.holdings?.[key]
  if (!current) throw new Error('Dit nummer staat niet meer in je portfolio.')

  let purchaseTransactionId = current.purchaseTransactionId
  let purchaseRecord: Record<string, unknown> | undefined
  if (purchaseTransactionId) {
    const purchaseSnapshot = await getDoc(doc(firestore, 'transactions', purchaseTransactionId))
    if (purchaseSnapshot.exists()) purchaseRecord = purchaseSnapshot.data() as Record<string, unknown>
  } else {
    const boughtAt = Number(current.boughtAt)
    const recordedPaidAmount = Number(current.originalPurchasePrice)
    if (!Number.isInteger(boughtAt) || boughtAt <= 0 || !Number.isInteger(recordedPaidAmount) || recordedPaidAmount < 0) {
      throw new Error('Deze oudere positie mist een betrouwbare oorspronkelijke aankoopdatum of aankoopprijs. Verkoop is geblokkeerd om een onjuist puntenbedrag te voorkomen. Laat de beheerder deze positie controleren.')
    }
    const history = await getDocs(query(collection(firestore, 'transactions'), where('playerId', '==', uid)))
    const candidates = history.docs
      .filter((d) => {
        const record = d.data()
        const historicalRanks = Object.values(current.rankHistory ?? {}).filter((rank): rank is number => Number.isInteger(rank))
        const sameDisplayIdentity = record.title === current.title && record.artist === current.artist
        const sameHistoricalRank = Number.isInteger(record.rank) && historicalRanks.includes(Number(record.rank))
        return record.type === 'buy'
          && (sameDisplayIdentity || sameHistoricalRank)
          && Number.isInteger(record.at)
          && Number(record.at) <= boughtAt
          && Number(record.amount) === recordedPaidAmount
      })
      // Prefer the exact original timestamp; the title/artist may have changed at rollover.
      .sort((a, b) => {
        const aAt = Number(a.data().at), bAt = Number(b.data().at)
        const aExact = aAt === boughtAt ? 1 : 0, bExact = bAt === boughtAt ? 1 : 0
        return bExact - aExact || bAt - aAt
      })
    if (!candidates.length) {
      throw new Error('De oorspronkelijke aankoop kon niet in de transacties worden teruggevonden. Verkoop is geblokkeerd om een onjuist puntenbedrag te voorkomen. Laat de beheerder deze positie controleren.')
    }
    // If multiple legacy buys have the same timestamp and exact paid amount,
    // they produce the same 90% payout; the latest matching record is safe.
    purchaseTransactionId = candidates[0].id
    purchaseRecord = candidates[0].data() as Record<string, unknown>
  }

  if (!purchaseTransactionId || !purchaseRecord
    || purchaseRecord.playerId !== uid
    || purchaseRecord.type !== 'buy'
    || !Number.isInteger(purchaseRecord.amount)
    || Number(purchaseRecord.amount) < 0
    || !Number.isInteger(current.originalPurchasePrice)
    || Number(purchaseRecord.amount) !== Number(current.originalPurchasePrice)
    || !Number.isInteger(current.boughtAt)
    || Number(current.boughtAt) <= 0
    || !Number.isInteger(purchaseRecord.at)
    || Number(purchaseRecord.at) > Number(current.boughtAt)
    || (current.purchaseTransactionId && Number(purchaseRecord.at) !== Number(current.boughtAt))) {
    throw new Error('De oorspronkelijke aankoop kon niet worden geverifieerd. Verkoop is geblokkeerd om misbruik van punten te voorkomen.')
  }

  const originalPrice = Number(purchaseRecord.amount)
  const purchaseId = purchaseTransactionId

  const salePrice = await runTransaction(firestore, async (transaction) => {
    const { feeFree } = await getTradeSettings(transaction)
    const snapshot = await transaction.get(ref)
    if (!snapshot.exists()) throw new Error('Je portfolio kon niet worden gevonden.')
    const latestPortfolio = snapshot.data() as Portfolio
    const latest = latestPortfolio.holdings?.[key]
    if (!latest) throw new Error('Dit nummer staat niet meer in je portfolio.')
    if (!Number.isInteger(latest.boughtAt)
      || Number(latest.boughtAt) < Number(purchaseRecord?.at)
      || Number(latest.originalPurchasePrice) !== originalPrice
      || latest.title !== current.title
      || latest.artist !== current.artist
      || (latest.purchaseTransactionId && latest.purchaseTransactionId !== purchaseId)
      || (latest.purchaseTransactionId && Number(latest.boughtAt) !== Number(purchaseRecord?.at))) {
      throw new Error('De positie is ondertussen gewijzigd. Vernieuw de pagina en probeer opnieuw.')
    }

    const at = Date.now()
    const payout = latest.droppedFromEdition ? 0 : feeFree ? latest.price : Math.floor(originalPrice * 0.9)
    if (!Number.isInteger(payout) || payout < 0) throw new Error('De actuele waarde van deze positie is ongeldig.')
    transaction.set(transactionRef, {
      playerId: uid,
      type: 'sell',
      rank: latest.rank,
      title: latest.title,
      artist: latest.artist,
      amount: payout,
      originalPrice,
      payoutRate: latest.droppedFromEdition ? 0 : feeFree ? 1 : 0.9,
      purchaseTransactionId: purchaseId,
      at,
    })
    const nextHoldings = { ...(latestPortfolio.holdings ?? {}) }
    delete nextHoldings[key]
    transaction.update(ref, {
      cash: latestPortfolio.cash + payout,
      holdings: nextHoldings,
      lastSale: {
        transactionId: transactionRef.id,
        purchaseTransactionId: purchaseId,
        rankKey: key,
        rank: latest.rank,
        price: payout,
        originalPrice,
        payoutRate: latest.droppedFromEdition ? 0 : feeFree ? 1 : 0.9,
        at,
      },
      updatedAt: serverTimestamp(),
    })
    return payout
  })
  return salePrice
}

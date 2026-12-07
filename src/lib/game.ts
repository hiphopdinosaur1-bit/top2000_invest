import { collection, doc, query, where, getDocs, runTransaction, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase'
import type { Track, Portfolio, Holding } from '../types'
import { getSeasonStatus, type SeasonOverride } from './seasons'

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

async function assertGameAllowsTrade(transaction: import('firebase/firestore').Transaction) {
  if (!db) throw new Error('Firebase is niet beschikbaar.')
  const settings = await transaction.get(doc(db, 'settings', 'game'))
  const data = settings.exists() ? settings.data() : {}
  if (data.gameEnabled === false) throw new Error('De spelmodus staat momenteel uit.')
  const override: SeasonOverride = data.seasonOverride === 'open' || data.seasonOverride === 'closed' || data.seasonOverride === 'auto'
    ? data.seasonOverride
    : data.marketOpen === false ? 'closed' : 'auto'
  if (!getSeasonStatus(new Date(), override).marketOpen) throw new Error('De markt is gesloten volgens de seizoenskalender of de beheerdersinstelling.')
}

export async function buyTrack(uid: string, track: Track) {
  if (!db) throw new Error('Firebase is niet beschikbaar.')
  if (!Number.isInteger(track.rank) || track.rank < 1 || track.rank > 2000 || track.price !== 2001 - track.rank) {
    throw new Error('De gegevens van dit nummer zijn ongeldig. Vernieuw de pagina en probeer opnieuw.')
  }

  const ref = doc(db, 'portfolios', uid)
  const transactionRef = doc(collection(db, 'transactions'))
  await runTransaction(db, async (transaction) => {
    await assertGameAllowsTrade(transaction)
    const snapshot = await transaction.get(ref)
    if (!snapshot.exists()) throw new Error('Je portfolio is nog niet aangemaakt. Vernieuw de pagina en probeer opnieuw.')
    const portfolio = snapshot.data() as Portfolio
    const key = String(track.rank)
    if (portfolio.holdings?.[key]) throw new Error('Je hebt dit nummer al in je portfolio.')
    if (Object.keys(portfolio.holdings ?? {}).length >= MAX_PORTFOLIO_SIZE) throw new Error(`Je portfolio is vol. Je kunt maximaal ${MAX_PORTFOLIO_SIZE} nummers bezitten.`)
    if (portfolio.cash < track.price) throw new Error('Je hebt onvoldoende vrij saldo voor dit nummer.')

    const at = Date.now()
    transaction.set(transactionRef, { playerId: uid, type: 'buy', rank: track.rank, title: track.title, artist: track.artist, amount: track.price, at })
    transaction.update(ref, {
      cash: portfolio.cash - track.price,
      [`holdings.${key}`]: {
        rank: track.rank,
        title: track.title,
        artist: track.artist,
        year: track.year,
        price: track.price,
        originalPurchasePrice: track.price,
        rankHistory: track.rankHistory ?? {},
        boughtAt: Date.now(),
      },
      lastPurchase: { rankKey: key, rank: track.rank, price: track.price, at },
      updatedAt: serverTimestamp(),
    })
  })
}

export async function sellTrack(uid: string, holding: Holding) {
  const firestore = db
  if (!firestore) throw new Error('Firebase is niet beschikbaar.')
  const ref = doc(firestore, 'portfolios', uid)
  const transactionRef = doc(collection(firestore, 'transactions'))
  const key = String(holding.rank)

  // Legacy holdings do not always contain originalPurchasePrice. Fetch the player's
  // immutable transaction ledger with getDocs (transaction.get only accepts document refs).
  const legacyHistory = holding.originalPurchasePrice == null
    ? await getDocs(query(collection(firestore, 'transactions'), where('playerId', '==', uid)))
    : null

  await runTransaction(firestore, async (transaction) => {
    await assertGameAllowsTrade(transaction)
    const snapshot = await transaction.get(ref)
    if (!snapshot.exists()) throw new Error('Je portfolio kon niet worden gevonden.')
    const portfolio = snapshot.data() as Portfolio
    const current = portfolio.holdings?.[key]
    if (!current) throw new Error('Dit nummer staat niet meer in je portfolio.')
    let originalPrice = current.originalPurchasePrice
    if (originalPrice == null) {
      // Legacy holdings may predate originalPurchasePrice; recover it from the buy ledger.
      const boughtAt = Number(current.boughtAt || Number.MAX_SAFE_INTEGER)
      const matchingBuys = (legacyHistory?.docs ?? [])
        .map((d) => d.data())
        .filter((t) => t.type === 'buy' && t.title === current.title && t.artist === current.artist && Number(t.at) <= boughtAt)
        .sort((a, b) => Number(b.at) - Number(a.at))
      originalPrice = Number(matchingBuys[0]?.amount ?? current.price)
    }
    const salePrice = Math.floor(originalPrice * 0.9)
    const at = Date.now()
    transaction.set(transactionRef, { playerId: uid, type: 'sell', rank: current.rank, title: current.title, artist: current.artist, amount: salePrice, originalPrice, payoutRate: 0.9, at })
    const nextHoldings = { ...(portfolio.holdings ?? {}) }
    delete nextHoldings[key]
    transaction.update(ref, {
      cash: portfolio.cash + salePrice,
      holdings: nextHoldings,
      lastSale: { rankKey: key, rank: current.rank, price: salePrice, originalPrice, at },
      updatedAt: serverTimestamp(),
    })
  })
}

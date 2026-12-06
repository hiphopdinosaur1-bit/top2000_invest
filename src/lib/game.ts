import { collection, doc, runTransaction, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase'
import type { Track, Portfolio, Holding } from '../types'

export const STARTING_CAPITAL = 10_000

export async function ensurePortfolio(uid: string) {
  if (!db) throw new Error('Firebase is niet beschikbaar.')
  const ref = doc(db, 'portfolios', uid)
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref)
    if (!snapshot.exists()) transaction.set(ref, { cash: STARTING_CAPITAL, holdings: {}, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
  })
}

async function assertGameAllowsTrade(transaction: import('firebase/firestore').Transaction) {
  if (!db) throw new Error('Firebase is niet beschikbaar.')
  const settings = await transaction.get(doc(db, 'settings', 'game'))
  const data = settings.exists() ? settings.data() : {}
  if (data.gameEnabled === false) throw new Error('De spelmodus staat momenteel uit.')
  if (data.marketOpen === false) throw new Error('De markt is momenteel gesloten.')
}

export async function buyTrack(uid: string, track: Track) {
  if (!db) throw new Error('Firebase is niet beschikbaar.')
  if (!Number.isInteger(track.rank) || track.rank < 1 || track.rank > 2000 || track.price !== 2001 - track.rank) throw new Error('De gegevens van dit nummer zijn ongeldig. Vernieuw de pagina en probeer opnieuw.')
  const ref = doc(db, 'portfolios', uid)
  const transactionRef = doc(collection(db, 'transactions'))
  await runTransaction(db, async (transaction) => {
    await assertGameAllowsTrade(transaction)
    const snapshot = await transaction.get(ref)
    if (!snapshot.exists()) throw new Error('Je portfolio is nog niet aangemaakt. Vernieuw de pagina en probeer opnieuw.')
    const portfolio = snapshot.data() as Portfolio
    const key = String(track.rank)
    if (portfolio.holdings?.[key]) throw new Error('Je hebt dit nummer al in je portfolio.')
    if (portfolio.cash < track.price) throw new Error('Je hebt onvoldoende vrij saldo voor dit nummer.')
    const at = Date.now()
    transaction.set(transactionRef, { playerId: uid, type: 'buy', rank: track.rank, title: track.title, artist: track.artist, amount: track.price, at })
    transaction.update(ref, { cash: portfolio.cash - track.price, [`holdings.${key}`]: { rank: track.rank, title: track.title, artist: track.artist, year: track.year, price: track.price, originalPurchasePrice: track.price, rankHistory: track.rankHistory ?? {}, boughtAt: at }, lastPurchase: { rankKey: key, rank: track.rank, price: track.price, at }, updatedAt: serverTimestamp() })
  })
}

export async function sellTrack(uid: string, holding: Holding) {
  if (!db) throw new Error('Firebase is niet beschikbaar.')
  const ref = doc(db, 'portfolios', uid)
  const transactionRef = doc(collection(db, 'transactions'))
  const key = String(holding.rank)
  await runTransaction(db, async (transaction) => {
    await assertGameAllowsTrade(transaction)
    const snapshot = await transaction.get(ref)
    if (!snapshot.exists()) throw new Error('Je portfolio kon niet worden gevonden.')
    const portfolio = snapshot.data() as Portfolio
    const current = portfolio.holdings?.[key]
    if (!current) throw new Error('Dit nummer staat niet meer in je portfolio.')
    // Mid-year exit: 90% of the original purchase price, rounded down to whole points.
    const originalPrice = current.originalPurchasePrice ?? current.price
    const salePrice = Math.floor(originalPrice * 0.9)
    const at = Date.now()
    transaction.set(transactionRef, { playerId: uid, type: 'sell', rank: current.rank, title: current.title, artist: current.artist, amount: salePrice, originalPrice, payoutRate: 0.9, at })
    const nextHoldings = { ...(portfolio.holdings ?? {}) }
    delete nextHoldings[key]
    transaction.update(ref, { cash: portfolio.cash + salePrice, holdings: nextHoldings, lastSale: { rankKey: key, rank: current.rank, price: salePrice, originalPrice, at }, updatedAt: serverTimestamp() })
  })
}

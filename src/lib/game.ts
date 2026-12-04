import { doc, runTransaction, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase'
import type { Track, Portfolio } from '../types'

export const STARTING_CAPITAL = 10_000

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

export async function buyTrack(uid: string, track: Track) {
  if (!db) throw new Error('Firebase is niet beschikbaar.')
  if (!Number.isInteger(track.rank) || track.rank < 1 || track.rank > 2000 || track.price !== 2001 - track.rank) {
    throw new Error('De gegevens van dit nummer zijn ongeldig. Vernieuw de pagina en probeer opnieuw.')
  }

  const ref = doc(db, 'portfolios', uid)
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref)
    if (!snapshot.exists()) throw new Error('Je portfolio is nog niet aangemaakt. Vernieuw de pagina en probeer opnieuw.')
    const portfolio = snapshot.data() as Portfolio
    const key = String(track.rank)
    if (portfolio.holdings?.[key]) throw new Error('Je hebt dit nummer al in je portfolio.')
    if (portfolio.cash < track.price) throw new Error('Je hebt onvoldoende vrij saldo voor dit nummer.')

    transaction.update(ref, {
      cash: portfolio.cash - track.price,
      [`holdings.${key}`]: {
        rank: track.rank,
        title: track.title,
        artist: track.artist,
        year: track.year,
        price: track.price,
        boughtAt: Date.now(),
      },
      lastPurchase: { rankKey: key, rank: track.rank, price: track.price },
      updatedAt: serverTimestamp(),
    })
  })
}

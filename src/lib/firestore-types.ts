// Firestore collection names and document shapes used by the app.
export const collections = {
  players: 'players',
  editions: 'editions',
  portfolios: 'portfolios',
  transactions: 'transactions',
  settings: 'settings',
} as const

export type PlayerDocument = {
  displayName: string
  email: string | null
  createdAt: unknown
  updatedAt: unknown
}

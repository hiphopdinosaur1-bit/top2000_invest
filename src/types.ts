export type Track = { rank: number; title: string; artist: string; year: number | null; price: number; previousRank?: number | null; previousPrice?: number | null; rankHistory?: Record<string, number | null> }
export type PlayerProfile = {
  displayName: string
  email: string | null
  isTestAccount?: boolean
  photoData?: string | null
  createdAt?: unknown
  updatedAt?: unknown
}
export type Holding = {
  /** Stable map key for positions whose current rank differs from their original rank. */
  holdingId?: string
  droppedFromEdition?: string
  rank: number
  title: string
  artist: string
  year: number | null
  price: number
  originalPurchasePrice?: number
  basePrice?: number
  purchasePercent?: number
  boughtAt: number
  purchaseTransactionId?: string
  previousRank?: number | null
  previousPrice?: number | null
  rankHistory?: Record<string, number | null>
}
export type Portfolio = {
  cash: number
  holdings: Record<string, Holding>
  createdAt?: unknown
  updatedAt?: unknown
  lastPurchase?: { transactionId?: string; rankKey: string; rank: number; price: number; basePrice?: number; purchasePercent?: number; at: number }
  lastSale?: { transactionId?: string; purchaseTransactionId?: string; rankKey: string; rank: number; price: number; originalPrice?: number; payoutRate?: number; at: number }
  lastRevaluation?: { editionId: string; at: number; totalBefore: number; totalAfter: number }
}

export type PublicPlayer = { displayName: string; photoData?: string | null; isTestAccount?: boolean }
export type PlayerStanding = { uid: string; profile: PublicPlayer; portfolio: Portfolio }

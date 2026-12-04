export type Track = { rank: number; title: string; artist: string; year: number | null; price: number }
export type PlayerProfile = {
  displayName: string
  email: string | null
  photoData?: string | null
  createdAt?: unknown
  updatedAt?: unknown
}
export type Holding = {
  rank: number
  title: string
  artist: string
  year: number | null
  price: number
  boughtAt: number
}
export type Portfolio = {
  cash: number
  holdings: Record<string, Holding>
  createdAt?: unknown
  updatedAt?: unknown
  lastPurchase?: { rankKey: string; rank: number; price: number; at: number }
  lastSale?: { rankKey: string; rank: number; price: number; at: number }
}

export type PublicPlayer = { displayName: string; photoData?: string | null }
export type PlayerStanding = { uid: string; profile: PublicPlayer; portfolio: Portfolio }

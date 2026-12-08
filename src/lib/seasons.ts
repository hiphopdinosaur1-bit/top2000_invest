export type SeasonPricingOverride = 'auto' | 'active' | 'final-month' | 'off-season'
export type SeasonPhase = 'active' | 'final-month' | 'off-season'

export type SeasonStatus = {
  phase: SeasonPhase
  label: string
  description: string
  month: number
  override: SeasonPricingOverride
}

export type PurchasePercentages = {
  active: number
  finalMonth: number
  offSeason: number
}

export const DEFAULT_PURCHASE_PERCENTAGES: PurchasePercentages = {
  active: 100,
  finalMonth: 100,
  offSeason: 150,
}

export function normalizePurchasePercent(value: unknown, fallback = 100): number {
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isInteger(parsed) && parsed >= 100 && parsed <= 500 ? parsed : fallback
}

/**
 * The market remains available throughout the year. The calendar only selects
 * which purchase multiplier applies after the administrator ends the startup phase.
 * UTC months intentionally match request.time.month() in Firestore Rules.
 */
export function getSeasonStatus(
  date: Date = new Date(),
  override: SeasonPricingOverride = 'auto',
  offSeasonThroughDecemberDay = 14,
): SeasonStatus {
  // UTC is intentional: this matches request.time.month()/day() in Firestore Rules.
  const month = date.getUTCMonth() + 1
  const day = date.getUTCDate()
  const lastPenaltyDay = Math.max(14, Math.min(31, Math.floor(offSeasonThroughDecemberDay) || 14))
  const phase: SeasonPhase = override !== 'auto'
    ? override
    : month === 12 ? (day <= lastPenaltyDay ? 'off-season' : 'active')
    : month === 1 ? 'active'
    : month === 2 ? 'final-month'
    : 'off-season'

  if (phase === 'active') {
    return { phase, label: 'Actief seizoen', description: month === 12 ? `Actief seizoen vanaf ${lastPenaltyDay + 1} december en gedurende januari. De markt blijft open.` : 'December en januari: actief seizoen. De markt blijft open.', month, override }
  }
  if (phase === 'final-month') {
    return { phase, label: 'Laatste handelsmaand', description: 'Februari: laatste handelsmaand. De markt blijft open.', month, override }
  }
  return { phase, label: 'Buiten seizoen', description: month === 12 ? `Buiten seizoen tot en met ${lastPenaltyDay} december. De markt blijft open.` : 'Maart tot en met november: buiten het seizoen. De markt blijft open.', month, override }
}

export function getPurchasePercent(
  startupPhaseEnabled: boolean,
  phase: SeasonPhase,
  percentages: PurchasePercentages,
): number {
  if (startupPhaseEnabled) return 100
  if (phase === 'active') return normalizePurchasePercent(percentages.active)
  if (phase === 'final-month') return normalizePurchasePercent(percentages.finalMonth)
  return normalizePurchasePercent(percentages.offSeason)
}

export function calculatePurchasePrice(basePrice: number, percentage: number): number {
  return Math.round(basePrice * normalizePurchasePercent(percentage) / 100)
}

/** December and January are the fee-free trading window, independent of seasonal purchase multipliers. */
export function isFeeFreeTradingPeriod(date: Date = new Date()): boolean {
  const month = date.getUTCMonth() + 1
  return month === 12 || month === 1
}

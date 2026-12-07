export type SeasonOverride = 'auto' | 'open' | 'closed'
export type SeasonPhase = 'active' | 'final-month' | 'off-season' | 'manual-open' | 'manual-closed'

export type SeasonStatus = {
  phase: SeasonPhase
  label: string
  description: string
  marketOpen: boolean
  month: number
  override: SeasonOverride
}

/**
 * Season calendar shared with Firestore rules. Use UTC month so the client and
 * request.time.month() make the same decision at month boundaries.
 * December + January are the active trading period; February is the final
 * trading month. March through November is the off-season.
 */
export function getSeasonStatus(date: Date = new Date(), override: SeasonOverride = 'auto'): SeasonStatus {
  const month = date.getUTCMonth() + 1
  if (override === 'open') {
    return { phase: 'manual-open', label: 'Handmatig geopend', description: 'De beheerder heeft de markt buiten de automatische kalender geopend.', marketOpen: true, month, override }
  }
  if (override === 'closed') {
    return { phase: 'manual-closed', label: 'Handmatig gesloten', description: 'De beheerder heeft de markt handmatig gesloten.', marketOpen: false, month, override }
  }
  if (month === 12 || month === 1) {
    return { phase: 'active', label: 'Actief handelsseizoen', description: 'December en januari zijn de actieve handelsmaanden.', marketOpen: true, month, override }
  }
  if (month === 2) {
    return { phase: 'final-month', label: 'Laatste handelsmaand', description: 'Februari is de laatste maand van het handelsseizoen. Vanaf maart gaat de markt automatisch dicht.', marketOpen: true, month, override }
  }
  return { phase: 'off-season', label: 'Buiten het handelsseizoen', description: 'Van maart tot en met november staat de markt automatisch dicht. Je kunt je collectie nog bekijken en muziek afspelen.', marketOpen: false, month, override }
}

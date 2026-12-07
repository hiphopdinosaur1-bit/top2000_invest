import historicalData from '../data/top2000-historical.json'
import type { Track } from '../types'

type HistoricalRow = [artist: string, title: string, releaseYear: number | null, ranksDescending: Array<number | null>]
type HistoricalData = { source: string; years: number[]; rows: HistoricalRow[] }
export type RankPoint = { year: number; rank: number }
export type TrendForecast = {
  rank: number | null
  lower: number | null
  upper: number | null
  slope: number | null
  observations: number
  confidence: 'sterk' | 'redelijk' | 'beperkt' | 'onvoldoende'
  direction: 'stijgend' | 'dalend' | 'stabiel' | 'onvoldoende'
}
export type TrackForecast = {
  points: RankPoint[]
  targetYear: number
  currentYear: number
  currentRank: number
  peakRank: number | null
  allTime: TrendForecast
  recent: TrendForecast
  recentPresence: number
  matchedHistoricalData: boolean
  source: string
}

const data = historicalData as HistoricalData
const normalizeText = (value: string) => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('nl-NL')
  .replace(/&/g, ' and ')
  .replace(/[’']/g, '')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim()
  .replace(/\s+/g, ' ')
const identity = (title: string, artist: string) => `${normalizeText(title)}|${normalizeText(artist)}`
const historicalByIdentity = new Map<string, HistoricalRow>(data.rows.map(row => [identity(row[1], row[0]), row]))
const clampRank = (rank: number) => Math.max(1, Math.min(2000, Math.round(rank)))

function regress(points: RankPoint[], targetYear: number): TrendForecast {
  if (points.length < 2) {
    return { rank: null, lower: null, upper: null, slope: null, observations: points.length, confidence: 'onvoldoende', direction: 'onvoldoende' }
  }
  const meanX = points.reduce((sum, p) => sum + p.year, 0) / points.length
  const meanY = points.reduce((sum, p) => sum + p.rank, 0) / points.length
  const denominator = points.reduce((sum, p) => sum + (p.year - meanX) ** 2, 0)
  if (!denominator) return { rank: clampRank(meanY), lower: null, upper: null, slope: null, observations: points.length, confidence: 'onvoldoende', direction: 'onvoldoende' }
  const slope = points.reduce((sum, p) => sum + (p.year - meanX) * (p.rank - meanY), 0) / denominator
  const intercept = meanY - slope * meanX
  const predicted = clampRank(intercept + slope * targetYear)
  const residualMeanSquare = points.reduce((sum, p) => sum + (p.rank - (intercept + slope * p.year)) ** 2, 0) / Math.max(1, points.length - 2)
  // The range is deliberately conservative; two observations never imply certainty.
  const margin = Math.max(points.length <= 2 ? 140 : 65, Math.sqrt(residualMeanSquare) * 1.28)
  const confidence: TrendForecast['confidence'] = points.length >= 12 && margin < 220 ? 'sterk' : points.length >= 6 && margin < 420 ? 'redelijk' : 'beperkt'
  const direction = slope < -8 ? 'stijgend' : slope > 8 ? 'dalend' : 'stabiel'
  return { rank: predicted, lower: clampRank(predicted - margin), upper: clampRank(predicted + margin), slope, observations: points.length, confidence, direction }
}

export function getEditionYear(activeEdition: string): number {
  const editionYearMatches = [...activeEdition.matchAll(/20\d{2}/g)]
  const editionYear = editionYearMatches.at(-1)?.[0]
  return editionYear ? Number(editionYear) : Math.max(...data.years)
}

export function hasHistoricalMatch(track: Pick<Track, 'title' | 'artist'>): boolean {
  return historicalByIdentity.has(identity(track.title, track.artist))
}

export function forecastTrack(track: Pick<Track, 'title' | 'artist' | 'rank' | 'rankHistory'>, activeEdition: string): TrackForecast {
  const currentYear = getEditionYear(activeEdition)
  const targetYear = currentYear + 1
  const row = historicalByIdentity.get(identity(track.title, track.artist))
  const byYear = new Map<number, number>()
  if (row) {
    data.years.forEach((year, index) => {
      const rank = row[3][index]
      if (typeof rank === 'number' && rank >= 1 && rank <= 2000) byYear.set(year, rank)
    })
  }
  Object.entries(track.rankHistory ?? {}).forEach(([yearText, rank]) => {
    const year = Number(yearText)
    if (Number.isInteger(year) && typeof rank === 'number' && rank >= 1 && rank <= 2000) byYear.set(year, rank)
  })
  if (Number.isInteger(currentYear) && track.rank >= 1 && track.rank <= 2000) byYear.set(currentYear, track.rank)
  const points = [...byYear.entries()].filter(([year]) => year <= currentYear).map(([year, rank]) => ({ year, rank })).sort((a, b) => a.year - b.year)
  const recentPoints = points.filter(point => point.year >= currentYear - 4)
  const recentYears = Array.from({ length: 5 }, (_, index) => currentYear - 4 + index)
  const recentPresence = recentYears.filter(year => byYear.has(year)).length / 5
  return {
    points,
    targetYear,
    currentYear,
    currentRank: track.rank,
    peakRank: points.length ? Math.min(...points.map(point => point.rank)) : null,
    allTime: regress(points, targetYear),
    recent: regress(recentPoints, targetYear),
    recentPresence,
    matchedHistoricalData: Boolean(row),
    source: row ? data.source : 'Rankhistorie van de actieve Top 2000-editie'
  }
}

export function formatTrendDirection(direction: TrendForecast['direction']): string {
  if (direction === 'stijgend') return 'Verbeterende positie'
  if (direction === 'dalend') return 'Teruglopende positie'
  if (direction === 'stabiel') return 'Relatief stabiel'
  return 'Te weinig gegevens'
}

export function trendColor(direction: TrendForecast['direction']): 'positive' | 'negative' | 'neutral' {
  return direction === 'stijgend' ? 'positive' : direction === 'dalend' ? 'negative' : 'neutral'
}

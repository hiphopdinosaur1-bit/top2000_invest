export type TrackInput = { rank: number; title: string; artist: string }
type ChartItem = { title: string; artist: string }
type TrendSource = { name: string; available: boolean; chartCount: number; matchedTracks: number; error: string | null; stale?: boolean }
type TrendRow = { rank: number; title: string; artist: string; appleRank: number | null; deezerRank: number | null; googleTrend: boolean; googleTerms: string[]; googleTraffic: string | null; score: number | null; sourceCount: number; previousScore?: number | null; deltaScore?: number | null }
export type TrendSnapshot = { editionId: string; generatedAt: number; model: string; availableSources: number; sources: { apple: TrendSource; deezer: TrendSource; google: TrendSource }; rows: TrendRow[]; previousGeneratedAt?: number | null }

function getDeploymentHost(): string {
  return String(process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || 'top2000-beleggingsspel.vercel.app').replace(/^https?:\/\//, '')
}
function normalise(value: unknown): string {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('en-US').replace(/&/g, ' and ')
    .replace(/\b(feat|ft|featuring)\.?\s+.*$/i, ' ')
    .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ')
}
function containsPhrase(text: string, phrase: string): boolean {
  if (!text || !phrase) return false
  return (` ${text} `).includes(` ${phrase} `)
}
function decodeXml(value: string): string {
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").trim()
}
function xmlValue(block: string, tag: string): string {
  const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = block.match(new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`, 'i'))
  return match ? decodeXml(match[1]) : ''
}
async function fetchJson(url: string): Promise<any> {
  const response = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': `Top2000Beleggingsspel/21.0.0 (https://${getDeploymentHost()})` },
    signal: AbortSignal.timeout(9000)
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}
async function fetchGoogleTrends(): Promise<{ items: Array<{ title: string; traffic: string; geo: string }>; failedGeos: string[] }> {
  const geos = ['NL', 'BE', 'DE', 'GB', 'US']
  const results = await Promise.allSettled(geos.map(async geo => {
    const response = await fetch(`https://trends.google.com/trending/rss?geo=${geo}`, {
      headers: { Accept: 'application/rss+xml, application/xml, text/xml', 'User-Agent': `Top2000Beleggingsspel/21.0.0 (https://${getDeploymentHost()})` },
      signal: AbortSignal.timeout(9000)
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const xml = await response.text()
    return [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)].map(match => ({
      title: xmlValue(match[1], 'title'),
      traffic: xmlValue(match[1], 'ht:approx_traffic') || xmlValue(match[1], 'approx_traffic'),
      geo
    })).filter(item => item.title)
  }))
  const successful = results.some(result => result.status === 'fulfilled')
  if (!successful) throw new Error('Geen Google Trends RSS-regio bereikbaar')
  return {
    items: results.flatMap(result => result.status === 'fulfilled' ? result.value : []),
    failedGeos: results.flatMap((result, index) => result.status === 'rejected' ? [geos[index]] : [])
  }
}
function chartPosition(items: ChartItem[], track: TrackInput): number | null {
  const title = normalise(track.title)
  const artist = normalise(track.artist)
  const index = items.findIndex(item => normalise(item.title) === title && normalise(item.artist) === artist)
  return index >= 0 ? index + 1 : null
}

export async function buildMusicTrendSnapshot(editionId: string, tracks: TrackInput[], previous: TrendSnapshot | null): Promise<TrendSnapshot> {
  if (!/^[A-Za-z0-9_-]{1,120}$/.test(editionId)) throw new Error('Ongeldige editie-ID.')
  if (!tracks.length || tracks.length > 2000 || tracks.some(track => !track || !Number.isInteger(track.rank) || track.rank < 1 || track.rank > 2000 || !String(track.title || '').trim() || String(track.title || '').length > 180 || !String(track.artist || '').trim() || String(track.artist || '').length > 180) || new Set(tracks.map(track => track.rank)).size !== tracks.length) {
    throw new Error('De editie moet 1 tot 2.000 geldige nummers met unieke noteringen bevatten.')
  }

  const [appleResult, deezerResult, googleResult] = await Promise.allSettled([
    fetchJson('https://rss.marketingtools.apple.com/api/v2/nl/music/most-played/100/songs.json'),
    fetchJson('https://api.deezer.com/chart/0/tracks?limit=100'),
    fetchGoogleTrends()
  ])

  const appleItems: ChartItem[] = appleResult.status === 'fulfilled'
    ? (Array.isArray(appleResult.value?.feed?.results) ? appleResult.value.feed.results : []).map((item: any) => ({ title: String(item.name || ''), artist: String(item.artistName || '') })).filter(item => item.title && item.artist)
    : []
  const deezerItems: ChartItem[] = deezerResult.status === 'fulfilled'
    ? (Array.isArray(deezerResult.value?.data) ? deezerResult.value.data : []).map((item: any) => ({ title: String(item.title_short || item.title || ''), artist: String(item.artist?.name || '') })).filter(item => item.title && item.artist)
    : []
  const googleItems = googleResult.status === 'fulfilled' ? googleResult.value.items : []
  // A 200 response with an empty/changed payload is not a healthy source.
  // Retain the previous snapshot instead of replacing good data with empty values.
  const sourceAvailable = { apple: appleItems.length > 0, deezer: deezerItems.length > 0, google: googleItems.length > 0 }
  const availableSources = Object.values(sourceAvailable).filter(Boolean).length
  if (!availableSources) throw new Error('Geen van de externe trendbronnen is bereikbaar. De vorige meting is behouden.')

  const oldRows = new Map((previous?.rows ?? []).map(row => [row.rank, row]))
  const oldSources = previous?.sources
  const rows = tracks.map(track => {
    const old = oldRows.get(track.rank)
    const appleLive = sourceAvailable.apple ? chartPosition(appleItems, track) : null
    const deezerLive = sourceAvailable.deezer ? chartPosition(deezerItems, track) : null
    const title = normalise(track.title)
    const artist = normalise(track.artist)
    const googleMatches = googleItems.filter(item => containsPhrase(normalise(item.title), title) && containsPhrase(normalise(item.title), artist))
    const appleRank = sourceAvailable.apple ? appleLive : old?.appleRank ?? null
    const deezerRank = sourceAvailable.deezer ? deezerLive : old?.deezerRank ?? null
    const googleTrend = sourceAvailable.google ? googleMatches.length > 0 : old?.googleTrend ?? false
    const googleTerms = sourceAvailable.google ? googleMatches.slice(0, 3).map(item => `${item.geo}: ${item.title}`) : old?.googleTerms ?? []
    const googleTraffic = sourceAvailable.google ? googleMatches[0]?.traffic || null : old?.googleTraffic ?? null
    const signals: Array<{ value: number; weight: number }> = []
    // A previous chart is considered known when its saved snapshot contains chart data.
    // Do not silently turn a single surviving source into a 100%-weighted score.
    const appleKnown = sourceAvailable.apple || (oldSources?.apple?.chartCount ?? 0) > 0
    const deezerKnown = sourceAvailable.deezer || (oldSources?.deezer?.chartCount ?? 0) > 0
    if (appleKnown) signals.push({ value: appleRank === null ? 0 : Math.max(0, 101 - appleRank), weight: 0.5 })
    if (deezerKnown) signals.push({ value: deezerRank === null ? 0 : Math.max(0, 101 - deezerRank), weight: 0.5 })
    const totalWeight = signals.reduce((sum, item) => sum + item.weight, 0)
    const hasMatch = appleRank !== null || deezerRank !== null
    const score = totalWeight === 1 && hasMatch ? Math.round(signals.reduce((sum, item) => sum + item.value * item.weight, 0) / totalWeight) : null
    return { rank: track.rank, title: track.title, artist: track.artist, appleRank, deezerRank, googleTrend, googleTerms, googleTraffic, score, sourceCount: [appleRank !== null, deezerRank !== null].filter(Boolean).length }
  })

  const sources = {
    apple: { name: 'Apple Music NL', available: sourceAvailable.apple, chartCount: sourceAvailable.apple ? appleItems.length : oldSources?.apple.chartCount ?? 0, matchedTracks: rows.filter(row => row.appleRank !== null).length, error: sourceAvailable.apple ? null : `Geen geldige chartdata; vorige waarden behouden (${appleResult.status === 'rejected' ? String(appleResult.reason?.message || 'bron niet bereikbaar') : 'lege of gewijzigde respons'})`, stale: !sourceAvailable.apple },
    deezer: { name: 'Deezer Global', available: sourceAvailable.deezer, chartCount: sourceAvailable.deezer ? deezerItems.length : oldSources?.deezer.chartCount ?? 0, matchedTracks: rows.filter(row => row.deezerRank !== null).length, error: sourceAvailable.deezer ? null : `Geen geldige chartdata; vorige waarden behouden (${deezerResult.status === 'rejected' ? String(deezerResult.reason?.message || 'bron niet bereikbaar') : 'lege of gewijzigde respons'})`, stale: !sourceAvailable.deezer },
    google: { name: 'Google Trends · NL/BE/DE/UK/US', available: sourceAvailable.google, chartCount: sourceAvailable.google ? googleItems.length : oldSources?.google.chartCount ?? 0, matchedTracks: rows.filter(row => row.googleTrend).length, error: !sourceAvailable.google ? `Geen geldige trendsdata; vorige waarden behouden (${googleResult.status === 'rejected' ? String(googleResult.reason?.message || 'bron niet bereikbaar') : 'lege respons'})` : googleResult.status === 'fulfilled' && googleResult.value.failedGeos.length ? `Niet beschikbaar: ${googleResult.value.failedGeos.join(', ')}` : null, stale: !sourceAvailable.google }
  }
  const previousByRank = new Map((previous?.model === 'cross-source-chart-presence-v2' ? previous.rows : []).map(row => [row.rank, row]))
  const rowsWithDelta = rows.map(row => {
    const old = previousByRank.get(row.rank)
    return { ...row, previousScore: old?.score ?? null, deltaScore: old?.score != null && row.score != null ? row.score - old.score : null }
  })
  return {
    editionId,
    generatedAt: Date.now(),
    model: 'cross-source-chart-presence-v2',
    availableSources,
    sources,
    rows: rowsWithDelta,
    previousGeneratedAt: previous?.model === 'cross-source-chart-presence-v2' ? previous.generatedAt : null
  }
}

function getDeploymentHost(): string {
  return String(process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || 'top2000-beleggingsspel.vercel.app').replace(/^https?:\/\//, '')
}

async function requireAdmin(req: any): Promise<boolean> {
  const authorization = String(req.headers?.authorization || '')
  const match = authorization.match(/^Bearer\s+(.+)$/i)
  const uid = String(req.headers?.['x-user-id'] || '').trim()
  const projectId = String(process.env.VITE_FIREBASE_PROJECT_ID || '').trim()
  if (!match || !uid || !projectId || !/^[A-Za-z0-9_-]{1,128}$/.test(uid)) return false
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/admins/${encodeURIComponent(uid)}`
  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${match[1]}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(3000)
    })
    if (!response.ok) return false
    const document = await response.json() as any
    return document?.fields?.enabled?.booleanValue === true
  } catch {
    return false
  }
}

type TrackInput = { rank: number; title: string; artist: string }
type ChartItem = { title: string; artist: string }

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
    headers: { Accept: 'application/json', 'User-Agent': `Top2000Beleggingsspel/20.0.0 (https://${getDeploymentHost()})` },
    signal: AbortSignal.timeout(6000)
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

async function fetchGoogleTrends(): Promise<{ items: Array<{ title: string; traffic: string; geo: string }>; successfulGeos: string[]; failedGeos: string[] }> {
  const geos = ['NL', 'BE', 'DE', 'GB', 'US']
  const results = await Promise.allSettled(geos.map(async geo => {
    const response = await fetch(`https://trends.google.com/trending/rss?geo=${geo}`, {
      headers: { Accept: 'application/rss+xml, application/xml, text/xml', 'User-Agent': `Top2000Beleggingsspel/20.0.0 (https://${getDeploymentHost()})` },
      signal: AbortSignal.timeout(6000)
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const xml = await response.text()
    const items = [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)].map(match => ({
      title: xmlValue(match[1], 'title'),
      traffic: xmlValue(match[1], 'ht:approx_traffic') || xmlValue(match[1], 'approx_traffic'),
      geo
    })).filter(item => item.title)
    return items
  }))
  const successfulGeos = results.flatMap((result, index) => result.status === 'fulfilled' ? [geos[index]] : [])
  const failedGeos = results.flatMap((result, index) => result.status === 'rejected' ? [geos[index]] : [])
  const items = results.flatMap(result => result.status === 'fulfilled' ? result.value : [])
  if (!successfulGeos.length) throw new Error('Geen Google Trends RSS-regio bereikbaar')
  return { items, successfulGeos, failedGeos }
}

function chartPosition(items: ChartItem[], track: TrackInput): number | null {
  const title = normalise(track.title)
  const artist = normalise(track.artist)
  const index = items.findIndex(item => normalise(item.title) === title && normalise(item.artist) === artist)
  return index >= 0 ? index + 1 : null
}

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  if (!await requireAdmin(req)) return res.status(403).json({ error: 'Alleen beheerders mogen muziektrends ophalen.' })

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    const editionId = String(body.editionId || '').trim()
    const tracks: TrackInput[] = Array.isArray(body.tracks) ? body.tracks : []
    if (!/^[A-Za-z0-9_-]{1,120}$/.test(editionId)) return res.status(400).json({ error: 'Ongeldige editie-ID.' })
    if (!tracks.length || tracks.length > 2000 || tracks.some(track => !track || typeof track !== 'object' || !Number.isInteger(track.rank) || track.rank < 1 || track.rank > 2000 || !String(track.title || '').trim() || String(track.title || '').length > 180 || !String(track.artist || '').trim() || String(track.artist || '').length > 180) || new Set(tracks.map(track => track?.rank)).size !== tracks.length) {
      return res.status(400).json({ error: 'De aanvraag moet 1 tot 2.000 geldige nummers met unieke noteringen bevatten.' })
    }

    const [appleResult, deezerResult, googleResult] = await Promise.allSettled([
      fetchJson('https://rss.marketingtools.apple.com/api/v2/nl/music/most-played/100/songs.json'),
      fetchJson('https://api.deezer.com/chart/0/tracks?limit=100'),
      fetchGoogleTrends()
    ])

    const appleItems: ChartItem[] = appleResult.status === 'fulfilled'
      ? (Array.isArray(appleResult.value?.feed?.results) ? appleResult.value.feed.results : []).map((item: any) => ({ title: String(item.name || ''), artist: String(item.artistName || '') })).filter((item: ChartItem) => item.title && item.artist)
      : []
    const deezerItems: ChartItem[] = deezerResult.status === 'fulfilled'
      ? (Array.isArray(deezerResult.value?.data) ? deezerResult.value.data : []).map((item: any) => ({ title: String(item.title_short || item.title || ''), artist: String(item.artist?.name || '') })).filter((item: ChartItem) => item.title && item.artist)
      : []
    const googleItems = googleResult.status === 'fulfilled' ? googleResult.value.items : []
    const sourceAvailable = { apple: appleResult.status === 'fulfilled', deezer: deezerResult.status === 'fulfilled', google: googleResult.status === 'fulfilled' }
    // Google Trending Now is a news/search-spike feed, not a music chart. Keep it
    // as context only; the track score is based solely on the two music charts.
    const sourceWeights = { apple: 0.5, deezer: 0.5 }

    const rows = tracks.map(track => {
      const appleRank = sourceAvailable.apple ? chartPosition(appleItems, track) : null
      const deezerRank = sourceAvailable.deezer ? chartPosition(deezerItems, track) : null
      const title = normalise(track.title)
      const artist = normalise(track.artist)
      const googleMatches = googleItems.filter(item => {
        const query = normalise(item.title)
        // Require complete title and artist phrases; substring matches (for example
        // short titles or artist initials) create too many false positives.
        return containsPhrase(query, title) && containsPhrase(query, artist)
      })
      const googleTrend = sourceAvailable.google && googleMatches.length > 0
      const chartSignals: Array<{ value: number; weight: number }> = []
      if (sourceAvailable.apple) chartSignals.push({ value: appleRank === null ? 0 : Math.max(0, 101 - appleRank), weight: sourceWeights.apple })
      if (sourceAvailable.deezer) chartSignals.push({ value: deezerRank === null ? 0 : Math.max(0, 101 - deezerRank), weight: sourceWeights.deezer })
      const chartWeight = chartSignals.reduce((sum, signal) => sum + signal.weight, 0)
      const hasChartMatch = appleRank !== null || deezerRank !== null
      const score = chartWeight > 0 && hasChartMatch ? Math.round(chartSignals.reduce((sum, signal) => sum + signal.value * signal.weight, 0) / chartWeight) : null
      return {
        rank: track.rank,
        title: track.title,
        artist: track.artist,
        appleRank,
        deezerRank,
        googleTrend,
        googleTerms: googleMatches.slice(0, 3).map(item => `${item.geo}: ${item.title}`),
        googleTraffic: googleMatches[0]?.traffic || null,
        score,
        sourceCount: [appleRank !== null, deezerRank !== null].filter(Boolean).length
      }
    })

    const sources = {
      apple: { name: 'Apple Music NL', available: sourceAvailable.apple, chartCount: appleItems.length, matchedTracks: rows.filter(row => row.appleRank !== null).length, error: appleResult.status === 'rejected' ? String(appleResult.reason?.message || 'Niet beschikbaar') : null },
      deezer: { name: 'Deezer Global', available: sourceAvailable.deezer, chartCount: deezerItems.length, matchedTracks: rows.filter(row => row.deezerRank !== null).length, error: deezerResult.status === 'rejected' ? String(deezerResult.reason?.message || 'Niet beschikbaar') : null },
      google: { name: 'Google Trends · NL/BE/DE/UK/US', available: sourceAvailable.google, chartCount: googleItems.length, matchedTracks: rows.filter(row => row.googleTrend).length, error: googleResult.status === 'rejected' ? String(googleResult.reason?.message || 'Niet beschikbaar') : googleResult.value.failedGeos.length ? `Niet beschikbaar: ${googleResult.value.failedGeos.join(', ')}` : null }
    }
    const availableSources = Object.values(sourceAvailable).filter(Boolean).length
    if (!availableSources) return res.status(502).json({ error: 'Geen van de externe trendbronnen is bereikbaar. Er is niets opgeslagen.', sources })

    return res.status(200).json({ editionId, generatedAt: Date.now(), model: 'cross-source-chart-presence-v2', availableSources, sources, rows })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Onbekende fout'
    return res.status(500).json({ error: `Muziektrends konden niet worden verwerkt: ${message}` })
  }
}

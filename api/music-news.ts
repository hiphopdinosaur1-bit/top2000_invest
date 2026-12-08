function normalise(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('en-US').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ')
}
function classify(title: string): string {
  const text = normalise(title)
  if (/\b(died|death|dead|dies|passed away|overleden|sterft|gestorven|dood)\b/.test(text)) return 'Overlijdensbericht'
  if (/\b(reunion|reunite|reunited|reunie|hervorm|comeback)\b/.test(text)) return 'Reünie of comeback'
  if (/\b(tour|concert|live|farewell|afscheidstour|tournee)\b/.test(text)) return 'Tour of optreden'
  if (/\b(documentary|documentaire|biopic|film|series|boek|memoir)\b/.test(text)) return 'Documentaire of publicatie'
  if (/\b(viral|trending|charts|chart|stream|streaming|hit)\b/.test(text)) return 'Populariteit of charts'
  return 'Overig nieuws'
}
export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=1800')
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  const artist = String(req.query?.artist || '').trim().slice(0, 120)
  if (!artist || artist.length < 2) return res.status(400).json({ error: 'Een artiest is verplicht.' })
  try {
    const url = new URL('https://api.gdeltproject.org/api/v2/doc/doc')
    url.search = new URLSearchParams({ query: `"${artist}"`, mode: 'ArtList', format: 'json', maxrecords: '20', sort: 'DateDesc', timespan: '14d' }).toString()
    const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(18000) })
    if (!response.ok) throw new Error(`Nieuwsbron gaf HTTP ${response.status}.`)
    const payload = await response.json() as any
    const target = normalise(artist)
    const articles = (Array.isArray(payload?.articles) ? payload.articles : []).map((item: any) => {
      const title = String(item.title || '').trim()
      const seen = String(item.seendate || '')
      const date = seen.match(/^(\d{4})(\d{2})(\d{2})T?(\d{2})?(\d{2})?(\d{2})?(?:\.\d+)?Z?$/)
      const seenAt = date ? Date.UTC(Number(date[1]), Number(date[2])-1, Number(date[3]), Number(date[4]||0), Number(date[5]||0), Number(date[6]||0)) : null
      return { title, url: String(item.url || ''), domain: String(item.domain || ''), language: String(item.language || ''), seenAt, sourceCountry: String(item.sourcecountry || ''), relevance: normalise(title).includes(target) ? 'title-match' : 'artist-query' }
    }).filter((item: any) => item.title && /^https?:\/\//i.test(item.url))
      .slice(0, 8)
      .map((item: any) => ({ ...item, category: classify(item.title) }))
    return res.status(200).json({ artist, queriedAt: Date.now(), windowDays: 14, source: 'GDELT', articles })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Onbekende fout'
    return res.status(502).json({ error: `Actueel muzieknieuws kon niet worden opgehaald: ${message}` })
  }
}

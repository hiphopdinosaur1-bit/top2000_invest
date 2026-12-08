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
    const response = await fetch(url, { headers: { Authorization: `Bearer ${match[1]}`, Accept: 'application/json' }, signal: AbortSignal.timeout(2500) })
    if (!response.ok) return false
    const document = await response.json() as any
    return document?.fields?.enabled?.booleanValue === true
  } catch { return false }
}

function normalise(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('en-US').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ')
}
function cleanWikitext(value: string): string {
  return value.replace(/<!--([\s\S]*?)-->/g, '')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]+)\]\]/g, '$1')
    .replace(/\[https?:\/\/[^\s\]]+\s+([^\]]+)\]/g, '$1')
    .replace(/<ref\b[^>]*>[\s\S]*?<\/ref>/gi, '')
    .replace(/<ref\b[^/]*\/>/gi, '')
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/'{2,5}/g, '')
    .replace(/\s+/g, ' ').trim()
}
function extractGenreField(wikitext: string): string[] {
  const lines = wikitext.split(/\r?\n/)
  const values: string[] = []
  for (const line of lines) {
    const match = line.match(/^\s*\|\s*(?:music_)?genres?\s*=\s*(.+)$/i)
    if (!match) continue
    const value = cleanWikitext(match[1])
    for (const part of value.split(/[,;·•]/)) {
      const genre = part.replace(/\([^)]*\)/g, '').trim()
      if (genre && genre.length <= 50) values.push(genre)
    }
  }
  return [...new Set(values)].slice(0, 12)
}

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'private, max-age=0, s-maxage=86400, stale-while-revalidate=604800')
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  if (!await requireAdmin(req)) return res.status(403).json({ error: 'Alleen beheerders mogen de Wikipedia-genre-fallback uitvoeren.' })
  const title = String(req.query?.title || '').trim().slice(0, 180)
  const artist = String(req.query?.artist || '').trim().slice(0, 180)
  if (!title || !artist) return res.status(400).json({ error: 'Titel en artiest zijn verplicht.' })

  try {
    const headers = { Accept: 'application/json', 'User-Agent': `Top2000Beleggingsspel/21.3.1 (https://${getDeploymentHost()}; genre metadata)` }
    const wikiHosts = ['en.wikipedia.org', 'nl.wikipedia.org']
    const targetTitle = normalise(title), targetArtist = normalise(artist)
    const searchWikipedia = async (term: string) => {
      const results = await Promise.allSettled(wikiHosts.map(async wikiHost => {
        const searchUrl = new URL(`https://${wikiHost}/w/api.php`)
        searchUrl.search = new URLSearchParams({ action: 'query', list: 'search', srsearch: term, srlimit: '6', format: 'json', origin: '*' }).toString()
        const searchResponse = await fetch(searchUrl, { headers, signal: AbortSignal.timeout(4500) })
        if (!searchResponse.ok) throw new Error(`Wikipedia (${wikiHost}) gaf HTTP ${searchResponse.status}.`)
        const searchData = await searchResponse.json() as any
        return (Array.isArray(searchData?.query?.search) ? searchData.query.search : []).map((item: any) => ({ ...item, wikiHost }))
      }))
      return results.flatMap(result => result.status === 'fulfilled' ? result.value : [])
    }
    // Een genre staat doorgaans op de artiestenpagina, niet op de pagina van een losse single.
    const artistCandidates = await searchWikipedia(`"${artist}" musician OR band`)
    const artistCandidate = artistCandidates.find((item: any) => {
      const pageTitle = normalise(String(item.title || ''))
      const snippet = normalise(String(item.snippet || '').replace(/<[^>]+>/g, ' '))
      return pageTitle === targetArtist || pageTitle.includes(targetArtist) || snippet.includes(targetArtist)
    })
    let candidate = artistCandidate
    if (!candidate?.title) {
      const trackCandidates = await searchWikipedia(`"${title}" "${artist}"`)
      candidate = trackCandidates.find((item: any) => {
        const text = normalise(`${item.title || ''} ${String(item.snippet || '').replace(/<[^>]+>/g, ' ')}`)
        return text.includes(targetArtist) && text.includes(targetTitle)
      })
    }
    if (!candidate?.title) return res.status(200).json({ matched: false, rawTags: [], source: 'Wikipedia' })

    const parseUrl = new URL(`https://${candidate.wikiHost}/w/api.php`)
    parseUrl.search = new URLSearchParams({ action: 'parse', page: String(candidate.title), prop: 'wikitext', format: 'json', origin: '*' }).toString()
    const parseResponse = await fetch(parseUrl, { headers, signal: AbortSignal.timeout(3000) })
    if (!parseResponse.ok) throw new Error(`Wikipedia-pagina gaf HTTP ${parseResponse.status}.`)
    const parseData = await parseResponse.json() as any
    const wikitext = String(parseData?.parse?.wikitext?.['*'] || '')
    const genres = extractGenreField(wikitext)
    return res.status(200).json({ matched: genres.length > 0, pageTitle: String(candidate.title), pageUrl: `https://${candidate.wikiHost}/wiki/${encodeURIComponent(String(candidate.title).replace(/ /g, '_'))}`, rawTags: genres.map(name => ({ name, count: 1 })), source: 'Wikipedia' })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Onbekende fout'
    return res.status(502).json({ error: `Wikipedia is tijdelijk niet bereikbaar: ${message}` })
  }
}

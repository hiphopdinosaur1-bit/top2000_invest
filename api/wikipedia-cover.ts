function deploymentHost(): string {
  return String(process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || 'top2000-beleggingsspel.vercel.app').replace(/^https?:\/\//, '')
}
function normalise(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('en-US').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ')
}
async function wikipediaJson(url: URL): Promise<any> {
  const response = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': `Top2000Beleggingsspel/21.3.1 (https://${deploymentHost()}; album artwork lookup)` }, signal: AbortSignal.timeout(2500) })
  if (!response.ok) throw new Error(`Wikipedia gaf HTTP ${response.status}.`)
  return response.json()
}
export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'public, s-maxage=604800, stale-while-revalidate=2592000')
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  const title = String(req.query?.title || '').trim().slice(0, 180)
  const artist = String(req.query?.artist || '').trim().slice(0, 180)
  if (!title || !artist) return res.status(400).json({ error: 'Titel en artiest zijn verplicht.' })
  try {
    const wikiHosts = ['en.wikipedia.org', 'nl.wikipedia.org']
    const searchResults = await Promise.allSettled(wikiHosts.map(async wikiHost => {
      const searchUrl = new URL(`https://${wikiHost}/w/api.php`)
      searchUrl.search = new URLSearchParams({ action: 'query', list: 'search', srsearch: `"${title}" "${artist}"`, srlimit: '5', format: 'json' }).toString()
      const search = await wikipediaJson(searchUrl)
      return (Array.isArray(search?.query?.search) ? search.query.search : []).map((item: any) => ({ ...item, wikiHost }))
    }))
    const candidates = searchResults.flatMap(result => result.status === 'fulfilled' ? result.value : [])
    const t = normalise(title), a = normalise(artist)
    const page = candidates.find((item: any) => {
      const body = normalise(`${item.title || ''} ${String(item.snippet || '').replace(/<[^>]+>/g, ' ')}`)
      return body.includes(a) && body.includes(t)
    })
    if (!page?.title) return res.status(200).json({ imageUrl: null, reason: 'Geen exacte Wikipedia-pagina gevonden.' })

    const parseUrl = new URL(`https://${page.wikiHost}/w/api.php`)
    parseUrl.search = new URLSearchParams({ action: 'parse', page: String(page.title), prop: 'wikitext', format: 'json' }).toString()
    const parsed = await wikipediaJson(parseUrl)
    const wikitext = String(parsed?.parse?.wikitext?.['*'] || '')
    const infobox = wikitext.match(/\{\{\s*Infobox\s+(?:single|song|album)[\s\S]*?\n\}\}/i)?.[0] || ''
    const coverLine = infobox.split(/\r?\n/).find(line => /^\s*\|\s*(?:cover|cover_art|image)\s*=\s*\S/i.test(line))
    if (!coverLine) return res.status(200).json({ imageUrl: null, reason: 'Wikipedia-pagina bevat geen expliciet albumhoesveld.' })
    const fileMatch = coverLine.match(/\[\[(?:File|Image):([^\]|]+)(?:\|[^\]]*)?\]\]/i) || coverLine.match(/(?:cover|cover_art|image)\s*=\s*([^|\n]+)/i)
    const fileName = String(fileMatch?.[1] || '').trim().replace(/^File:/i, '').replace(/^Image:/i, '')
    if (!fileName) return res.status(200).json({ imageUrl: null, reason: 'Geen bruikbare hoesafbeelding op de Wikipedia-pagina.' })
    const imageUrl = new URL(`https://${page.wikiHost}/w/api.php`)
    imageUrl.search = new URLSearchParams({ action: 'query', titles: `File:${fileName}`, prop: 'imageinfo', iiprop: 'url', iiurlwidth: '600', format: 'json' }).toString()
    const imageData = await wikipediaJson(imageUrl)
    const filePage = Object.values(imageData?.query?.pages || {})[0] as any
    const image = filePage?.imageinfo?.[0]?.thumburl || filePage?.imageinfo?.[0]?.url || null
    return res.status(200).json({ imageUrl: typeof image === 'string' ? image : null, source: 'Wikipedia', pageTitle: String(page.title), pageUrl: `https://${page.wikiHost}/wiki/${encodeURIComponent(String(page.title).replace(/ /g, '_'))}` })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Onbekende fout'
    return res.status(502).json({ imageUrl: null, error: message })
  }
}

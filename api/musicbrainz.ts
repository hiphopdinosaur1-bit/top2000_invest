function normalizeText(value: string): string {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('en-US')
    .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ')
}

const VERSION_WORDS = /^(?:live\b.*|album\s+(?:version|edit)|albumversie|single\s+version|singleversie|radio\s+(?:edit|version)|remix(?:ed)?(?:\s+version)?|extended\s+(?:version|mix)|club\s+mix|acoustic\s+version|unplugged|instrumental\s+version|demo(?:\s+version)?|remaster(?:ed)?(?:\s+\d{4})?|\d{4}\s+remaster(?:ed)?|mono|stereo|original\s+(?:version|mix))$/i

function stripVersionAnnotations(value: string): string {
  let title = String(value || '').trim()
  title = title.replace(/\s*[([]([^\])]+)[)\]]\s*/g, (whole, inner: string) => VERSION_WORDS.test(String(inner).trim()) ? ' ' : whole)
  title = title.replace(/\s*[-–—]\s*(?:live\b.*|album\s+(?:version|edit)|albumversie|remaster(?:ed)?(?:\s+\d{4})?|\d{4}\s+remaster(?:ed)?|radio\s+(?:edit|version)|single\s+version|remix(?:ed)?(?:\s+version)?|extended\s+(?:version|mix)|club\s+mix|acoustic\s+version|unplugged|instrumental\s+version|demo(?:\s+version)?|original\s+(?:version|mix))\s*$/i, '')
  return title.trim().replace(/\s{2,}/g, ' ')
}

function canonicalTitle(value: string): string {
  return normalizeText(stripVersionAnnotations(value))
}

function searchableTitle(value: string): string {
  return stripVersionAnnotations(value).replace(/["\\]/g, ' ').replace(/\s+/g, ' ').trim()
}

function escapeLucene(value: string): string {
  return String(value).replace(/([+\-!(){}\[\]^~*?:\\/"])/g, '\\$1')
}

function getCreditNames(credit: unknown): string[] {
  if (!Array.isArray(credit)) return []
  return credit.flatMap((part: any) => {
    if (typeof part === 'string') return [part]
    const values: string[] = []
    if (typeof part?.name === 'string') values.push(part.name)
    if (typeof part?.artist?.name === 'string') values.push(part.artist.name)
    return values
  }).filter(Boolean)
}

function getCreditStrings(credit: unknown): string[] {
  if (!Array.isArray(credit)) return []
  const joined = credit.map((part: any) => {
    if (typeof part === 'string') return part
    return `${String(part?.name || part?.artist?.name || '')}${String(part?.joinphrase || '')}`
  }).join('').trim()
  return [...new Set([joined, ...getCreditNames(credit)])].filter(Boolean)
}

function getDeploymentHost(): string {
  return String(process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || 'top2000-beleggingsspel.vercel.app').replace(/^https?:\/\//, '')
}


async function requireAdmin(req: any): Promise<boolean> {
  const authorization = String(req.headers?.authorization || '')
  const match = authorization.match(/^Bearer\s+(.+)$/i)
  const uid = String(req.headers?.['x-user-id'] || '').trim()
  const projectId = String(process.env.VITE_FIREBASE_PROJECT_ID || '').trim()
  if (!match || !uid || !projectId || !/^[A-Za-z0-9_-]{1,128}$/.test(uid)) return false
  // Firestore validates the Firebase ID token and applies the deployed rules.
  // A non-admin can read only their own /admins/{uid} document; enabled=true
  // therefore remains the server-side authorization check.
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/admins/${encodeURIComponent(uid)}`
  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${match[1]}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(6000)
    })
    if (!response.ok) return false
    const document = await response.json() as any
    return document?.fields?.enabled?.booleanValue === true
  } catch {
    return false
  }
}

async function musicBrainzFetch(url: string): Promise<{ response: Response; payload: any }> {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': `Top2000Beleggingsspel/19.1.0 (https://${getDeploymentHost()})`
    },
    signal: AbortSignal.timeout(8000)
  })
  if (response.status === 503 || response.status === 429) {
    const error: any = new Error('MusicBrainz vraagt tijdelijk om rust. Probeer deze aanvraag later opnieuw.')
    error.statusCode = 429
    throw error
  }
  if (!response.ok) {
    const error: any = new Error(`MusicBrainz gaf HTTP ${response.status}.`)
    error.statusCode = response.status === 404 ? 404 : 502
    throw error
  }
  return { response, payload: await response.json() }
}

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  if (!await requireAdmin(req)) return res.status(403).json({ error: 'Alleen beheerders mogen de genre-indexering uitvoeren.' })
  const step = String(req.query?.step || 'search')

  try {
    if (step === 'lookup') {
      const recordingId = String(req.query?.recordingId || '').trim()
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(recordingId)) {
        return res.status(400).json({ error: 'Ongeldige MusicBrainz recording-ID.' })
      }
      const url = `https://musicbrainz.org/ws/2/recording/${recordingId}?inc=tags+genres&fmt=json`
      const { payload } = await musicBrainzFetch(url)
      const sourceTags = [
        ...(Array.isArray(payload.tags) ? payload.tags : []),
        ...(Array.isArray(payload.genres) ? payload.genres : [])
      ]
      const byName = new Map<string, { name: string; count: number }>()
      sourceTags.forEach((tag: any) => {
        const name = String(tag?.name || '').trim()
        if (!name) return
        const key = normalizeText(name)
        const count = Math.max(1, Number(tag?.count) || 1)
        const existing = byName.get(key)
        byName.set(key, { name: existing?.name || name, count: (existing?.count || 0) + count })
      })
      return res.status(200).json({
        recordingId,
        matchedTitle: String(payload.title || ''),
        matchedArtist: getCreditStrings(payload['artist-credit']).join(' / '),
        firstReleaseDate: String(payload['first-release-date'] || ''),
        rawTags: [...byName.values()].sort((a, b) => b.count - a.count).slice(0, 40)
      })
    }

    if (step !== 'search') return res.status(400).json({ error: 'Onbekende MusicBrainz-stap.' })
    const title = String(req.query?.title || '').trim().slice(0, 180)
    const artist = String(req.query?.artist || '').trim().slice(0, 180)
    if (!title || !artist) return res.status(400).json({ error: 'Titel en artiest zijn verplicht.' })
    const queryTitle = searchableTitle(title)
    if (!queryTitle) return res.status(400).json({ error: 'De titel bevat geen doorzoekbare tekst na normalisatie.' })
    const query = `recording:"${escapeLucene(queryTitle)}" AND artist:"${escapeLucene(artist)}"`
    const url = `https://musicbrainz.org/ws/2/recording?fmt=json&limit=5&query=${encodeURIComponent(query)}`
    const { payload } = await musicBrainzFetch(url)
    const targetTitle = canonicalTitle(title)
    const targetArtist = normalizeText(artist).replace(/^the\s+/, '')
    const candidates = Array.isArray(payload.recordings) ? payload.recordings : []
    const candidateRows = candidates.map((candidate: any) => ({
      recordingId: String(candidate.id || ''),
      title: String(candidate.title || ''),
      artist: getCreditStrings(candidate['artist-credit']).join(' / '),
      matchScore: Number(candidate.score || 0),
      firstReleaseDate: String(candidate['first-release-date'] || '')
    })).filter((candidate: any) => candidate.recordingId && candidate.title && candidate.artist)
      .sort((a: any, b: any) => b.matchScore - a.matchScore)

    const ranked = candidates.map((candidate: any) => {
      const candidateTitle = canonicalTitle(String(candidate.title || ''))
      const names = getCreditStrings(candidate['artist-credit']).map(name => normalizeText(name).replace(/^the\s+/, ''))
      const exactTitle = candidateTitle === targetTitle
      const exactArtist = names.some(name => name === targetArtist)
      const score = Number(candidate.score || 0)
      return { candidate, exactTitle, exactArtist, score }
    }).filter((x: any) => x.exactTitle && x.exactArtist).sort((a: any, b: any) => b.score - a.score)

    const match = ranked[0]
    if (!match) return res.status(200).json({ matched: false, candidateCount: candidates.length, candidates: candidateRows })
    return res.status(200).json({
      matched: true,
      recordingId: String(match.candidate.id || ''),
      matchedTitle: String(match.candidate.title || ''),
      matchedArtist: getCreditStrings(match.candidate['artist-credit']).join(' / '),
      matchScore: match.score,
      firstReleaseDate: String(match.candidate['first-release-date'] || ''),
      candidates: candidateRows
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Onbekende verbindingsfout'
    const statusCode = Number((error as any)?.statusCode || 502)
    return res.status(statusCode).json({ error: `MusicBrainz is tijdelijk niet bereikbaar: ${message}` })
  }
}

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
      signal: AbortSignal.timeout(6000)
    })
    if (!response.ok) return false
    const document = await response.json() as any
    return document?.fields?.enabled?.booleanValue === true
  } catch {
    return false
  }
}

function normalise(value: unknown): string {
  return String(value || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('en-US')
    .replace(/\b(feat|ft|featuring)\.?\s+.*$/i, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim().replace(/\s+/g, ' ')
}

function normaliseArtist(value: unknown): string {
  return normalise(value)
}

function chooseExactTrack(rows: any[], title: string, artist: string, recordingId: string): any | null {
  if (!Array.isArray(rows) || !rows.length) return null
  if (recordingId) {
    return rows.find(row => String(row?.strMusicBrainzID || '').toLocaleLowerCase() === recordingId.toLocaleLowerCase()) || (rows.length === 1 ? rows[0] : null)
  }
  const targetTitle = normalise(title)
  const targetArtist = normaliseArtist(artist)
  return rows.find(row => {
    const candidateTitle = normalise(row?.strTrack)
    const candidateArtist = normaliseArtist(row?.strArtist)
    return candidateTitle === targetTitle && candidateArtist === targetArtist
  }) || null
}

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  if (!await requireAdmin(req)) return res.status(403).json({ error: 'Alleen beheerders mogen de genre-fallback uitvoeren.' })

  const title = String(req.query?.title || '').trim().slice(0, 180)
  const artist = String(req.query?.artist || '').trim().slice(0, 180)
  const recordingId = String(req.query?.recordingId || '').trim().slice(0, 64)
  if (!title || !artist) return res.status(400).json({ error: 'Titel en artiest zijn verplicht.' })

  try {
    const base = 'https://www.theaudiodb.com/api/v1/json/123'
    const call = async (endpoint: string, params: URLSearchParams) => fetch(`${base}/${endpoint}?${params.toString()}`, {
      headers: { Accept: 'application/json', 'User-Agent': `Top2000Beleggingsspel/20.0.0 (https://${getDeploymentHost()})` },
      signal: AbortSignal.timeout(9000)
    })
    const parseRows = async (response: Response) => {
      if (!response.ok) return []
      const payload = await response.json() as any
      return Array.isArray(payload?.track) ? payload.track : payload?.track ? [payload.track] : []
    }

    let match: any = null
    if (/^[0-9a-f-]{36}$/i.test(recordingId)) {
      const lookupParams = new URLSearchParams({ i: recordingId })
      const lookupResponse = await call('track-mb.php', lookupParams)
      if (lookupResponse.status === 429) return res.status(429).json({ error: 'TheAudioDB heeft de gratis aanvraaglimiet bereikt. De wachtrij kan later worden hervat.' })
      if (lookupResponse.status === 503) return res.status(503).json({ error: 'TheAudioDB is tijdelijk niet beschikbaar. Hervat de wachtrij later.' })
      if (lookupResponse.status !== 404 && !lookupResponse.ok) return res.status(502).json({ error: `TheAudioDB gaf HTTP ${lookupResponse.status}.` })
      match = chooseExactTrack(await parseRows(lookupResponse), title, artist, recordingId)
    }

    // If the MBID endpoint has no record, try the public free search endpoint.
    // Keep a full interval between the two shared-key requests (30/minute).
    if (!match) {
      if (/^[0-9a-f-]{36}$/i.test(recordingId)) await new Promise(resolve => setTimeout(resolve, 2100))
      const searchParams = new URLSearchParams({ s: artist, t: title })
      const searchResponse = await call('searchtrack.php', searchParams)
      if (searchResponse.status === 429) return res.status(429).json({ error: 'TheAudioDB heeft de gratis aanvraaglimiet bereikt. De wachtrij kan later worden hervat.' })
      if (searchResponse.status === 503) return res.status(503).json({ error: 'TheAudioDB is tijdelijk niet beschikbaar. Hervat de wachtrij later.' })
      if (searchResponse.status === 404) return res.status(200).json({ matched: false, rawTags: [] })
      if (!searchResponse.ok) return res.status(502).json({ error: `TheAudioDB gaf HTTP ${searchResponse.status}.` })
      match = chooseExactTrack(await parseRows(searchResponse), title, artist, '')
    }
    if (!match) return res.status(200).json({ matched: false, rawTags: [] })

    const rawTags: Array<{ name: string; count: number }> = []
    const genre = String(match.strGenre || '').trim()
    const style = String(match.strStyle || '').trim()
    if (genre) rawTags.push({ name: genre, count: 3 })
    if (style && normalise(style) !== normalise(genre)) rawTags.push({ name: style, count: 1 })

    return res.status(200).json({
      matched: rawTags.length > 0,
      rawTags,
      audioDbId: String(match.idTrack || ''),
      matchedTitle: String(match.strTrack || ''),
      matchedArtist: String(match.strArtist || ''),
      matchedRecordingId: String(match.strMusicBrainzID || '')
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Onbekende verbindingsfout'
    return res.status(502).json({ error: `TheAudioDB is tijdelijk niet bereikbaar: ${message}` })
  }
}

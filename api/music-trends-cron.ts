import { createSign } from 'node:crypto'
import defaultEdition from '../src/data/top2000-2025.json'
import { buildMusicTrendSnapshot, type TrackInput, type TrendSnapshot } from './_lib/music-trend-core'

const FIRESTORE_ROOT = 'https://firestore.googleapis.com/v1'
type JsonMap = Record<string, any>

function base64Url(value: string | Buffer): string {
  return Buffer.from(value).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
}
function decodeValue(value: JsonMap): any {
  if ('stringValue' in value) return value.stringValue
  if ('integerValue' in value) return Number(value.integerValue)
  if ('doubleValue' in value) return Number(value.doubleValue)
  if ('booleanValue' in value) return value.booleanValue
  if ('nullValue' in value) return null
  if ('timestampValue' in value) return value.timestampValue
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(decodeValue)
  if ('mapValue' in value) return decodeFields(value.mapValue.fields || {})
  return null
}
function decodeFields(fields: JsonMap): JsonMap {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decodeValue(value as JsonMap)]))
}
function encodeValue(value: any): JsonMap {
  if (value === null || value === undefined) return { nullValue: null }
  if (typeof value === 'string') return { stringValue: value }
  if (typeof value === 'boolean') return { booleanValue: value }
  if (typeof value === 'number') return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value }
  if (Array.isArray(value)) return { arrayValue: { values: value.map(encodeValue) } }
  if (typeof value === 'object') return { mapValue: { fields: encodeFields(value) } }
  throw new Error('Onbekend Firestore datatype.')
}
function encodeFields(fields: JsonMap): JsonMap {
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined).map(([key, value]) => [key, encodeValue(value)]))
}

async function getAccessToken(serviceAccount: JsonMap): Promise<string> {
  const now = Math.floor(Date.now() / 1000)
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claims = base64Url(JSON.stringify({
    iss: serviceAccount.client_email,
    scope: 'https://www.googleapis.com/auth/datastore',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  }))
  const unsigned = `${header}.${claims}`
  const signer = createSign('RSA-SHA256')
  signer.update(unsigned)
  signer.end()
  const assertion = `${unsigned}.${base64Url(signer.sign(String(serviceAccount.private_key).replace(/\\n/g, '\n')) )}`
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
    signal: AbortSignal.timeout(10000),
  })
  if (!response.ok) throw new Error(`Google OAuth gaf HTTP ${response.status}.`)
  const result = await response.json() as { access_token?: string }
  if (!result.access_token) throw new Error('Google OAuth leverde geen toegangstoken.')
  return result.access_token
}

function firestoreUrl(projectId: string, documentPath: string): string {
  return `${FIRESTORE_ROOT}/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/${documentPath}`
}
async function readDocument(projectId: string, token: string, path: string): Promise<JsonMap | null> {
  const response = await fetch(firestoreUrl(projectId, path), { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(10000) })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Firestore lezen (${path}) gaf HTTP ${response.status}.`)
  const document = await response.json() as JsonMap
  return decodeFields(document.fields || {})
}
async function listDocuments(projectId: string, token: string, path: string): Promise<JsonMap[]> {
  const all: JsonMap[] = []
  let pageToken = ''
  do {
    const url = new URL(firestoreUrl(projectId, path))
    url.searchParams.set('pageSize', '100')
    if (pageToken) url.searchParams.set('pageToken', pageToken)
    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(10000) })
    if (!response.ok) throw new Error(`Firestore lijst (${path}) gaf HTTP ${response.status}.`)
    const payload = await response.json() as JsonMap
    all.push(...(payload.documents || []).map((document: JsonMap) => ({ id: String(document.name || '').split('/').pop(), ...decodeFields(document.fields || {}) })))
    pageToken = String(payload.nextPageToken || '')
  } while (pageToken && all.length < 500)
  return all
}
async function writeDocument(projectId: string, token: string, path: string, data: JsonMap): Promise<void> {
  const response = await fetch(firestoreUrl(projectId, path), {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: encodeFields(data) }),
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) throw new Error(`Firestore opslaan (${path}) gaf HTTP ${response.status}: ${(await response.text()).slice(0, 400)}`)
}
function getLocalDate(): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Vienna', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]))
  return `${values.year}-${values.month}-${values.day}`
}
function slotFromCron(cron: string): string | null {
  if (cron === '15 6 * * *') return 'morning'
  if (cron === '15 13 * * *') return 'midday'
  if (cron === '15 20 * * *') return 'evening'
  return null
}
function normaliseEditionKey(id: string, label: string): string {
  return (id || label.toLocaleLowerCase('nl-NL').replace(/[^a-z0-9_-]+/g, '-').replace(/^-|-$/g, '') || 'current').slice(0, 120)
}
async function loadActiveEdition(projectId: string, token: string): Promise<{ editionId: string; tracks: TrackInput[] }> {
  const settings = await readDocument(projectId, token, 'settings/game') || {}
  const editionId = String(settings.activeEditionId || '')
  const editionLabel = String(settings.activeEdition || 'Top 2000 – 2025')
  if (!editionId) {
    const tracks = (defaultEdition as Array<{ rank: number; title: string; artist: string }>).map(track => ({ rank: Number(track.rank), title: String(track.title), artist: String(track.artist) }))
    return { editionId: normaliseEditionKey('', editionLabel), tracks }
  }
  if (!/^[A-Za-z0-9_-]{1,120}$/.test(editionId)) throw new Error('De actieve editie-ID is ongeldig.')
  const chunks = await listDocuments(projectId, token, `editions/${encodeURIComponent(editionId)}/trackChunks`)
  let raw: any[] = []
  for (const chunk of chunks.sort((a, b) => Number(a.id) - Number(b.id))) {
    if (Array.isArray(chunk.items)) raw.push(...chunk.items)
  }
  if (!raw.length) {
    const legacy = await listDocuments(projectId, token, `editions/${encodeURIComponent(editionId)}/tracks`)
    raw = legacy
  }
  const tracks = raw.map(item => ({ rank: Number(item.rank), title: String(item.title || ''), artist: String(item.artist || '') })).sort((a, b) => a.rank - b.rank)
  if (tracks.length !== 2000) throw new Error(`De actieve editie bevat ${tracks.length} nummers; de trendmeting verwacht 2.000. Er is niets opgeslagen.`)
  return { editionId, tracks }
}

export default async function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const secret = String(process.env.MUSIC_TRENDS_CRON_TOKEN || '')
  const auth = String(req.headers?.authorization || '')
  if (!secret || auth !== `Bearer ${secret}`) return res.status(401).json({ error: 'Niet geautoriseerd.' })

  const cron = String(req.headers?.['x-schedule-cron'] || '')
  const slot = slotFromCron(cron)
  if (!slot) return res.status(400).json({ error: 'Ongeldig of onbekend schema-slot.' })
  const accountJson = String(process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '')
  let serviceAccount: JsonMap
  try { serviceAccount = JSON.parse(accountJson) } catch { return res.status(500).json({ error: 'FIREBASE_SERVICE_ACCOUNT_JSON ontbreekt of is geen geldige JSON.' }) }
  const projectId = String(serviceAccount.project_id || process.env.VITE_FIREBASE_PROJECT_ID || '').trim()
  if (!projectId || !serviceAccount.client_email || !serviceAccount.private_key) return res.status(500).json({ error: 'Firebase service-account mist project_id, client_email of private_key.' })

  try {
    const token = await getAccessToken(serviceAccount)
    const { editionId, tracks } = await loadActiveEdition(projectId, token)
    const previous = await readDocument(projectId, token, `musicTrendSnapshots/${encodeURIComponent(editionId)}`) as TrendSnapshot | null
    const localDate = getLocalDate()
    const completedSlots = previous?.scheduleDate === localDate && Array.isArray((previous as any).completedSlots) ? (previous as any).completedSlots as string[] : []
    if (completedSlots.includes(slot)) return res.status(200).json({ ok: true, skipped: true, message: `Slot ${slot} voor ${localDate} was al verwerkt.` })

    const snapshot = await buildMusicTrendSnapshot(editionId, tracks, previous)
    const next = { ...snapshot, scheduleDate: localDate, completedSlots: [...completedSlots, slot], lastScheduleSlot: slot } as JsonMap
    await writeDocument(projectId, token, `musicTrendSnapshots/${encodeURIComponent(editionId)}`, next)
    return res.status(200).json({ ok: true, editionId, slot, date: localDate, availableSources: snapshot.availableSources, tracks: snapshot.rows.length })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Onbekende fout'
    return res.status(502).json({ error: message })
  }
}

import { readFile, writeFile, rename, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const idsPath = path.join(root, 'src/data/cover-identifiers-2025.json')
const manifestPath = path.join(root, 'public/album-covers/manifest.json')
const contact = process.env.MUSICBRAINZ_CONTACT || ''
const base = 'https://musicbrainz.org/ws/2'
const coverArtBase = 'https://coverartarchive.org'
const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
const arg = name => process.argv.find(item => item.startsWith(`--${name}=`))?.split('=').slice(1).join('=')
const limit = Math.max(0, Number(arg('limit') || 0))
const startRank = Math.max(1, Number(arg('start-rank') || 1))
const retryMissing = process.argv.includes('--retry-missing')

if (!contact || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) {
  throw new Error('Stel MUSICBRAINZ_CONTACT in op een geldig contact-e-mailadres. MusicBrainz vereist identificeerbare contactinformatie in de User-Agent.')
}
const identifiers = JSON.parse(await readFile(idsPath, 'utf8'))
let manifest
try { manifest = JSON.parse(await readFile(manifestPath, 'utf8')) }
catch { manifest = { schemaVersion: 1, edition: 'Top 2000 2025', covers: {} } }
manifest.covers ||= {}
manifest.releaseCache ||= {}
const sleepMs = 1100
let lastMusicBrainzRequest = 0

function norm(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/&/g, ' and ').replace(/\b(feat|ft|featuring)\.?\s+.*$/i, ' ')
    .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ')
}
function keyFor(track) { return `${norm(track.title)}|${norm(track.artist)}` }
function artistCredit(credit = []) { return credit.map(part => `${part.name || part.artist?.name || ''}${part.joinphrase || ''}`).join('').trim() }
async function fetchJson(url, options = {}) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(12000) })
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`)
    error.status = response.status
    throw error
  }
  return response.json()
}
async function musicBrainz(url) {
  const wait = sleepMs - (Date.now() - lastMusicBrainzRequest)
  if (wait > 0) await delay(wait)
  lastMusicBrainzRequest = Date.now()
  let attempt = 0
  while (true) {
    try {
      return await fetchJson(url, { headers: { Accept: 'application/json', 'User-Agent': `Top2000Beleggingsspel/21.0.0 (${contact})` } })
    } catch (error) {
      if (![429, 503].includes(error.status) || attempt >= 3) throw error
      attempt++
      await delay(5000 * attempt)
    }
  }
}
async function findRecording(track) {
  if (track.recordingId) return track.recordingId
  const query = `recording:"${track.title}" AND artist:"${track.artist}"`
  const url = `${base}/recording/?${new URLSearchParams({ query, fmt: 'json', limit: '5' })}`
  const result = await musicBrainz(url)
  const exact = (result.recordings || []).find(item => norm(item.title) === norm(track.title) && norm(artistCredit(item['artist-credit'])) === norm(track.artist))
  return exact?.id || null
}
async function coverForRelease(releaseId) {
  if (manifest.releaseCache[releaseId]) return manifest.releaseCache[releaseId]
  try {
    const result = await fetchJson(`${coverArtBase}/release/${encodeURIComponent(releaseId)}`, { headers: { Accept: 'application/json' } })
    const front = (result.images || []).find(image => image.front) || (result.images || [])[0]
    const imageUrl = front?.thumbnails?.['500'] || front?.thumbnails?.large || front?.image || null
    if (imageUrl) {
      const record = { releaseId, releaseTitle: result.release?.title || '', imageUrl, source: 'Cover Art Archive' }
      manifest.releaseCache[releaseId] = record
      return record
    }
  } catch (error) {
    if (![404, 400].includes(error.status)) throw error
  }
  return null
}
async function saveCheckpoint() {
  manifest.updatedAt = new Date().toISOString()
  await mkdir(path.dirname(manifestPath), { recursive: true })
  const temp = `${manifestPath}.tmp`
  await writeFile(temp, `${JSON.stringify(manifest, null, 2)}\n`)
  await rename(temp, manifestPath)
}

const allTracks = [...(identifiers.tracks || []), ...(identifiers.unmatched || [])].sort((a, b) => a.rank - b.rank)
const todo = allTracks.filter(track => track.rank >= startRank && (!manifest.covers[keyFor(track)] || (retryMissing && manifest.covers[keyFor(track)].status === 'not_found')))
const selected = limit ? todo.slice(0, limit) : todo
let processed = 0, found = 0, missing = 0, failed = 0
console.log(`Albumhoezen verzamelen voor ${selected.length} nummers (vanaf positie ${startRank}). Bestaande manifestregels blijven behouden.`)

for (const track of selected) {
  try {
    const recordingId = await findRecording(track)
    if (!recordingId) {
      missing++
      manifest.covers[keyFor(track)] = { rank: track.rank, title: track.title, artist: track.artist, status: 'not_found', source: 'MusicBrainz · geen exacte opname gevonden' }
      console.log(`[${track.rank}/2000] Geen exacte MusicBrainz-opname: ${track.title} — ${track.artist}`)
      processed++
      await saveCheckpoint()
      continue
    }
    const recording = await musicBrainz(`${base}/recording/${encodeURIComponent(recordingId)}?inc=releases&fmt=json`)
    if (norm(recording.title) !== norm(track.title) || norm(artistCredit(recording['artist-credit'])) !== norm(track.artist)) {
      throw new Error('MusicBrainz-ID komt niet exact overeen met titel en artiest; hoes overgeslagen.')
    }
    const releases = (recording.releases || []).slice(0, 15)
    let cover = null
    for (const release of releases) {
      cover = await coverForRelease(release.id)
      if (cover) break
      await delay(250)
    }
    if (!cover) {
      missing++
      manifest.covers[keyFor(track)] = { rank: track.rank, title: track.title, artist: track.artist, recordingId, status: 'not_found', source: 'Cover Art Archive · geen frontcover gevonden' }
      console.log(`[${track.rank}/2000] Geen frontcover in Cover Art Archive: ${track.title} — ${track.artist}`)
    } else {
      manifest.covers[keyFor(track)] = {
        rank: track.rank,
        title: track.title,
        status: 'found',
        artist: track.artist,
        recordingId,
        releaseId: cover.releaseId,
        releaseTitle: cover.releaseTitle,
        imageUrl: cover.imageUrl,
        source: cover.source,
      }
      found++
      console.log(`[${track.rank}/2000] Cover gevonden: ${track.title} — ${track.artist}`)
    }
  } catch (error) {
    failed++
    console.error(`[${track.rank}/2000] Fout: ${track.title} — ${track.artist}: ${error.message}`)
  }
  processed++
  await saveCheckpoint()
}

const foundTotal = Object.values(manifest.covers).filter(record => Boolean(record.imageUrl || record.localPath)).length
const notFoundTotal = Object.values(manifest.covers).filter(record => record.status === 'not_found').length
manifest.summary = { totalTracks: allTracks.length, coversFound: foundTotal, confirmedMissing: notFoundTotal, lastRunFound: found, lastRunMissing: missing, lastRunFailed: failed, updatedAt: manifest.updatedAt }
await saveCheckpoint()
console.log(`Klaar: ${found} gevonden, ${missing} niet gevonden, ${failed} fouten. Huidig totaal in manifest: ${Object.keys(manifest.covers).length}.`)

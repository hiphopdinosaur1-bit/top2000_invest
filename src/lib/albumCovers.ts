type AlbumCoverRecord = {
  rank?: number
  title: string
  artist: string
  imageUrl?: string | null
  localPath?: string | null
  source?: string
  releaseId?: string
}
type AlbumCoverManifest = { schemaVersion: number; covers: Record<string, AlbumCoverRecord> }

type CachedCoverLookup = { known: boolean; imageUrl: string | null }
let manifestPromise: Promise<Map<string, CachedCoverLookup>> | null = null

function normalise(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('nl-NL').replace(/&/g, ' and ')
    .replace(/\b(feat|ft|featuring)\.?\s+.*$/i, ' ')
    .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ')
}
function trackKey(title: string, artist: string): string {
  return `${normalise(title)}|${normalise(artist)}`
}

async function loadManifest(): Promise<Map<string, CachedCoverLookup>> {
  const response = await fetch('/album-covers/manifest.json', { cache: 'no-cache' })
  if (!response.ok) throw new Error(`Albumhoesindex gaf HTTP ${response.status}.`)
  const manifest = await response.json() as AlbumCoverManifest
  const lookup = new Map<string, CachedCoverLookup>()
  for (const [key, record] of Object.entries(manifest.covers || {})) {
    const image = String(record.localPath || record.imageUrl || '').trim() || null
    const value = { known: true, imageUrl: image }
    lookup.set(key, value)
    if (record.title && record.artist) lookup.set(trackKey(record.title, record.artist), value)
  }
  return lookup
}

/** Returns a positive or negative record from the shared manifest. Does not call external search APIs. */
export async function findCachedAlbumCover(title: string, artist: string): Promise<CachedCoverLookup> {
  if (!manifestPromise) {
    manifestPromise = loadManifest().catch(error => {
      manifestPromise = null
      throw error
    })
  }
  try {
    const covers = await manifestPromise
    return covers.get(trackKey(title, artist)) ?? { known: false, imageUrl: null }
  } catch {
    return { known: false, imageUrl: null }
  }
}

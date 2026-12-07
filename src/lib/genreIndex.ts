export type GenreSource = 'musicbrainz' | 'curated' | 'unknown'
export type GenreStatus = 'indexed' | 'no-match' | 'error' | 'manual'

export type MusicBrainzTag = { name: string; count: number }

export type TrackGenreEntry = {
  key: string
  identity: string
  title: string
  artist: string
  genres: string[]
  manualGenres?: string[]
  rawTags: MusicBrainzTag[]
  source: GenreSource
  status: GenreStatus
  musicbrainzId?: string
  musicbrainzTitle?: string
  musicbrainzArtist?: string
  matchScore?: number
  error?: string
  updatedAt: number
}

export type GenreQueueTrack = { key: string; identity: string; title: string; artist: string }

const VERSION_WORDS = /^(?:live\b.*|album\s+(?:version|edit)|albumversie|single\s+version|singleversie|radio\s+(?:edit|version)|remix(?:ed)?(?:\s+version)?|extended\s+(?:version|mix)|club\s+mix|acoustic\s+version|unplugged|instrumental\s+version|demo(?:\s+version)?|remaster(?:ed)?(?:\s+\d{4})?|\d{4}\s+remaster(?:ed)?|mono|stereo|original\s+(?:version|mix))$/i

export function stripGenreVersionAnnotations(value: string): string {
  let title = String(value || '').trim()
  title = title.replace(/\s*[([]([^\])]+)[)\]]\s*/g, (whole, inner: string) => VERSION_WORDS.test(String(inner).trim()) ? ' ' : whole)
  title = title.replace(/\s*[-–—]\s*(?:live\b.*|album\s+(?:version|edit)|albumversie|remaster(?:ed)?(?:\s+\d{4})?|\d{4}\s+remaster(?:ed)?|radio\s+(?:edit|version)|single\s+version|remix(?:ed)?(?:\s+version)?|extended\s+(?:version|mix)|club\s+mix|acoustic\s+version|unplugged|instrumental\s+version|demo(?:\s+version)?|original\s+(?:version|mix))\s*$/i, '')
  return title.trim().replace(/\s{2,}/g, ' ')
}

export function canonicalGenreTitle(value: string): string {
  return normalizeGenreText(stripGenreVersionAnnotations(value))
}

export function normalizeGenreText(value: string): string {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('en-US')
    .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ')
}

export function normalizeGenreArtist(value: string): string {
  return normalizeGenreText(value).replace(/^the\s+/, '')
}

export function trackGenreIdentity(track: { title: string; artist: string }): string {
  return `${canonicalGenreTitle(track.title)}\u001f${normalizeGenreArtist(track.artist)}`
}

function hash32(input: string, seed: number): number {
  let hash = seed >>> 0
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

export function trackGenreKey(track: { title: string; artist: string }): string {
  const identity = trackGenreIdentity(track)
  const first = hash32(identity, 0x811c9dc5).toString(16).padStart(8, '0')
  const second = hash32(identity, 0x9e3779b9).toString(16).padStart(8, '0')
  return `${first}${second}`
}

export function genreBucketId(key: string): string {
  const bucket = Number.parseInt(key.slice(0, 2), 16) % 32
  return `bucket-${String(bucket).padStart(2, '0')}`
}

const GENRE_ALIASES: Record<string, string> = {
  'rock n roll': 'rock and roll', 'rock and roll': 'rock and roll', 'rockabilly': 'rockabilly',
  'classic rock': 'classic rock', 'hard rock': 'hard rock', 'soft rock': 'soft rock', 'pop rock': 'pop rock',
  'progressive rock': 'progressive rock', 'prog rock': 'progressive rock', 'art rock': 'art rock', 'alternative rock': 'alternative rock',
  'indie rock': 'indie rock', 'blues rock': 'blues rock', 'folk rock': 'folk rock', 'country rock': 'country rock',
  'psychedelic rock': 'psychedelic rock', 'surf rock': 'surf rock', 'garage rock': 'garage rock', 'glam rock': 'glam rock',
  'punk rock': 'punk rock', 'post punk': 'post-punk', 'post punk revival': 'post-punk', 'grunge': 'grunge',
  'heavy metal': 'heavy metal', 'metal': 'metal', 'thrash metal': 'thrash metal', 'nu metal': 'nu metal',
  'alternative metal': 'alternative metal', 'power metal': 'power metal', 'symphonic metal': 'symphonic metal',
  'death metal': 'death metal', 'black metal': 'black metal',
  'pop': 'pop', 'dance pop': 'dance-pop', 'synth pop': 'synthpop', 'synthpop': 'synthpop', 'electropop': 'electropop',
  'indie pop': 'indie pop', 'baroque pop': 'baroque pop', 'art pop': 'art pop', 'power pop': 'power pop', 'chamber pop': 'chamber pop',
  'disco': 'disco', 'funk': 'funk', 'soul': 'soul', 'northern soul': 'soul', 'motown': 'soul', 'r and b': 'r&b',
  'rhythm and blues': 'r&b', 'contemporary r and b': 'r&b', 'r b': 'r&b', 'neo soul': 'neo-soul',
  'hip hop': 'hip-hop', 'hip-hop': 'hip-hop', 'rap': 'hip-hop', 'rap rock': 'rap rock',
  'country': 'country', 'country pop': 'country pop', 'alt country': 'alternative country', 'bluegrass': 'bluegrass',
  'folk': 'folk', 'singer songwriter': 'singer-songwriter', 'chanson': 'chanson', 'reggae': 'reggae', 'ska': 'ska',
  'jazz': 'jazz', 'jazz fusion': 'jazz fusion', 'swing': 'swing', 'blues': 'blues',
  'electronic': 'electronic', 'electronica': 'electronic', 'house': 'house', 'deep house': 'house', 'techno': 'techno',
  'trance': 'trance', 'ambient': 'ambient', 'trip hop': 'trip-hop', 'big beat': 'big beat', 'edm': 'EDM',
  'classical': 'classical', 'opera': 'opera', 'film score': 'film score', 'soundtrack': 'soundtrack',
  'latin': 'latin', 'latin pop': 'latin pop', 'salsa': 'salsa', 'world music': 'world music',
  'new wave': 'new wave', 'adult contemporary': 'adult contemporary'
}

export function normalizeMusicBrainzTags(tags: MusicBrainzTag[]): string[] {
  const tally = new Map<string, number>()
  for (const tag of tags) {
    const key = normalizeGenreText(tag.name)
    const genre = GENRE_ALIASES[key]
    if (!genre) continue
    tally.set(genre, (tally.get(genre) || 0) + Math.max(1, Number(tag.count) || 1))
  }
  return [...tally.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'nl')).slice(0, 4).map(([genre]) => genre)
}

export function cleanManualGenres(value: string): string[] {
  return [...new Set(value.split(/[,;\n]+/).map(x => x.trim()).filter(Boolean))].slice(0, 6)
}

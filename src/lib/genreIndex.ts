export type GenreSource = 'musicbrainz' | 'theaudiodb' | 'wikipedia' | 'curated' | 'unknown'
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
  theAudioDbTags?: MusicBrainzTag[]
  wikipediaTags?: MusicBrainzTag[]
  musicBrainzError?: string
  theAudioDbId?: string
  theAudioDbError?: string
  wikipediaError?: string
  source: GenreSource
  status: GenreStatus
  musicbrainzId?: string
  musicbrainzTitle?: string
  musicbrainzArtist?: string
  matchScore?: number
  error?: string
  matchRejected?: boolean
  updatedAt: number
}

export type GenreQueueTrack = { key: string; identity: string; title: string; artist: string }

/**
 * The choices shown to administrators are deliberately controlled. MusicBrainz tags,
 * TheAudioDB tags, Wikipedia infobox genres and manual corrections are always mapped to one of these values; users cannot
 * accidentally create dozens of spelling variants.
 */
export const CANONICAL_GENRE_GROUPS: Array<{ label: string; genres: string[] }> = [
  { label: 'Rock', genres: [
    'rock', 'alternative rock', 'art rock', 'arena rock', 'album rock', 'AOR', 'hard rock', 'acoustic rock', 'beat', 'folk rock', 'grunge', 'new wave', 'neo-prog', 'piano rock', 'rock opera', 'shock rock',
    'blues rock', 'boogie rock', 'britpop', 'classic rock', 'college rock', 'country rock',
    'dance-rock', 'funk rock', 'garage rock', 'glam rock', 'heartland rock', 'indie rock',
    'post-britpop', 'post-grunge', 'post-punk', 'progressive rock', 'psychedelic rock', 'punk',
    'punk rock', 'rock and roll', 'rockabilly', 'roots rock', 'southern rock', 'space rock',
    'soft rock', 'stoner rock', 'surf rock', 'swamp rock'
  ] },
  { label: 'Metal', genres: [
    'metal', 'alternative metal', 'black metal', 'death metal', 'glam metal', 'gothic metal', 'hardcore', 'heavy metal',
    'industrial metal', 'metalcore', 'nu metal', 'power metal', 'symphonic metal', 'thrash metal'
  ] },
  { label: 'Pop', genres: [
    'pop', 'adult contemporary', 'alternative pop', 'art pop', 'baroque pop', 'boy band', 'dream pop', 'indie',
    'chamber pop', 'dance-pop', 'electropop', 'europop', 'eurodance', 'indie pop', 'pop punk',
    'pop rock', 'pop soul', 'power pop', 'progressive pop', 'psychedelic pop', 'surf pop', 'synthpop',
    'traditional pop', 'vocal pop'
  ] },
  { label: 'Nederlandstalig & Duitstalig', genres: [
    'nederlandstalig', 'nederpop', 'levenslied', 'kleinkunst', 'palingsound', 'duitstalig', 'schlager'
  ] },
  { label: 'Soul, R&B, Funk & Disco', genres: [
    'soul', 'blue-eyed soul', 'neo-soul', 'r&b', 'funk', 'disco'
  ] },
  { label: 'Hip-hop & Rap', genres: [
    'hip-hop', 'abstract hip hop', 'alternative hip hop', 'conscious hip hop', 'gangsta rap',
    'g-funk', 'hardcore hip hop', 'pop rap', 'rap metal', 'rap rock'
  ] },
  { label: 'Electronic & Dance', genres: [
    'electronic', 'ambient', 'big beat', 'dance', 'downtempo', 'EDM', 'electro', 'electro house',
    'french house', 'house', 'indietronica', 'new age', 'nu disco', 'techno', 'trance', 'trip-hop'
  ] },
  { label: 'Country, Folk, Reggae & Wereld', genres: [
    'americana', 'bluegrass', 'celtic', 'celtic punk', 'chanson', 'country', 'country ballad',
    'country pop', 'folk', 'folk pop', 'indie folk', 'irish folk', 'latin', 'latin pop', 'latin rock',
    'reggae', 'reggae pop', 'reggae rock', 'ska', 'singer-songwriter', 'world music'
  ] },
  { label: 'Jazz & Blues', genres: [
    'blues', 'british blues', 'jazz', 'jazz fusion', 'jazz rock', 'piano blues', 'swing', 'vocal jazz'
  ] },
  { label: 'Klassiek, Film & Theater', genres: [
    'classical', 'classical crossover', 'film score', 'musical', 'opera', 'opera rock', 'soundtrack'
  ] },
  { label: 'Overig', genres: ['onbekend'] }
]

export const CANONICAL_GENRES = CANONICAL_GENRE_GROUPS.flatMap(group => group.genres)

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
  'indie': 'indie rock', 'alternative': 'alternative rock', 'classic': 'classic rock', 'hardrock': 'hard rock',
  'softrock': 'soft rock', 'grunge': 'grunge',
  'new wave': 'new wave', 'punk': 'punk', 'rock n roll': 'rock and roll', 'rock and roll': 'rock and roll',
  'rockabilly': 'rockabilly', 'classic rock': 'classic rock', 'album rock': 'classic rock', 'arena rock': 'classic rock',
  'aor': 'AOR', 'hard rock': 'hard rock', 'soft rock': 'soft rock', 'pop rock': 'pop rock', 'rock pop': 'pop rock', 'urban and r b': 'r&b', 'urban r and b': 'r&b', 'urban r b': 'r&b', 'dance electronic': 'electronic',
  'pop rock contemporary': 'pop rock', 'progressive rock': 'progressive rock', 'prog rock': 'progressive rock', 'art rock': 'art rock',
  'alternative rock': 'alternative rock', 'indie rock': 'indie rock', 'blues rock': 'blues rock', 'folk rock': 'folk rock',
  'country rock': 'country rock', 'psychedelic rock': 'psychedelic rock', 'surf rock': 'surf rock', 'surf': 'surf rock',
  'garage rock': 'garage rock', 'glam rock': 'glam rock', 'punk rock': 'punk rock', 'post punk': 'post-punk',
  'post punk revival': 'post-punk', 'post britpop': 'post-britpop', 'post grunge': 'post-grunge', 'southern rock': 'southern rock',
  'heartland rock': 'heartland rock', 'roots rock': 'roots rock', 'college rock': 'college rock', 'swamp rock': 'swamp rock',
  'boogie rock': 'boogie rock', 'space rock': 'space rock', 'acoustic rock': 'acoustic rock', 'dance rock': 'dance-rock',
  'rock': 'rock', 'rock music': 'rock', 'pop music': 'pop', 'heavy metal music': 'heavy metal', 'alternative rock music': 'alternative rock', 'britpop': 'britpop', 'heavy metal': 'heavy metal', 'metal': 'metal',
  'thrash metal': 'thrash metal', 'nu metal': 'nu metal', 'alternative metal': 'alternative metal', 'power metal': 'power metal',
  'symphonic metal': 'symphonic metal', 'death metal': 'death metal', 'black metal': 'black metal', 'industrial metal': 'industrial metal',
  'metalcore': 'metalcore', 'glam metal': 'glam metal', 'pop': 'pop', 'pop music': 'pop',
  'indie pop': 'indie pop', 'synth pop': 'synthpop', 'electropop': 'electropop', 'dance pop': 'dance-pop',
  'synthpop': 'synthpop', 'baroque pop': 'baroque pop', 'art pop': 'art pop', 'power pop': 'power pop',
  'chamber pop': 'chamber pop', 'alternative pop': 'alternative pop', 'progressive pop': 'progressive pop', 'surf pop': 'surf pop',
  'europop': 'europop', 'european pop': 'europop', 'contemporary pop rock': 'pop rock', 'alternative pop rock': 'alternative rock',
  'adult contemporary': 'adult contemporary', 'traditional pop': 'traditional pop', 'boy band': 'boy band', 'disco': 'disco',
  'nu disco': 'nu disco', 'funk': 'funk', 'soul': 'soul', 'neo soul': 'neo-soul',
  'neo-soul': 'neo-soul', 'blue eyed soul': 'soul', 'pop soul': 'soul', 'northern soul': 'soul',
  'motown': 'soul', 'r and b': 'r&b', 'rhythm and blues': 'r&b', 'contemporary r and b': 'r&b',
  'contemporary r b': 'r&b', 'alternative r b': 'r&b', 'r b': 'r&b', 'funk soul': 'funk',
  'hip hop': 'hip-hop', 'hiphop': 'hip-hop', 'rap music': 'hip-hop', 'hip-hop': 'hip-hop',
  'rap': 'hip-hop', 'pop rap': 'hip-hop', 'alternative hip hop': 'hip-hop', 'abstract hip hop': 'hip-hop',
  'conscious hip hop': 'hip-hop', 'hardcore hip hop': 'hip-hop', 'gangsta rap': 'hip-hop', 'rap rock': 'rap rock',
  'rap metal': 'rap metal', 'g funk': 'hip-hop', 'midwestern rap': 'hip-hop', 'country': 'country',
  'country music': 'country', 'americana': 'americana', 'country pop': 'country pop', 'contemporary country': 'country',
  'alt country': 'americana', 'bluegrass': 'bluegrass', 'folk': 'folk', 'alternative folk': 'folk',
  'indie folk': 'folk', 'folk pop': 'folk pop', 'singer songwriter': 'singer-songwriter', 'chanson': 'chanson',
  'chanson francaise': 'chanson', 'reggae': 'reggae', 'ska': 'ska', 'dub': 'reggae',
  'reggae pop': 'reggae pop', 'reggae pop music': 'reggae pop', 'reggae rock': 'reggae rock', 'celtic': 'celtic',
  'celtic punk': 'celtic punk', 'irish folk': 'irish folk', 'latin': 'latin', 'latin pop': 'latin pop',
  'latin rock': 'latin rock', 'world': 'world music', 'world music': 'world music', 'jazz': 'jazz',
  'bebop': 'jazz', 'smooth jazz': 'jazz', 'jazz fusion': 'jazz fusion', 'jazz rock': 'jazz rock',
  'vocal jazz': 'vocal jazz', 'swing': 'swing', 'blues': 'blues', 'british blues': 'blues',
  'piano blues': 'blues', 'electronic': 'electronic', 'electronica': 'electronic', 'electro': 'electronic',
  'idm': 'electronic', 'elektro': 'electronic', 'house': 'house', 'deep house': 'house',
  'french house': 'house', 'electro house': 'house', 'techno': 'techno', 'trance': 'trance',
  'ambient': 'ambient', 'trip hop': 'trip-hop', 'big beat': 'big beat', 'edm': 'EDM',
  'dance': 'dance', 'downtempo': 'downtempo', 'indietronica': 'electronic', 'new age': 'new age',
  'classical': 'classical', 'classical crossover': 'classical crossover', 'opera': 'opera', 'film score': 'film score',
  'soundtrack': 'soundtrack', 'film soundtrack': 'soundtrack', 'movie soundtrack': 'soundtrack', 'score': 'film score',
  'musical': 'musical', 'opera rock': 'opera rock', 'nederlandstalig': 'nederlandstalig', 'nederpop': 'nederpop',
  'levenslied': 'levenslied', 'kleinkunst': 'kleinkunst', 'palingsound': 'palingsound', 'duitstalig': 'duitstalig',
  'schlager': 'schlager'
}

export function canonicalizeGenreSelection(value: string): string | undefined {
  const key = normalizeGenreText(value)
  const mapped = GENRE_ALIASES[key]
  if (mapped && CANONICAL_GENRES.includes(mapped)) return mapped
  return CANONICAL_GENRES.find(genre => normalizeGenreText(genre) === key)
}

// Tags that describe mood, popularity, a chart, or a vocal characteristic rather than a useful genre.
const NON_GENRE_TAGS = new Set([
  'seen live', 'favorites', 'favourites', 'favorite', 'favourite', 'my favorites', 'my favourites', 'spotify', 'albums i own', 'albums i have', 'under 2000 listeners', 'under 1 million listeners', 'beautiful', 'awesome', 'love', 'loved', 'male vocalists', 'female vocalists', 'male vocalist', 'female vocalist', 'british', 'american', 'english', '90s', '80s', '70s', '60s', '2000s', '2010s', '2020s', 'party', 'romantic', 'happy', 'catchy', 'sexy', 'lovely', 'sweet', 'melancholy', 'smooth', 'chill',
  'vocal', 'male vocal', 'female vocal', 'english', 'interview', 'christmas music', 'christmas',
  'chart hits', 'billboard hot 100', 'billboard hot 100 2025', 'offizielle charts', '5 wochen'
])

export function mappedMusicBrainzTag(name: string, customMappings: Record<string, string> = {}): string | undefined {
  const key = normalizeGenreText(name)
  if (!key) return undefined
  if (Object.prototype.hasOwnProperty.call(customMappings, key)) {
    const custom = customMappings[key]
    if (!custom) return undefined // An empty custom value explicitly suppresses this raw tag.
    if (CANONICAL_GENRES.includes(custom)) return custom
  }
  if (NON_GENRE_TAGS.has(key)) return undefined
  return GENRE_ALIASES[key]
}

export function isMusicBrainzTagMapped(name: string, customMappings: Record<string, string> = {}): boolean {
  const key = normalizeGenreText(name)
  return Boolean(!key || NON_GENRE_TAGS.has(key) || Object.prototype.hasOwnProperty.call(customMappings, key) || mappedMusicBrainzTag(key, customMappings))
}

export function normalizeMusicBrainzTags(tags: MusicBrainzTag[], customMappings: Record<string, string> = {}): string[] {
  const tally = new Map<string, number>()
  for (const tag of tags) {
    const genre = mappedMusicBrainzTag(tag.name, customMappings)
    if (!genre) continue
    tally.set(genre, (tally.get(genre) || 0) + Math.max(1, Number(tag.count) || 1))
  }
  return [...tally.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'nl')).slice(0, 4).map(([genre]) => genre)
}


/** Keep "onbekend" exclusive: a real genre classification replaces it. */
export function normalizeManualGenreSelection(values: string[]): string[] {
  const selected = [...new Set(values.filter(value => CANONICAL_GENRES.includes(value)))].slice(0, 4)
  const hasSpecificGenre = selected.some(value => normalizeGenreText(value) !== 'onbekend')
  return hasSpecificGenre ? selected.filter(value => normalizeGenreText(value) !== 'onbekend') : selected.slice(0, 1)
}

export function toggleManualGenreSelection(current: string[], genre: string, checked: boolean): string[] {
  if (!CANONICAL_GENRES.includes(genre)) return current
  if (!checked) return current.filter(value => value !== genre)
  if (normalizeGenreText(genre) === 'onbekend') return ['onbekend']
  return normalizeManualGenreSelection([...current.filter(value => normalizeGenreText(value) !== 'onbekend'), genre])
}

export function cleanManualGenres(value: string): string[] {
  return [...new Set(value.split(/[,;\n]+/).map(x => x.trim()).filter(x => CANONICAL_GENRES.includes(x)))].slice(0, 6)
}

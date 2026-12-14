import { lazy, Suspense, useEffect, useMemo, useRef, useState, type FormEvent, type ChangeEvent } from 'react'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { collection, doc, getDoc, getDocs, onSnapshot, query as firestoreQuery, where, orderBy, limit, serverTimestamp, setDoc, updateDoc, deleteDoc, writeBatch, runTransaction, increment } from 'firebase/firestore'
import { ArrowUpRight, Camera, Check, Disc3, ListPlus, FileSpreadsheet, Download, LogOut, Music2, Search, ShieldCheck, ShoppingCart, Sparkles, Users, Wallet, X, Upload, AlertTriangle, CircleHelp, Menu, Play, Settings, UserRound, ChevronDown, ChevronUp, Pause, SkipBack, SkipForward, TrendingUp } from 'lucide-react'
import * as XLSX from 'xlsx'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { auth, db, firebaseConfigured, keepSessionOnDevice } from './lib/firebase'
import { addPasswordToCurrentAccount, completeLogin, ensurePlayerProfile, isEmailLink, loginWithPassword, logout, registerWithPassword, resetPassword, savePlayerName } from './lib/auth'
import { buyTrack, sellTrack, ensurePortfolio, STARTING_CAPITAL, MAX_PORTFOLIO_SIZE } from './lib/game'
import { calculatePurchasePrice, DEFAULT_PURCHASE_PERCENTAGES, getPurchasePercent, getSeasonStatus, isFeeFreeTradingPeriod, normalizePurchasePercent, type PurchasePercentages, type SeasonPricingOverride } from './lib/seasons'
const ForecastPanel = lazy(() => import('./components/ForecastPanel'))
import GuideModal from './components/GuideModal'
import QuestionBankAdmin from './components/QuestionBankAdmin'
import WildcardPanel from './components/WildcardPanel'
import WildcardInboxAdmin from './components/WildcardInboxAdmin'
import AppInstallationsAdmin from './components/AppInstallationsAdmin'
import CommunityChat from './components/CommunityChat'
import QuizPanel from './components/QuizPanel'
import { compressProfilePhoto, saveProfilePhoto } from './lib/profile'
import tracks2025 from './data/top2000-2025.json'
import { genresForTrack } from './data/trackGenres'
import { findCachedAlbumCover } from './lib/albumCovers'
import type { Holding, PlayerProfile, Portfolio, Track, PublicPlayer, PlayerStanding } from './types'
import { evaluateBadges } from './lib/badges'
import { CANONICAL_GENRE_GROUPS, CANONICAL_GENRES, canonicalizeGenreSelection, genreBucketId, mappedMusicBrainzTag, normalizeGenreText, normalizeMusicBrainzTags, trackGenreIdentity, trackGenreKey, normalizeManualGenreSelection, toggleManualGenreSelection, type GenreQueueTrack, type TrackGenreEntry } from './lib/genreIndex'

const tracks = tracks2025 as Track[]
const money = (value: number) => `${Math.round(value).toLocaleString('nl-NL')} pt`
type ImportedTrack = { rank:number; title:string; artist:string; year:number|null; previousRank:number|null; matchRank:number|null; rankHistory:Record<string,number|null>; matchStatus:'exact'|'ambiguous'|'unmatched'|'manual'|'new' }
type GenreIndexJob = { status:'ready'|'running'|'paused'|'completed'|'completed-with-errors'; mode?:'full'|'retry'|'fallback-only'|'wikipedia-only'; queue:GenreQueueTrack[]; total:number; cursor:number; processed:number; errors:number; editionId:string; updatedAt:number; lastTrack?:string }
type GenreReviewFilter = 'needs-review'|'all'|'missing'|'unknown'|'errors'|'no-match'|'manual'|'musicbrainz'|'theaudiodb'|'wikipedia'|'curated'|'low-score'
type GenreMatchCandidate = { recordingId:string; title:string; artist:string; matchScore:number; firstReleaseDate:string }
type EditionPreflightItem = { key:string; label:string; status:'ok'|'warning'|'blocker'; detail:string }
type EditionPreflightResult = { editionId:string; checkedAt:number; items:EditionPreflightItem[]; portfolioCount:number; carried:number; dropped:number; transactionCount:number; questionDrafts:number; blockers:number; warnings:number }
const normalize = (value:string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('nl-NL').replace(/&/g,'and').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ')
// Ignore version notes in parentheses/brackets when comparing titles and artist credits.
const normalizeTrackMatch = (value:string) => normalize(String(value || '').replace(/\([^)]*\)/g,' ').replace(/\[[^\]]*\]/g,' '))
const editionYearFromLabel = (label:string, fallback:string) => [...label.matchAll(/20\d{2}/g)].at(-1)?.[0] ?? fallback

// Conservative fuzzy suggestions: these are proposals for the admin, never auto-links.
const similarity = (a:string, b:string) => {
  const left = normalizeTrackMatch(a), right = normalizeTrackMatch(b)
  if (!left || !right) return 0
  if (left === right) return 1
  const tokensA = new Set(left.split(' ')), tokensB = new Set(right.split(' '))
  const tokenScore = 2 * [...tokensA].filter(token=>tokensB.has(token)).length / (tokensA.size + tokensB.size)
  const compactA = left.replace(/ /g,''), compactB = right.replace(/ /g,'')
  const bigrams = (value:string) => new Set(Array.from({length:Math.max(0,value.length-1)},(_,i)=>value.slice(i,i+2)))
  const gramsA = bigrams(compactA), gramsB = bigrams(compactB)
  const bigramScore = gramsA.size && gramsB.size ? 2 * [...gramsA].filter(gram=>gramsB.has(gram)).length / (gramsA.size + gramsB.size) : 0
  return Math.max(tokenScore, bigramScore)
}
const suggestedMatches = (track:ImportedTrack, previous:Track[]) => previous
  .map(old=>({old, score: similarity(track.title,old.title)*0.72 + similarity(track.artist,old.artist)*0.28}))
  .filter(item=>item.score>=0.38)
  .sort((a,b)=>b.score-a.score || a.old.rank-b.old.rank)
  .slice(0,8)

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<PlayerProfile | null>(null)
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null)
  const [quizPurchasedSlots, setQuizPurchasedSlots] = useState(0)
  const [quizOpen, setQuizOpen] = useState(false)
  const [quizEnabled, setQuizEnabled] = useState(false)
  const [quizCheckinAwarded, setQuizCheckinAwarded] = useState(0)
  const [quizInitialProfile, setQuizInitialProfile] = useState<{points:number;returnStreak:number;correctStreak:number;purchasedSlots:number}|null>(null)
  const [portfolioHistory, setPortfolioHistory] = useState<Array<{id:string;name:string;value:number;at:number;cash:number;holdings:Holding[];transactionCount:number;archiveVersion:number}>>([])
  const [selectedArchiveEdition, setSelectedArchiveEdition] = useState('')
  const [badgeView, setBadgeView] = useState('current')
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loginMode, setLoginMode] = useState<'login' | 'register'>('login')
  const [showPasswordSetup, setShowPasswordSetup] = useState(false)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [needsName, setNeedsName] = useState(false)
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'overview' | 'market' | 'collection' | 'forecast' | 'wildcard' | 'badges' | 'players' | 'history' | 'admin'>('overview')
  const [isAdmin, setIsAdmin] = useState(false)
  const [seasonPricingOverride, setSeasonPricingOverride] = useState<SeasonPricingOverride>('auto')
  const [startupPhaseEnabled, setStartupPhaseEnabled] = useState(true)
  const [purchasePercentages, setPurchasePercentages] = useState<PurchasePercentages>(DEFAULT_PURCHASE_PERCENTAGES)
  const [purchasePercentDraft, setPurchasePercentDraft] = useState({ active: '100', finalMonth: '100', offSeason: '150' })
  const [offSeasonThroughDecemberDay, setOffSeasonThroughDecemberDay] = useState(14)
  const [offSeasonThroughDecemberDayDraft, setOffSeasonThroughDecemberDayDraft] = useState('14')
  const [clockNow, setClockNow] = useState(() => Date.now())
  const seasonStatus = getSeasonStatus(new Date(clockNow), seasonPricingOverride, offSeasonThroughDecemberDay)
  const [gameEnabled, setGameEnabled] = useState(true)
  const [wildcardSubmissionsOpen, setWildcardSubmissionsOpen] = useState(true)
  const marketOpen = gameEnabled
  const currentPurchasePercent = isFeeFreeTradingPeriod(new Date(clockNow)) ? 100 : getPurchasePercent(startupPhaseEnabled, seasonStatus.phase, purchasePercentages)
  const [resetTargetUid, setResetTargetUid] = useState('')
  const [activeEdition, setActiveEdition] = useState('Top 2000 – 2025')
  const [wildcardTargetYear, setWildcardTargetYear] = useState(() => Number(editionYearFromLabel(activeEdition, '2025')) + 1)
  const [wildcardReferenceEditionId, setWildcardReferenceEditionId] = useState('')
  const [wildcardReferenceEditionName, setWildcardReferenceEditionName] = useState('')
  const [wildcardReferenceTracks, setWildcardReferenceTracks] = useState<Track[]>([])
  const [wildcardReferenceLoadedId, setWildcardReferenceLoadedId] = useState('')
  const [activeEditionId, setActiveEditionId] = useState('')
  const [marketTracks, setMarketTracks] = useState<Track[]>(tracks)
  const [savedEditionId, setSavedEditionId] = useState('')
  const [editionPreflight, setEditionPreflight] = useState<EditionPreflightResult | null>(null)
  const [editionPreflightBusy, setEditionPreflightBusy] = useState(false)
  const [rolloverRecovery, setRolloverRecovery] = useState<{id:string;status:string;fromEdition:string;toEdition:string;processed:number;portfolioCount:number;createdAt:number}|null>(null)
  const [rolloverRecoveryBusy, setRolloverRecoveryBusy] = useState(false)
  const [wildcardReviewPending, setWildcardReviewPending] = useState(-1)
  const [adminPlayers, setAdminPlayers] = useState<Array<{uid:string;displayName:string;email:string;isBlocked:boolean;isTestAccount:boolean}>>([])
  const [editionHistory, setEditionHistory] = useState<Array<{id:string;name:string;status:string;importedAt:number;sourceFile:string;trackCount:number}>>([])
  const [adminSection, setAdminSection] = useState<'players' | 'game' | 'edition' | 'genres' | 'export' | 'maintenance' | 'questions' | 'wildcards' | 'pwa'>('players')
  const [openPlayerUid, setOpenPlayerUid] = useState<string | null>(null)
  const [playerTx, setPlayerTx] = useState<Record<string, Array<{id:string;type:string;rank:number;title:string;artist:string;amount:number;at:number}>>>({})
  const [myTransactions, setMyTransactions] = useState<Array<{id:string;type:string;rank:number;title:string;artist:string;amount:number;at:number}>>([])
  const [showWelcomeGuide, setShowWelcomeGuide] = useState(false)
  const [guideStep, setGuideStep] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [playingPreview, setPlayingPreview] = useState<{track:Track;videoId:string;videoTitle:string;channelTitle:string}|null>(null)
  const [playerMinimized, setPlayerMinimized] = useState(false)
  const [playlist, setPlaylist] = useState<Track[]>(() => { try { const saved = window.localStorage.getItem('top2000-playlist-v1'); return saved ? JSON.parse(saved) as Track[] : [] } catch { return [] } })
  const [playlistOpen, setPlaylistOpen] = useState(false)
  const [playlistHistory, setPlaylistHistory] = useState<Track[]>([])
  const presenceStateRef = useRef<{tab:string; playing:{track:Track}|null; isPlaying:boolean}>({tab:'overview',playing:null,isPlaying:false})
  const publishPresenceRef = useRef<() => void>(() => undefined)
  const playNextRef = useRef<() => void>(() => undefined)
  const [isPlaying, setIsPlaying] = useState(true)
  const playerFrame = useRef<HTMLIFrameElement>(null)
  const [linkedinClicks, setLinkedinClicks] = useState<Array<{uid:string;name:string;count:number;last:number|null}>|null>(null)
  function countLinkedinClick() {
    if (!db || !user || isAdmin) return
    void setDoc(doc(db,'linkedinClicks',user.uid),{displayName:(profile?.displayName || 'Speler').slice(0,40),count:increment(1),lastAt:serverTimestamp()},{merge:true}).catch(()=>{})
  }
  async function togglePlayerActivity(uid: string) {
    if (openPlayerUid === uid) { setOpenPlayerUid(null); return }
    setOpenPlayerUid(uid)
    if (playerTx[uid] || !db) return
    try {
      const snap = await getDocs(firestoreQuery(collection(db,'transactions'), where('playerId','==',uid), orderBy('at','desc'), limit(50)))
      setPlayerTx(prev => ({...prev, [uid]: snap.docs.map(d => ({id:d.id, type:String(d.data().type), rank:Number(d.data().rank), title:String(d.data().title), artist:String(d.data().artist), amount:Number(d.data().amount), at:Number(d.data().at)}))}))
    } catch (e) { setError(errorMessage(e)) }
  }
  async function loadLinkedinClicks() {
    if (!db) return
    try {
      const snap = await getDocs(collection(db,'linkedinClicks'))
      setLinkedinClicks(snap.docs.map(d => ({uid:d.id, name:String(d.data().displayName ?? 'Speler'), count:Number(d.data().count ?? 0), last:d.data().lastAt?.toMillis?.() ?? null})).sort((a,b)=>(b.last ?? 0)-(a.last ?? 0)))
    } catch (e) { setError(errorMessage(e)) }
  }
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== 'https://www.youtube-nocookie.com' || e.source !== playerFrame.current?.contentWindow || typeof e.data !== 'string') return
      try {
        const d = JSON.parse(e.data)
        if (d.event === 'onStateChange' && typeof d.info === 'number') {
          setIsPlaying(d.info === 1 || d.info === 3)
          if (d.info === 0) playNextRef.current()
        } else if (d.event === 'infoDelivery' && d.info && typeof d.info.playerState === 'number') {
          setIsPlaying(d.info.playerState === 1 || d.info.playerState === 3)
        } else if (d.event === 'onError' && playingPreview) {
          // YouTube error codes include unavailable, deleted, private and non-embeddable videos.
          const failedId = playingPreview.videoId
          const cacheKey = `top2000-youtube-${playingPreview.track.rank}-${normalize(playingPreview.track.title)}-${normalize(playingPreview.track.artist)}`
          try { window.localStorage.removeItem(cacheKey) } catch { /* opslag kan geblokkeerd zijn */ }
          setIsPlaying(false)
          setYoutubeError('Deze YouTube-video is niet beschikbaar. We proberen automatisch een andere versie…')
          const remaining = youtubeChoices.filter(choice => choice.videoId !== failedId)
          if (remaining.length) {
            const next = remaining[0]
            setYoutubeChoices(remaining)
            try { window.localStorage.setItem(cacheKey, JSON.stringify(next)) } catch { /* opslag kan geblokkeerd zijn */ }
            setPlayingPreview(prev => prev?.videoId === failedId ? {...prev, ...next} : prev)
            setYoutubeError('')
          } else {
            setYoutubeChoices([])
            // No known alternatives remain. Search again with broader terms below.
            void (async () => {
              try {
                const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY as string | undefined
                if (!apiKey) throw new Error('YouTube zoeken is niet geconfigureerd.')
                const queries = [`${playingPreview.track.title} ${playingPreview.track.artist}`, `${playingPreview.track.title} ${playingPreview.track.artist} live`, `${playingPreview.track.artist} ${playingPreview.track.title} audio`]
                const found: Array<{videoId:string;title:string;channelTitle:string}> = []
                for (const q of queries) {
                  const endpoint = new URL('https://www.googleapis.com/youtube/v3/search')
                  endpoint.search = new URLSearchParams({part:'snippet',type:'video',q,maxResults:'10',videoEmbeddable:'true',videoSyndicated:'true',key:apiKey}).toString()
                  const response = await fetch(endpoint.toString())
                  const data = await response.json()
                  if (!response.ok) throw new Error(data?.error?.message || 'YouTube zoeken is niet gelukt.')
                  for (const item of data.items ?? []) {
                    const choice = {videoId:item.id?.videoId,title:item.snippet?.title || 'YouTube-video',channelTitle:item.snippet?.channelTitle || 'YouTube'}
                    if (choice.videoId && choice.videoId !== failedId && !found.some(x => x.videoId === choice.videoId)) found.push(choice)
                  }
                  if (found.length >= 5) break
                }
                if (!found.length) throw new Error('Geen andere afspeelbare versie gevonden. Probeer het later opnieuw.')
                setYoutubeChoices(found)
                const next = found[0]
                try { window.localStorage.setItem(cacheKey, JSON.stringify(next)) } catch { /* opslag kan geblokkeerd zijn */ }
                setPlayingPreview(prev => prev?.videoId === failedId ? {...prev, ...next} : prev)
                setYoutubeError('')
              } catch (error) {
                setYoutubeError(error instanceof Error ? error.message : 'Geen alternatieve versie gevonden.')
              }
            })()
          }
        }
      } catch { /* bericht is geen JSON */ }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [playingPreview])
  function togglePlayback() {
    const next = !isPlaying
    setIsPlaying(next)
    playerFrame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: next ? 'playVideo' : 'pauseVideo', args: [] }), 'https://www.youtube-nocookie.com')
  }
  const [previewLoadingRank, setPreviewLoadingRank] = useState<number|null>(null)
  const [youtubeChoices, setYoutubeChoices] = useState<Array<{videoId:string;title:string;channelTitle:string}>>([])
  const [youtubeError, setYoutubeError] = useState('')
  const [accountOpen, setAccountOpen] = useState(false)
  const [resetBusy, setResetBusy] = useState(false)
  const [adminBusy, setAdminBusy] = useState(false)
  const [pwaInstallPrompt, setPwaInstallPrompt] = useState<any>(null)
  const [pwaInstalled, setPwaInstalled] = useState(false)
  const [pwaInstallMessage, setPwaInstallMessage] = useState('')
  const [showPwaHelp, setShowPwaHelp] = useState(false)
  const [sellingRank, setSellingRank] = useState<number | null>(null)
  const [pendingSale, setPendingSale] = useState<Holding | null>(null)
  const [importedTracks, setImportedTracks] = useState<ImportedTrack[]>([])
  const [editingSavedMatches, setEditingSavedMatches] = useState(false)
  const [importName, setImportName] = useState('Top 2000 – 2026')
  const [importFileName, setImportFileName] = useState('')
  const [importBusy, setImportBusy] = useState(false)
  const [importMessage, setImportMessage] = useState('')
  const [importError, setImportError] = useState('')
  const [importProgress, setImportProgress] = useState('')
  const [standings, setStandings] = useState<PlayerStanding[]>([])
  const [liveListeners, setLiveListeners] = useState<Array<{uid:string;displayName:string;photoData?:string|null;trackTitle?:string;artist?:string;rank?:number;page?:string;updatedAt:number}>>([])
  const [selectedPlayer, setSelectedPlayer] = useState<PlayerStanding | null>(null)
  const [playersLoading, setPlayersLoading] = useState(false)
  const [overviewSlide, setOverviewSlide] = useState(0)
  const [collectionQuery, setCollectionQuery] = useState('')
  const [buyingRank, setBuyingRank] = useState<number | null>(null)
  const [marketNotice, setMarketNotice] = useState('')
  const [marketError, setMarketError] = useState('')
  const [photoBusy, setPhotoBusy] = useState(false)
  const [genreIndexEntries, setGenreIndexEntries] = useState<Record<string, TrackGenreEntry>>(() => readJsonCache<Record<string, TrackGenreEntry>>('top2000-genre-index-v1', 24 * 60 * 60 * 1000) ?? {})
  const [genreIndexLoading, setGenreIndexLoading] = useState(false)
  const [genreExportBusy, setGenreExportBusy] = useState(false)
  const [genreExportMessage, setGenreExportMessage] = useState('')
  const [genreExportError, setGenreExportError] = useState('')
  const [genreIndexJob, setGenreIndexJob] = useState<GenreIndexJob | null>(null)
  const [genreWorkerRunning, setGenreWorkerRunning] = useState(false)
  const [genreTargetEditionId, setGenreTargetEditionId] = useState('')
  const [genreAdminQuery, setGenreAdminQuery] = useState('')
  const [genreEditorTracks, setGenreEditorTracks] = useState<Track[]>(tracks)
  const [genreEditorLoading, setGenreEditorLoading] = useState(false)
  const [genreEditTrack, setGenreEditTrack] = useState<{key:string;title:string;artist:string}|null>(null)
  const [genreEditSelectedGenres, setGenreEditSelectedGenres] = useState<string[]>([])
  const [genreChoiceQuery, setGenreChoiceQuery] = useState('')
  const [genreReviewFilter, setGenreReviewFilter] = useState<GenreReviewFilter>('needs-review')
  const [genreAdminPage, setGenreAdminPage] = useState(0)
  const [genreTagMappings, setGenreTagMappings] = useState<Record<string,string>>({})
  const [genreTagMappingSelections, setGenreTagMappingSelections] = useState<Record<string,string>>({})
  const [genreTagMappingBusy, setGenreTagMappingBusy] = useState(false)
  const [genreTagQuery, setGenreTagQuery] = useState('')
  const [genreTagPage, setGenreTagPage] = useState(0)
  const [genreMatchTrack, setGenreMatchTrack] = useState<{key:string;title:string;artist:string}|null>(null)
  const [genreMatchSearchTitle, setGenreMatchSearchTitle] = useState('')
  const [genreMatchSearchArtist, setGenreMatchSearchArtist] = useState('')
  const [genreMatchCandidates, setGenreMatchCandidates] = useState<GenreMatchCandidate[]>([])
  const [genreMatchLoading, setGenreMatchLoading] = useState(false)
  const [genreMatchError, setGenreMatchError] = useState('')
  const [genreAdminMessage, setGenreAdminMessage] = useState('')
  const [genreAdminError, setGenreAdminError] = useState('')
  const [genreAdminBusy, setGenreAdminBusy] = useState(false)
  const genrePauseRef = useRef(false)
  const genreWorkerBusyRef = useRef(false)
  const photoInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const firebaseAuth = auth
    const firestore = db
    if (!firebaseAuth || !firestore) { setLoading(false); return }
    void keepSessionOnDevice()
    let profileUnsubscribe: (() => void) | undefined
    let portfolioUnsubscribe: (() => void) | undefined
    let quizUnsubscribe: (() => void) | undefined
    const unsubscribe = onAuthStateChanged(firebaseAuth, (currentUser) => {
      profileUnsubscribe?.()
      portfolioUnsubscribe?.()
      quizUnsubscribe?.()
      profileUnsubscribe = undefined
      portfolioUnsubscribe = undefined
      quizUnsubscribe = undefined
      setQuizPurchasedSlots(0)
      setQuizOpen(false)
      setQuizCheckinAwarded(0)
      setQuizInitialProfile(null)
      setUser(currentUser)
      setProfile(null)
      setPortfolio(null)
      setNeedsName(false)
      setIsAdmin(false)
      if (currentUser) {
        void getDoc(doc(firestore, 'admins', currentUser.uid)).then(s => setIsAdmin(s.exists() && s.data().enabled === true)).catch(e => setError(errorMessage(e)))
        void ensurePlayerProfile(currentUser).catch((e) => setError(errorMessage(e)))
        setPlayersLoading(true)
        // Groepsgegevens zijn niet realtime nodig. Eénmalig ophalen voorkomt dat iedere
        // portfolio-wijziging naar iedere ingelogde speler wordt doorgestuurd.
        const standingsCacheKey = 'top2000-standings-v2'
        const cachedStandings = readJsonCache<PlayerStanding[]>(standingsCacheKey, 5 * 60_000)
        if (cachedStandings) { setStandings(cachedStandings); setPlayersLoading(false) }
        else {
          setPlayersLoading(true)
          void Promise.all([getDocs(collection(firestore, 'publicProfiles')), getDocs(collection(firestore, 'portfolios'))])
            .then(([profilesSnap, portfoliosSnap]) => {
              const profiles = new Map(profilesSnap.docs.map(d => [d.id, d.data() as PublicPlayer]))
              const rows: PlayerStanding[] = portfoliosSnap.docs.flatMap(d => {
                const publicProfile = profiles.get(d.id)
                return publicProfile && publicProfile.isTestAccount !== true ? [{ uid:d.id, profile:publicProfile, portfolio:d.data() as Portfolio }] : []
              })
              rows.sort((a,b) => {
                const av=a.portfolio.cash+Object.values(a.portfolio.holdings??{}).reduce((n,h)=>n+h.price,0)
                const bv=b.portfolio.cash+Object.values(b.portfolio.holdings??{}).reduce((n,h)=>n+h.price,0)
                return bv-av || Object.keys(b.portfolio.holdings??{}).length-Object.keys(a.portfolio.holdings??{}).length
              })
              setStandings(rows); writeJsonCache(standingsCacheKey, rows); setPlayersLoading(false)
            }).catch(e => { setError(errorMessage(e)); setPlayersLoading(false) })
        }
        profileUnsubscribe = onSnapshot(doc(firestore, 'players', currentUser.uid), (snap) => {
          if (snap.exists()) { setProfile(snap.data() as PlayerProfile); setNeedsName(false); if (!window.localStorage.getItem(`top2000-guide-v21.7.22-${currentUser.uid}`)) { setGuideStep(0); setShowWelcomeGuide(true) } }
          else { setProfile(null); setNeedsName(true) }
          setLoading(false)
        }, (e) => { setError(errorMessage(e)); setLoading(false) })
        quizUnsubscribe = onSnapshot(doc(firestore, 'quizProfiles', currentUser.uid), snap => setQuizPurchasedSlots(snap.exists() ? Math.max(0, Number(snap.data().purchasedSlots || 0)) : 0), () => setQuizPurchasedSlots(0))
        portfolioUnsubscribe = onSnapshot(doc(firestore, 'portfolios', currentUser.uid), (snap) => {
          if (snap.exists()) setPortfolio(snap.data() as Portfolio)
          else void ensurePortfolio(currentUser.uid).catch((e) => setError(errorMessage(e)))
        }, (e) => setError(errorMessage(e)))
        const myTransactionsUnsubscribe = onSnapshot(firestoreQuery(collection(firestore, 'transactions'), where('playerId', '==', currentUser.uid), orderBy('at', 'desc')), (snap) => { setMyTransactions(snap.docs.map(d => ({ id:d.id, type:d.data().type, rank:d.data().rank, title:d.data().title, artist:d.data().artist, amount:d.data().amount, at:d.data().at })).sort((a,b)=>b.at-a.at)) }, (e) => setError(errorMessage(e)))
        const originalPortfolioUnsubscribe = portfolioUnsubscribe
        portfolioUnsubscribe = () => { originalPortfolioUnsubscribe?.(); myTransactionsUnsubscribe() }
      } else {
        setStandings([])
        setPlayersLoading(false)
        setSelectedPlayer(null)
        setLoading(false)
      }
    })
    return () => { unsubscribe(); profileUnsubscribe?.(); portfolioUnsubscribe?.(); quizUnsubscribe?.() }
  }, [])

  useEffect(() => {
    if (!user || !quizEnabled) { setQuizCheckinAwarded(0); setQuizInitialProfile(null); return }
    let cancelled = false
    void user.getIdToken().then(token => fetch('/api/quiz',{method:'POST',headers:{Authorization:`Bearer ${token}`,'x-user-id':user.uid,'Content-Type':'application/json'},body:JSON.stringify({action:'checkin'})})).then(response=>response?.json()).then(data=>{if(!cancelled){setQuizCheckinAwarded(Number(data?.awarded||0));setQuizInitialProfile(data?.profile?{points:Number(data.profile.points||0),returnStreak:Number(data.profile.returnStreak||0),correctStreak:Number(data.profile.correctStreak||0),purchasedSlots:Number(data.profile.purchasedSlots||0)}:null)}}).catch(()=>{})
    return () => { cancelled = true }
  }, [user?.uid, quizEnabled])
  useEffect(() => { if (!quizEnabled || activeTab === 'market') setQuizOpen(false) }, [quizEnabled, activeTab])
  useEffect(() => { presenceStateRef.current = { tab: activeTab, playing: playingPreview ? { track: playingPreview.track } : null, isPlaying } }, [activeTab, playingPreview, isPlaying])
  useEffect(() => {
    const standalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & {standalone?:boolean}).standalone === true
    setPwaInstalled(standalone)
    const onPrompt = (event: Event) => { event.preventDefault(); setPwaInstallPrompt(event) }
    const onInstalled = () => { setPwaInstalled(true); setPwaInstallPrompt(null); setPwaInstallMessage('De app is op dit apparaat geïnstalleerd.') }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => { window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('appinstalled', onInstalled) }
  }, [])
  useEffect(() => {
    if (!db || !user) return
    const standalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & {standalone?:boolean}).standalone === true
    let deviceId = window.localStorage.getItem('top2000-install-device-v1')
    if (!deviceId) {
      deviceId = window.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
      window.localStorage.setItem('top2000-install-device-v1', deviceId)
    }
    const firstSeenKey = `top2000-install-first-seen-${user.uid}-${deviceId}`
    const confirmedKey = `top2000-install-confirmed-${user.uid}-${deviceId}`
    const now = Date.now()
    const firstSeenAt = Number(window.localStorage.getItem(firstSeenKey) || now)
    window.localStorage.setItem(firstSeenKey, String(firstSeenAt))
    const ua = navigator.userAgent || ''
    const platform = /android/i.test(ua) ? 'Android' : /iphone|ipad|ipod/i.test(ua) || ((navigator as Navigator & {standalone?:boolean}).standalone !== undefined) ? 'iOS' : /windows/i.test(ua) ? 'Windows' : /macintosh|mac os/i.test(ua) ? 'macOS' : /linux/i.test(ua) ? 'Linux' : 'Onbekend platform'
    const deviceLabel = /android/i.test(ua) ? (/mobile/i.test(ua) ? 'Android-telefoon' : 'Android-tablet') : /iphone/i.test(ua) ? 'iPhone' : /ipad/i.test(ua) ? 'iPad' : /windows/i.test(ua) ? 'Windows-computer' : /macintosh|mac os/i.test(ua) ? 'Mac' : /linux/i.test(ua) ? 'Linux-apparaat' : 'Onbekend apparaat'
    const browser = /edg\//i.test(ua) ? 'Edge' : /chrome\//i.test(ua) && !/edg\//i.test(ua) ? 'Chrome' : /firefox\//i.test(ua) ? 'Firefox' : /safari\//i.test(ua) && !/chrome\//i.test(ua) ? 'Safari' : 'Overige browser'
    const ref = doc(db, 'appInstallations', `${user.uid}_${deviceId}`)
    const savePresence = (confirmed: boolean) => {
      if (!standalone && !confirmed) return
      const confirmedAt = Number(window.localStorage.getItem(confirmedKey) || 0) || null
      void setDoc(ref, {
        uid: user.uid,
        displayName: (profile?.displayName || user.displayName || 'Speler').slice(0, 40),
        email: user.email || '',
        deviceId,
        deviceLabel,
        platform,
        browser,
        firstSeenAt,
        installConfirmedAt: confirmedAt || (confirmed ? Date.now() : null),
        lastSeenAt: Date.now(),
        standalone: true
      }, { merge: true }).catch(() => undefined)
    }
    const onInstalled = () => {
      window.localStorage.setItem(confirmedKey, String(Date.now()))
      savePresence(true)
    }
    if (standalone) savePresence(false)
    window.addEventListener('appinstalled', onInstalled)
    return () => window.removeEventListener('appinstalled', onInstalled)
  }, [db, user?.uid, profile?.displayName])
  async function installPwaFromMenu() {
    setMenuOpen(false)
    if (pwaInstalled) { setPwaInstallMessage('De app is al op dit apparaat geïnstalleerd.'); setShowPwaHelp(true); return }
    if (pwaInstallPrompt) { await installPwaFromAdmin(); return }
    setShowPwaHelp(true)
  }
  async function installPwaFromAdmin() {
    if (!pwaInstallPrompt) return
    try { await pwaInstallPrompt.prompt(); const choice = await pwaInstallPrompt.userChoice; setPwaInstallMessage(choice?.outcome === 'accepted' ? 'Installatie gestart.' : 'Installatie is niet bevestigd.'); setPwaInstallPrompt(null) }
    catch { setPwaInstallMessage('De installatieprompt kon niet worden geopend. Open de website via een ondersteunde browser en probeer opnieuw.') }
  }
  useEffect(() => { publishPresenceRef.current() }, [activeTab, playingPreview?.track.rank, isPlaying])

  useEffect(() => {
    if (!user || !db || !['players','market'].includes(activeTab)) { setLiveListeners([]); return }
    const unsub = onSnapshot(collection(db, 'playerPresence'), snap => setLiveListeners(snap.docs.map(d => ({uid:d.id,...d.data()} as {uid:string;displayName:string;photoData?:string|null;trackTitle?:string;artist?:string;rank?:number;page?:string;updatedAt:number;isTestAccount?:boolean})).filter(x => x.isTestAccount !== true && Date.now()-x.updatedAt < 300_000)), e => { setLiveListeners([]); if ((e as {code?:string}).code !== 'permission-denied') setNotice('Online-overzicht is tijdelijk niet beschikbaar.') })
    return () => unsub()
  }, [user?.uid, activeTab])

  useEffect(() => {
    if (!user || !db || !profile) return
    const uid = user.uid
    const ref = doc(db, 'playerPresence', uid)
    let stopped = false
    let isTestAccount = false
    let timer = 0
    const publishPresence = async () => {
      if (stopped || isTestAccount || document.visibilityState === 'hidden') return
      const current = presenceStateRef.current
      const listening = current.isPlaying ? current.playing?.track : null
      try {
        await setDoc(ref, { displayName: profile.displayName, photoData: profile.photoData || null, page: current.tab, trackTitle: listening?.title || '', artist: listening?.artist || '', rank: listening?.rank || 0, updatedAt: Date.now() })
      } catch (e) { if ((e as {code?:string}).code !== 'permission-denied') setNotice('Online-status kon tijdelijk niet worden bijgewerkt.') }
    }
    // Keep the test-account flag live: changing it in the admin panel must
    // immediately stop presence writes, not merely delete the current record.
    const profileUnsub = onSnapshot(doc(db, 'publicProfiles', uid), publicSnap => {
      isTestAccount = publicSnap.data()?.isTestAccount === true
      if (isTestAccount) {
        publishPresenceRef.current = () => undefined
        void deleteDoc(ref).catch(() => undefined)
      } else {
        publishPresenceRef.current = () => { void publishPresence() }
        void publishPresence()
        if (!timer) timer = window.setInterval(() => { void publishPresence() }, 240_000)
      }
    }, e => { isTestAccount = true; publishPresenceRef.current = () => undefined; void deleteDoc(ref).catch(() => undefined); if ((e as {code?:string}).code !== 'permission-denied') setNotice('Online-status kon tijdelijk niet worden bijgewerkt.') })
    const onVisibility = () => { if (document.visibilityState === 'visible') void publishPresence() }
    document.addEventListener('visibilitychange', onVisibility)
    return () => { stopped = true; profileUnsub(); publishPresenceRef.current = () => undefined; if (timer) window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisibility); void deleteDoc(ref).catch(() => undefined) }
  }, [user?.uid, profile?.displayName, profile?.photoData])

  useEffect(() => { try { window.localStorage.setItem('top2000-playlist-v1', JSON.stringify(playlist)) } catch { /* lokale opslag kan vol zijn */ } }, [playlist])

  useEffect(() => {
    const timer = window.setInterval(() => setClockNow(Date.now()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!user || !db) return
    const settingsUnsub = onSnapshot(doc(db, 'settings', 'game'), snap => {
      const data = snap.exists() ? snap.data() : {}
      const override: SeasonPricingOverride = data.seasonPricingOverride === 'active' || data.seasonPricingOverride === 'final-month' || data.seasonPricingOverride === 'off-season' ? data.seasonPricingOverride : 'auto'
      const percentages: PurchasePercentages = {
        active: normalizePurchasePercent(data.purchasePercentActive),
        finalMonth: normalizePurchasePercent(data.purchasePercentFinalMonth),
        offSeason: normalizePurchasePercent(data.purchasePercentOffSeason, 150),
      }
      setSeasonPricingOverride(override)
      setStartupPhaseEnabled(data.startupPhaseEnabled !== false)
      setPurchasePercentages(percentages)
      setPurchasePercentDraft({ active: String(percentages.active), finalMonth: String(percentages.finalMonth), offSeason: String(percentages.offSeason) })
      const decemberCutoff = Number.isInteger(data.offSeasonThroughDecemberDay) ? Math.max(14, Math.min(31, Number(data.offSeasonThroughDecemberDay))) : 14
      setOffSeasonThroughDecemberDay(decemberCutoff)
      setOffSeasonThroughDecemberDayDraft(String(decemberCutoff))
      setGameEnabled(data.gameEnabled !== false)
      setQuizEnabled(data.quizEnabled === true)
      setActiveEdition(data.activeEdition || 'Top 2000 – 2025')
      setActiveEditionId(data.activeEditionId || '')
    })
    if (!isAdmin) { setAdminPlayers([]); return () => settingsUnsub() }
    const playersUnsub = onSnapshot(collection(db, 'players'), snap => setAdminPlayers(snap.docs.map(d => ({ uid:d.id, displayName:d.data().displayName || 'Onbekend', email:d.data().email || '', isBlocked:d.data().isBlocked === true, isTestAccount:d.data().isTestAccount === true }))))
    const editionsUnsub = onSnapshot(collection(db, 'editions'), snap => setEditionHistory(snap.docs.map(d => ({ id:d.id, name:String(d.data().name || d.id), status:String(d.data().status || 'onbekend'), importedAt:Number(d.data().importedAt || 0), sourceFile:String(d.data().sourceFile || ''), trackCount:Number(d.data().trackCount || 0) })).sort((a,b)=>b.importedAt-a.importedAt)))
    return () => { settingsUnsub(); playersUnsub(); editionsUnsub() }
  }, [user, isAdmin])


  useEffect(() => {
    if (!db || !user) { setWildcardSubmissionsOpen(false); return }
    const settingsRef = doc(db, 'settings', 'wildcard')
    const fallbackTargetYear = Number(editionYearFromLabel(activeEdition, '2025')) + 1
    return onSnapshot(settingsRef, snapshot => {
      const settings = snapshot.exists() ? snapshot.data() : null
      const configuredYear = Number(settings?.targetYear)
      if (Number.isInteger(configuredYear) && configuredYear >= 2020 && configuredYear <= 2100) {
        // The wildcard settings document is the shared source of truth. This lets
        // a newly imported (but not yet activated) edition prepare next year's round.
        setWildcardTargetYear(configuredYear)
        setWildcardSubmissionsOpen(settings?.open === true)
        setWildcardReferenceEditionId(String(settings?.sourceEditionId || ''))
        setWildcardReferenceEditionName(String(settings?.sourceEditionName || ''))
        return
      }

      setWildcardTargetYear(fallbackTargetYear)
      setWildcardSubmissionsOpen(false)
      setWildcardReferenceEditionId('')
      setWildcardReferenceEditionName('')
      if (isAdmin) {
        void setDoc(settingsRef, {
          targetYear: String(fallbackTargetYear), open: true,
          updatedAt: Date.now(), updatedBy: user.uid,
        }).catch(() => setNotice('De wildcardinstelling kon niet automatisch worden klaargezet.'))
      }
    }, snapshotError => {
      setWildcardSubmissionsOpen(false)
      if ((snapshotError as {code?:string}).code !== 'permission-denied') setNotice('Wildcardinstellingen konden niet worden geladen.')
    })
  }, [db, user?.uid, isAdmin, activeEdition])

  useEffect(() => {
    if (!db || !wildcardReferenceEditionId) {
      setWildcardReferenceTracks([])
      setWildcardReferenceLoadedId('')
      return
    }
    let active = true
    void (async () => {
      try {
        const chunks = await getDocs(collection(db, 'editions', wildcardReferenceEditionId, 'trackChunks'))
        let rows: Array<Record<string, unknown>> = []
        if (!chunks.empty) {
          chunks.docs.sort((a, b) => Number(a.id) - Number(b.id)).forEach(chunk => {
            const items = chunk.data().items
            if (Array.isArray(items)) rows.push(...items as Array<Record<string, unknown>>)
          })
        } else {
          const legacy = await getDocs(collection(db, 'editions', wildcardReferenceEditionId, 'tracks'))
          rows = legacy.docs.map(track => track.data())
        }
        if (!active || rows.length !== 2000) return
        const referenceTracks: Track[] = rows.map(row => {
          const rank = Number(row.rank)
          return {
            rank, title: String(row.title || ''), artist: String(row.artist || ''),
            year: row.year == null ? null : Number(row.year), price: 2001 - rank,
            previousRank: row.previousRank == null ? null : Number(row.previousRank),
            previousPrice: row.previousPrice == null ? null : Number(row.previousPrice),
            rankHistory: row.rankHistory && typeof row.rankHistory === 'object' ? row.rankHistory as Record<string, number | null> : {},
          }
        }).filter(track => Number.isInteger(track.rank) && track.rank >= 1 && track.rank <= 2000 && track.title && track.artist)
        if (referenceTracks.length === 2000) {
          setWildcardReferenceTracks(referenceTracks)
          setWildcardReferenceLoadedId(wildcardReferenceEditionId)
        }
      } catch {
        if (active) {
          setWildcardReferenceTracks([])
          setWildcardReferenceLoadedId('')
        }
      }
    })()
    return () => { active = false }
  }, [db, wildcardReferenceEditionId])

  useEffect(() => {
    if (!db || !user) {
      setGenreIndexEntries({})
      setGenreIndexJob(null)
      return
    }
    setGenreIndexLoading(true)
    const indexUnsubscribe = onSnapshot(collection(db, 'genreIndexBuckets'), snapshot => {
      const entries: Record<string, TrackGenreEntry> = {}
      snapshot.docs.forEach(bucketDoc => {
        const items = bucketDoc.data().items
        if (items && typeof items === 'object') {
          Object.entries(items as Record<string, TrackGenreEntry>).forEach(([key, value]) => {
            if (value && typeof value === 'object' && typeof value.title === 'string') entries[key] = value
          })
        }
      })
      setGenreIndexEntries(entries)
      writeJsonCache('top2000-genre-index-v1', entries)
      setGenreIndexLoading(false)
    }, e => {
      setGenreIndexLoading(false)
      if ((e as {code?:string}).code !== 'permission-denied') setGenreAdminError(errorMessage(e))
    })
    const jobUnsubscribe = isAdmin
      ? onSnapshot(doc(db, 'genreIndexJobs', 'current'), snapshot => setGenreIndexJob(snapshot.exists() ? snapshot.data() as GenreIndexJob : null), e => setGenreAdminError(errorMessage(e)))
      : undefined
    const mappingsUnsubscribe = onSnapshot(doc(db, 'settings', 'genreTagMappings'), snapshot => {
      const mappings = snapshot.exists() && snapshot.data().mappings && typeof snapshot.data().mappings === 'object'
        ? snapshot.data().mappings as Record<string,string>
        : {}
      setGenreTagMappings(mappings)
    }, e => { if ((e as {code?:string}).code !== 'permission-denied') setGenreAdminError(errorMessage(e)) })
    return () => { indexUnsubscribe(); jobUnsubscribe?.(); mappingsUnsubscribe() }
  }, [user?.uid, isAdmin])


  useEffect(() => {
    if (!db || !user || !activeEditionId) { setMarketTracks(tracks); return }
    let cancelled = false
    const cacheKey = `top2000-edition-${activeEditionId}-v2`
    const cached = readJsonCache<Track[]>(cacheKey, 7 * 24 * 60 * 60 * 1000)
    if (cached?.length === 2000) { setMarketTracks(cached); return }
    void (async () => {
      try {
        const chunksSnap = await getDocs(collection(db, 'editions', activeEditionId, 'trackChunks'))
        let raw: Array<Record<string, unknown>> = []
        if (!chunksSnap.empty) {
          chunksSnap.docs.sort((a,b)=>Number(a.id)-Number(b.id)).forEach(d => { const chunk=d.data().items; if (Array.isArray(chunk)) raw.push(...chunk as Array<Record<string,unknown>>) })
        } else {
          // Eenmalige compatibiliteitsroute voor oudere edities die nog 2.000 losse docs gebruiken.
          const legacySnap = await getDocs(collection(db, 'editions', activeEditionId, 'tracks'))
          raw = legacySnap.docs.map(d=>d.data())
        }
        const next = raw.map(x => ({ rank:Number(x.rank), title:String(x.title||''), artist:String(x.artist||''), year:x.year == null ? null : Number(x.year), price:2001-Number(x.rank), previousRank:Number.isInteger(x.previousRank)?Number(x.previousRank):null, previousPrice:Number.isInteger(x.previousPrice)?Number(x.previousPrice):null, rankHistory:(x.rankHistory as Record<string,number|null>) ?? tracks.find(t=>t.rank===Number(x.rank))?.rankHistory ?? {} } as Track)).sort((a,b)=>a.rank-b.rank)
        if (!cancelled && next.length === 2000) { setMarketTracks(next); writeJsonCache(cacheKey,next) }
        else if (!cancelled) setError(`De actieve editie bevat ${next.length} nummers; verwacht 2.000.`)
      } catch (e) { if (!cancelled) setError(errorMessage(e)) }
    })()
    return () => { cancelled = true }
  }, [user, activeEditionId])

  useEffect(() => {
    if (!isEmailLink()) return
    const stored = window.localStorage.getItem('top2000-email-for-signin')
    if (stored) {
      setBusy(true)
      completeLogin(stored).then(() => setNotice('Je bent ingelogd.')).catch((e) => setError(errorMessage(e))).finally(() => setBusy(false))
    } else {
      setNotice('Vul het e-mailadres in waarop je de inloglink hebt ontvangen om je aanmelding af te ronden.')
    }
  }, [])

  useEffect(() => {
    if (!db || !user) { setPortfolioHistory([]); return }
    return onSnapshot(collection(db, 'portfolioHistory', user.uid, 'editions'), snap => {
      const points = snap.docs.map(d => ({ id:d.id, name:String(d.data().editionName || d.id), value:Number(d.data().totalAfter ?? d.data().totalBefore ?? 0), at:Number(d.data().archivedAt ?? 0), cash:Number(d.data().cash||0), holdings:Object.values((d.data().holdings||{}) as Record<string,Holding>), transactionCount:Number(d.data().transactionCount||0), archiveVersion:Number(d.data().archiveVersion||1) })).filter(p => Number.isFinite(p.value)).sort((a,b)=>a.at-b.at)
      setPortfolioHistory(points)
    }, e => setError(errorMessage(e)))
  }, [user])

  useEffect(() => {
    if (!db || !isAdmin) { setRolloverRecovery(null); return }
    let cancelled = false
    void getDocs(collection(db,'rolloverOperations')).then(snapshot => {
      if (cancelled) return
      const pending = snapshot.docs.map(d=>({id:d.id,...d.data()} as any))
        .filter(item=>['preparing','backed-up','processing','rolling-back','failed','rollback-failed','completed'].includes(String(item.status)))
        .sort((a,b)=>Number(b.updatedAt||b.createdAt||0)-Number(a.updatedAt||a.createdAt||0))[0]
      setRolloverRecovery(pending ? {id:pending.id,status:String(pending.status),fromEdition:String(pending.fromEdition||''),toEdition:String(pending.toEdition||''),processed:Number(pending.processed||0),portfolioCount:Number(pending.portfolioCount||0),createdAt:Number(pending.createdAt||0)} : null)
    }).catch(()=>{ if (!cancelled) setRolloverRecovery(null) })
    return ()=>{cancelled=true}
  }, [db,isAdmin,activeEditionId,savedEditionId])
  useEffect(() => { if (selectedArchiveEdition && !portfolioHistory.some(item=>item.id===selectedArchiveEdition)) setSelectedArchiveEdition('') }, [portfolioHistory, selectedArchiveEdition])

  // Keep the signed-in player's own leaderboard row current from the existing
  // portfolio listener, instead of downloading every player's portfolio after each trade.
  useEffect(() => {
    if (!user || !profile || !portfolio) return
    setStandings(current => {
      const index = current.findIndex(row => row.uid === user.uid)
      if (index < 0) return current
      const next = current.map(row => row.uid === user.uid
        ? { ...row, profile: { ...row.profile, displayName: profile.displayName, photoData: profile.photoData || null }, portfolio }
        : row)
      next.sort((a,b) => {
        const av=a.portfolio.cash+Object.values(a.portfolio.holdings??{}).reduce((n,h)=>n+h.price,0)
        const bv=b.portfolio.cash+Object.values(b.portfolio.holdings??{}).reduce((n,h)=>n+h.price,0)
        return bv-av || Object.keys(b.portfolio.holdings??{}).length-Object.keys(a.portfolio.holdings??{}).length
      })
      writeJsonCache('top2000-standings-v2', next)
      return next
    })
  }, [user?.uid, profile?.displayName, profile?.photoData, portfolio])

  async function refreshStandings(force = false) {
    if (!db) return
    const cached = !force ? readJsonCache<PlayerStanding[]>('top2000-standings-v2', 5 * 60_000) : null
    if (cached) { setStandings(cached); setPlayersLoading(false); return }
    setPlayersLoading(true)
    try {
      const [profilesSnap, portfoliosSnap] = await Promise.all([getDocs(collection(db, 'publicProfiles')), getDocs(collection(db, 'portfolios'))])
      const profiles = new Map(profilesSnap.docs.map(d => [d.id, d.data() as PublicPlayer]))
      const rows: PlayerStanding[] = portfoliosSnap.docs.flatMap(d => {
        const publicProfile = profiles.get(d.id)
        return publicProfile && publicProfile.isTestAccount !== true ? [{ uid:d.id, profile:publicProfile, portfolio:d.data() as Portfolio }] : []
      })
      rows.sort((a,b) => {
        const av=a.portfolio.cash+Object.values(a.portfolio.holdings??{}).reduce((n,h)=>n+h.price,0)
        const bv=b.portfolio.cash+Object.values(b.portfolio.holdings??{}).reduce((n,h)=>n+h.price,0)
        return bv-av || Object.keys(b.portfolio.holdings??{}).length-Object.keys(a.portfolio.holdings??{}).length
      })
      setStandings(rows); writeJsonCache('top2000-standings-v2', rows)
    } catch (e) { setError(errorMessage(e)) }
    finally { setPlayersLoading(false) }
  }


  function genreForDisplay(track: {title:string;artist:string}) {
    const key = trackGenreKey(track)
    const entry = genreIndexEntries[key]
    const genres = genreListForTrack(track)
    const source = entry?.manualGenres?.length ? 'Handmatig' : entry?.status === 'error' ? 'Fout bij ophalen' : entry?.matchRejected ? 'MusicBrainz-match handmatig afgekeurd' : entry?.source === 'musicbrainz' ? 'MusicBrainz' : entry?.source === 'theaudiodb' ? 'TheAudioDB (automatisch)' : entry?.source === 'wikipedia' ? 'Wikipedia (fallback)' : entry?.source === 'curated' ? 'Bestaande indeling' : entry?.status === 'no-match' ? 'Geen automatische match' : entry ? 'Geen genre gevonden' : 'Nog niet geïndexeerd'
    return { key, genres, source, entry }
  }

  async function loadGenreTracksFromEdition(editionId: string): Promise<Track[]> {
    if (!db || !editionId || editionId === activeEditionId) return marketTracks
    const chunksSnap = await getDocs(collection(db, 'editions', editionId, 'trackChunks'))
    let rows: Array<Record<string, unknown>> = []
    if (!chunksSnap.empty) {
      chunksSnap.docs.sort((a,b)=>Number(a.id)-Number(b.id)).forEach(d => {
        const items = d.data().items
        if (Array.isArray(items)) rows.push(...items as Array<Record<string,unknown>>)
      })
    } else {
      const legacy = await getDocs(collection(db, 'editions', editionId, 'tracks'))
      rows = legacy.docs.map(d=>d.data())
    }
    return rows.map(row => ({
      rank:Number(row.rank), title:String(row.title || ''), artist:String(row.artist || ''),
      year:row.year == null ? null : Number(row.year), price:2001-Number(row.rank),
      previousRank:Number.isInteger(row.previousRank) ? Number(row.previousRank) : null,
      previousPrice:Number.isInteger(row.previousPrice) ? Number(row.previousPrice) : null,
      rankHistory:(row.rankHistory as Record<string,number|null>) ?? {}
    } as Track)).filter(t=>t.title && t.artist).sort((a,b)=>a.rank-b.rank)
  }

  const selectedGenreEditionId = genreTargetEditionId === '__active__' || !genreTargetEditionId ? activeEditionId : genreTargetEditionId
  const hasResumableGenreJob = Boolean(genreIndexJob && genreIndexJob.editionId === selectedGenreEditionId && ['ready','paused','running'].includes(genreIndexJob.status) && genreIndexJob.cursor < genreIndexJob.total)
  const hasAnyResumableGenreJob = Boolean(genreIndexJob && ['ready','paused','running'].includes(genreIndexJob.status) && genreIndexJob.cursor < genreIndexJob.total)
  useEffect(() => {
    let cancelled = false
    setGenreEditorLoading(true)
    void loadGenreTracksFromEdition(selectedGenreEditionId)
      .then(rows => { if (!cancelled) setGenreEditorTracks(rows) })
      .catch(e => { if (!cancelled) setGenreAdminError(errorMessage(e)) })
      .finally(() => { if (!cancelled) setGenreEditorLoading(false) })
    return () => { cancelled = true }
  }, [selectedGenreEditionId, activeEditionId, marketTracks])

  async function prepareGenreIndexing(retryOnly = false, editionIdOverride?: string, sourceTracksOverride?: Track[]) {
    if (!db || !isAdmin || genreAdminBusy || genreWorkerRunning) return
    if (hasAnyResumableGenreJob) { setGenreAdminError('Er staat nog een onvoltooide indexering klaar. Hervat die eerst voordat je een nieuwe wachtrij start.'); return }
    setGenreAdminBusy(true); setGenreAdminError(''); setGenreAdminMessage('')
    try {
      const editionId = editionIdOverride || selectedGenreEditionId
      const sourceTracks = sourceTracksOverride || await loadGenreTracksFromEdition(editionId)
      if (!sourceTracks.length) throw new Error('De geselecteerde editie bevat geen nummers.')
      const unique = new Map<string, GenreQueueTrack>()
      sourceTracks.forEach(track => {
        const key = trackGenreKey(track)
        if (!unique.has(key)) unique.set(key, { key, identity:trackGenreIdentity(track), title:track.title, artist:track.artist })
      })
      const queue = [...unique.values()].filter(item => {
        const entry = genreIndexEntries[item.key]
        if (retryOnly) return !entry?.manualGenres?.length && !entry?.matchRejected && (entry?.status === 'error' || entry?.status === 'no-match')
        if (!entry) return true
        if (entry.manualGenres?.length) return false
        const hasUsefulGenres = Boolean(entry.genres?.length && entry.genres.some(g=>normalizeGenreText(g)!=='onbekend'))
        if (entry.matchRejected) return !hasUsefulGenres
        return !hasUsefulGenres || (entry.status !== 'indexed' && entry.status !== 'no-match')
      })
      if (!queue.length) {
        setGenreAdminMessage(retryOnly ? 'Er zijn geen fouten of nummers zonder match om opnieuw te proberen.' : 'Deze lijst is al volledig geïndexeerd. Bestaande genregegevens zijn hergebruikt.')
        return
      }
      const job: GenreIndexJob = { status:'ready', mode:retryOnly?'retry':'full', queue, total:queue.length, cursor:0, processed:0, errors:0, editionId, updatedAt:Date.now() }
      const jobRef = doc(db, 'genreIndexJobs', 'current')
      await runTransaction(db, async transaction => {
        const existingJob = await transaction.get(jobRef)
        const lockedUntil = Number(existingJob.exists() ? existingJob.data().lockedUntil || 0 : 0)
        if (lockedUntil > Date.now()) throw new Error('Er draait al een genre-indexering in een ander venster. Wacht tot die klaar is of hervat later.')
        transaction.set(jobRef, { ...job, createdBy:user?.uid, createdAt:Date.now(), lockedUntil:0, lockedToken:'' })
      })
      setGenreAdminMessage(`${queue.length.toLocaleString('nl-NL')} ${retryOnly ? 'fouten en nummers zonder match' : 'nieuwe of nog niet geïndexeerde nummers'} klaar. De indexering start nu.`)
      void runGenreIndexQueue()
    } catch (e) { setGenreAdminError(errorMessage(e)) }
    finally { setGenreAdminBusy(false) }
  }

  async function prepareGenreFallback() {
    if (!db || !isAdmin || genreAdminBusy || genreWorkerRunning) return
    if (hasAnyResumableGenreJob) { setGenreAdminError('Er staat nog een onvoltooide indexering klaar. Hervat die eerst of pauzeer deze voordat je de fallback start.'); return }
    setGenreAdminBusy(true); setGenreAdminError(''); setGenreAdminMessage('')
    try {
      const editionId = selectedGenreEditionId
      const sourceTracks = await loadGenreTracksFromEdition(editionId)
      if (!sourceTracks.length) throw new Error('De geselecteerde editie bevat geen nummers.')
      const unique = new Map<string, GenreQueueTrack>()
      sourceTracks.forEach(track => {
        const key = trackGenreKey(track)
        if (!unique.has(key)) unique.set(key, { key, identity:trackGenreIdentity(track), title:track.title, artist:track.artist })
      })
      const queue = [...unique.values()].filter(item => {
        const entry = genreIndexEntries[item.key]
        if (entry?.manualGenres?.length) return false
        const hasUsefulGenres = Boolean(entry?.genres?.length && entry.genres.some(g=>normalizeGenreText(g)!=='onbekend'))
        return !hasUsefulGenres || Boolean(entry?.theAudioDbError || entry?.wikipediaError)
      })
      if (!queue.length) { setGenreAdminMessage('Alle nummers in deze editie hebben al een bruikbare genre-indeling.'); return }
      const job: GenreIndexJob = { status:'ready', mode:'fallback-only', queue, total:queue.length, cursor:0, processed:0, errors:0, editionId, updatedAt:Date.now() }
      const jobRef = doc(db, 'genreIndexJobs', 'current')
      await runTransaction(db, async transaction => {
        const existingJob = await transaction.get(jobRef)
        const lockedUntil = Number(existingJob.exists() ? existingJob.data().lockedUntil || 0 : 0)
        if (lockedUntil > Date.now()) throw new Error('Er draait al een genre-indexering in een ander venster. Wacht tot die klaar is.')
        transaction.set(jobRef, { ...job, createdBy:user?.uid, createdAt:Date.now(), lockedUntil:0, lockedToken:'' })
      })
      setGenreAdminMessage(`${queue.length.toLocaleString('nl-NL')} nummers zonder bruikbaar genre klaar. De automatische fallback probeert TheAudioDB en daarna Wikipedia.`)
      void runGenreIndexQueue()
    } catch (e) { setGenreAdminError(errorMessage(e)) }
    finally { setGenreAdminBusy(false) }
  }

  async function prepareGenreWikipedia() {
    if (!db || !isAdmin || genreAdminBusy || genreWorkerRunning) return
    if (hasAnyResumableGenreJob) { setGenreAdminError('Er staat nog een onvoltooide indexering klaar. Hervat of pauzeer die eerst.'); return }
    setGenreAdminBusy(true); setGenreAdminError(''); setGenreAdminMessage('')
    try {
      const editionId = selectedGenreEditionId
      const sourceTracks = await loadGenreTracksFromEdition(editionId)
      if (!sourceTracks.length) throw new Error('De geselecteerde editie bevat geen nummers.')
      const unique = new Map<string, GenreQueueTrack>()
      sourceTracks.forEach(track => {
        const key = trackGenreKey(track)
        if (!unique.has(key)) unique.set(key, { key, identity:trackGenreIdentity(track), title:track.title, artist:track.artist })
      })
      const queue = [...unique.values()].filter(item => {
        const entry = genreIndexEntries[item.key]
        if (entry?.manualGenres?.length) return false
        const useful = Boolean(entry?.genres?.length && entry.genres.some(g=>normalizeGenreText(g)!=='onbekend'))
        return !useful || entry?.status === 'error' || entry?.status === 'no-match'
      })
      if (!queue.length) { setGenreAdminMessage('Alle nummers in deze editie hebben al een bruikbaar genre. Handmatige correcties zijn overgeslagen.'); return }
      const job: GenreIndexJob = { status:'ready', mode:'wikipedia-only', queue, total:queue.length, cursor:0, processed:0, errors:0, editionId, updatedAt:Date.now() }
      const jobRef = doc(db, 'genreIndexJobs', 'current')
      await runTransaction(db, async transaction => {
        const existingJob = await transaction.get(jobRef)
        const lockedUntil = Number(existingJob.exists() ? existingJob.data().lockedUntil || 0 : 0)
        if (lockedUntil > Date.now()) throw new Error('Er draait al een genre-indexering in een ander venster.')
        transaction.set(jobRef, { ...job, createdBy:user?.uid, createdAt:Date.now(), lockedUntil:0, lockedToken:'' })
      })
      setGenreAdminMessage(`${queue.length.toLocaleString('nl-NL')} nummers zonder bruikbaar genre klaar. Alleen Wikipedia wordt geraadpleegd; bestaande handmatige correcties blijven onaangeraakt.`)
      void runGenreIndexQueue()
    } catch (e) { setGenreAdminError(errorMessage(e)) }
    finally { setGenreAdminBusy(false) }
  }

  async function runGenreIndexQueue() {
    if (!db || !isAdmin || genreWorkerBusyRef.current) return
    // Capture the non-null Firestore instance so nested async callbacks retain its type.
    const firestore = db
    genreWorkerBusyRef.current = true
    genrePauseRef.current = false
    setGenreWorkerRunning(true)
    const jobRef = doc(firestore, 'genreIndexJobs', 'current')
    const lockToken = `${user?.uid || 'admin'}-${Date.now()}-${Math.random().toString(36).slice(2,8)}`
    let acquired = false
    let lastRequestAt = 0
    const renewGenreIndexLock = async () => {
      await runTransaction(firestore, async transaction => {
        const snap = await transaction.get(jobRef)
        if (!snap.exists() || snap.data().lockedToken !== lockToken) throw new Error('De indexering is in een ander venster hervat. Deze sessie is gestopt om dubbele aanvragen te voorkomen.')
        transaction.update(jobRef, { lockedUntil:Date.now()+120_000, updatedAt:Date.now() })
      })
    }
    try {
      await runTransaction(firestore, async transaction => {
        const snap = await transaction.get(jobRef)
        if (!snap.exists()) throw new Error('Er staat geen genre-indexering klaar.')
        const data = snap.data()
        const lockedUntil = Number(data.lockedUntil || 0)
        if (lockedUntil > Date.now()) throw new Error('Er draait al een indexering in een ander venster. Wacht tot die klaar is of hervat later.')
        transaction.update(jobRef, { status:'running', lockedUntil:Date.now()+120_000, lockedToken:lockToken, updatedAt:Date.now() })
      })
      acquired = true
      const initial = await getDoc(jobRef)
      if (!initial.exists()) throw new Error('De genre-indexering is verdwenen.')
      const jobData = initial.data()
      const queue = Array.isArray(jobData.queue) ? jobData.queue as GenreQueueTrack[] : []
      let cursor = Math.max(0, Number(jobData.cursor || 0))
      let errors = Math.max(0, Number(jobData.errors || 0))
      if (!queue.length) throw new Error('De wachtrij is leeg.')
      let pending: TrackGenreEntry[] = []

      const persist = async (status:'running'|'paused'|'completed'|'completed-with-errors') => {
        if (!pending.length && status === 'running') return
        const byBucket = new Map<string, Record<string, TrackGenreEntry>>()
        pending.forEach(entry => {
          const bucket = genreBucketId(entry.key)
          const values = byBucket.get(bucket) || {}
          values[entry.key] = entry
          byBucket.set(bucket, values)
        })
        await runTransaction(firestore, async transaction => {
          const currentJob = await transaction.get(jobRef)
          if (!currentJob.exists() || currentJob.data().lockedToken !== lockToken) throw new Error('De indexering is in een ander venster hervat. Deze sessie is gestopt om dubbele aanvragen te voorkomen.')
          const bucketSnapshots = new Map<string, { ref: any; items: Record<string, TrackGenreEntry> }>()
          for (const bucket of byBucket.keys()) {
            const bucketRef = doc(firestore, 'genreIndexBuckets', bucket)
            const bucketSnap = await transaction.get(bucketRef)
            const currentItems = bucketSnap.exists() && bucketSnap.data().items && typeof bucketSnap.data().items === 'object'
              ? bucketSnap.data().items as Record<string, TrackGenreEntry>
              : {}
            bucketSnapshots.set(bucket, { ref:bucketRef, items:currentItems })
          }
          for (const [bucket, incomingItems] of byBucket) {
            const stored = bucketSnapshots.get(bucket)!
            const mergedItems = { ...stored.items }
            Object.entries(incomingItems).forEach(([key, entry]) => {
              if (mergedItems[key]?.manualGenres?.length) return
              mergedItems[key] = entry
            })
            transaction.set(stored.ref, { items:mergedItems, updatedAt:Date.now() }, { merge:true })
          }
          transaction.set(jobRef, { status, cursor, processed:cursor, errors, lastTrack:pending[pending.length-1]?.title || String(jobData.lastTrack || ''), updatedAt:Date.now(), lockedUntil:status==='running'?Date.now()+120_000:0, lockedToken:status==='running'?lockToken:'' }, { merge:true })
        })
        pending = []
      }

      while (cursor < queue.length) {
        if (genrePauseRef.current) break
        const item = queue[cursor]
        const existing = genreIndexEntries[item.key]
        if (existing?.manualGenres?.length || (existing?.matchRejected && jobData.mode === 'retry')) {
          cursor++
          continue
        }
        const fallback = genresForTrack(item).map(g=>g.trim()).filter(g=>g && g.toLocaleLowerCase('nl-NL') !== 'onbekend')
        const existingEntry = existing
        let payload: any = null
        let searchResult: any = null
        let musicBrainzError = ''
        let theAudioDbError = ''
        let audioDbResult: any = null
        let wikipediaResult: any = null
        let wikipediaError = ''
        const requestStep = async (url: string, provider: 'MusicBrainz'|'TheAudioDB'|'Wikipedia'): Promise<any> => {
          let lastError = `Onbekende ${provider}-fout`
          for (let attempt=0; attempt<3; attempt++) {
            const minimumInterval = provider === 'TheAudioDB' ? 2100 : provider === 'MusicBrainz' ? 1150 : 1000
            const waitMs = Math.max(0, minimumInterval - (Date.now() - lastRequestAt))
            if (waitMs) await new Promise(resolve=>window.setTimeout(resolve, waitMs))
            await renewGenreIndexLock()
            lastRequestAt = Date.now()
            try {
              const idToken = await user?.getIdToken()
              if (!idToken || !user?.uid) throw new Error('Je beheerderssessie is verlopen. Log opnieuw in en hervat de indexering.')
              const response = await fetch(url, { headers:{ Accept:'application/json', Authorization:`Bearer ${idToken}`, 'x-user-id':user.uid } })
              const body = await response.json().catch(()=>({}))
              if (response.status === 429 || response.status === 503) {
                lastError = String(body.error || `${provider} vraagt tijdelijk om rust.`)
                if (attempt < 2) await new Promise(resolve=>window.setTimeout(resolve, 6000 * (attempt+1)))
                continue
              }
              if (!response.ok) throw new Error(String(body.error || `${provider}-API-fout ${response.status}`))
              return body
            } catch (e) {
              lastError = errorMessage(e)
              if (attempt < 2) await new Promise(resolve=>window.setTimeout(resolve, 1500 * (attempt+1)))
            }
          }
          throw new Error(lastError)
        }
        const existingHasUsefulGenres = Boolean(existingEntry?.genres?.length && existingEntry.genres.some(g=>normalizeGenreText(g)!=='onbekend'))
        const wikipediaOnly = jobData.mode === 'wikipedia-only'
        const fallbackOnly = jobData.mode === 'fallback-only' || (jobData.mode !== 'retry' && Boolean(existingEntry) && !existingHasUsefulGenres)
        if (!wikipediaOnly && !fallbackOnly) {
          try {
            searchResult = await requestStep(`/api/musicbrainz?step=search&title=${encodeURIComponent(item.title)}&artist=${encodeURIComponent(item.artist)}`, 'MusicBrainz')
            if (searchResult?.matched) {
              if (!searchResult.recordingId) throw new Error('MusicBrainz vond een opname maar gaf geen recording-ID terug.')
              const lookupResult = await requestStep(`/api/musicbrainz?step=lookup&recordingId=${encodeURIComponent(String(searchResult.recordingId))}`, 'MusicBrainz')
              payload = { ...searchResult, ...lookupResult, matched:true }
            } else payload = searchResult
          } catch (e) {
            musicBrainzError = errorMessage(e)
            payload = searchResult
          }
        }
        const rawTags = Array.isArray(payload?.rawTags) ? payload.rawTags.map((tag:any)=>({name:String(tag.name || ''),count:Number(tag.count || 1)})) : (existingEntry?.rawTags || [])
        const musicBrainzGenres = normalizeMusicBrainzTags(rawTags, genreTagMappings)
        const shouldUseTheAudioDb = !wikipediaOnly && (fallbackOnly || !musicBrainzGenres.length)
        if (shouldUseTheAudioDb) {
          try {
            const recordingId = existingEntry?.musicbrainzId || payload?.recordingId || ''
            audioDbResult = await requestStep(`/api/theaudiodb-genres?title=${encodeURIComponent(item.title)}&artist=${encodeURIComponent(item.artist)}&recordingId=${encodeURIComponent(String(recordingId))}`, 'TheAudioDB')
          } catch (e) { theAudioDbError = errorMessage(e) }
        }
        const theAudioDbTags = Array.isArray(audioDbResult?.rawTags) ? audioDbResult.rawTags.map((tag:any)=>({name:String(tag.name || ''),count:Number(tag.count || 1)})) : (existingEntry?.theAudioDbTags || [])
        const audioDbGenres = normalizeMusicBrainzTags(theAudioDbTags, genreTagMappings)
        const shouldUseWikipedia = wikipediaOnly || (!musicBrainzGenres.length && !audioDbGenres.length && !existingEntry?.wikipediaTags?.length)
        if (shouldUseWikipedia) {
          try { wikipediaResult = await requestStep(`/api/wikipedia-genres?title=${encodeURIComponent(item.title)}&artist=${encodeURIComponent(item.artist)}`, 'Wikipedia') }
          catch (e) { wikipediaError = errorMessage(e) }
        }
        const wikipediaTags = Array.isArray(wikipediaResult?.rawTags) ? wikipediaResult.rawTags.map((tag:any)=>({name:String(tag.name || ''),count:Number(tag.count || 1)})) : (existingEntry?.wikipediaTags || [])
        const wikipediaGenres = normalizeMusicBrainzTags(wikipediaTags, genreTagMappings)
        const chosenGenres = wikipediaOnly ? (wikipediaGenres.length ? wikipediaGenres : existingHasUsefulGenres ? existingEntry!.genres : fallback) : musicBrainzGenres.length ? musicBrainzGenres : audioDbGenres.length ? audioDbGenres : wikipediaGenres.length ? wikipediaGenres : fallback
        const chosenSource = wikipediaOnly ? (wikipediaGenres.length ? 'wikipedia' : existingHasUsefulGenres ? existingEntry!.source : fallback.length ? 'curated' : 'unknown') : musicBrainzGenres.length ? 'musicbrainz' : audioDbGenres.length ? 'theaudiodb' : wikipediaGenres.length ? 'wikipedia' : fallback.length ? 'curated' : 'unknown'
        const requestError = wikipediaError || theAudioDbError || musicBrainzError
        const entry: TrackGenreEntry = {
          ...(existingEntry || {}),
          key:item.key, identity:item.identity, title:item.title, artist:item.artist,
          genres:chosenGenres.length ? chosenGenres : ['onbekend'], rawTags, theAudioDbTags, wikipediaTags,
          source:chosenSource,
          status:chosenGenres.length ? 'indexed' : requestError ? 'error' : 'no-match',
          ...(payload?.recordingId ? { musicbrainzId:String(payload.recordingId) } : {}),
          ...(audioDbResult?.audioDbId ? { theAudioDbId:String(audioDbResult.audioDbId) } : {}),
          ...(payload?.matchedTitle ? { musicbrainzTitle:String(payload.matchedTitle) } : {}),
          ...(payload?.matchedArtist ? { musicbrainzArtist:String(payload.matchedArtist) } : {}),
          ...(Number.isFinite(Number(payload?.matchScore)) ? { matchScore:Number(payload.matchScore) } : {}),
          updatedAt:Date.now()
        }
        if (chosenGenres.length) delete entry.error
        else if (requestError) entry.error = requestError
        if (musicBrainzError) entry.musicBrainzError = musicBrainzError
        else delete entry.musicBrainzError
        if (theAudioDbError) entry.theAudioDbError = theAudioDbError
        else delete entry.theAudioDbError
        if (wikipediaError) entry.wikipediaError = wikipediaError
        else delete entry.wikipediaError
        if (requestError && !chosenGenres.length) errors++
        pending.push(entry)
        cursor++
        if (pending.length >= 10 || cursor >= queue.length || genrePauseRef.current) {
          await persist(genrePauseRef.current ? 'paused' : 'running')
        }
      }
      if (genrePauseRef.current && cursor < queue.length) await persist('paused')
      else await persist(errors ? 'completed-with-errors' : 'completed')
      setGenreAdminMessage(genrePauseRef.current ? `Indexering gepauzeerd na ${cursor.toLocaleString('nl-NL')} van ${queue.length.toLocaleString('nl-NL')} nummers. Je kunt later hervatten.` : `Indexering afgerond: ${cursor.toLocaleString('nl-NL')} nummers verwerkt${errors ? `, ${errors} fouten om opnieuw te proberen` : ''}.`)
    } catch (e) {
      setGenreAdminError(errorMessage(e))
      if (acquired) await runTransaction(firestore, async transaction => {
        const snap = await transaction.get(jobRef)
        if (snap.exists() && snap.data().lockedToken === lockToken) transaction.update(jobRef, { status:'paused', lockedUntil:0, lockedToken:'', updatedAt:Date.now() })
      }).catch(()=>undefined)
    } finally {
      genreWorkerBusyRef.current = false
      setGenreWorkerRunning(false)
    }
  }

  async function pauseGenreIndexQueue() {
    genrePauseRef.current = true
    setGenreAdminMessage('Pauzeren aangevraagd. De huidige metadata-aanvraag wordt eerst afgerond.')
  }

  async function saveManualGenreOverride() {
    if (!db || !isAdmin || !genreEditTrack || genreAdminBusy || genreWorkerRunning) return
    const manualGenres = normalizeManualGenreSelection(genreEditSelectedGenres)
    if (!manualGenres.length) { setGenreAdminError('Selecteer minimaal één genre. Kies “onbekend” als je bewust geen passende categorie wilt vastleggen.'); return }
    setGenreAdminBusy(true); setGenreAdminError('')
    try {
      const { key, title, artist } = genreEditTrack
      const current = genreIndexEntries[key]
      const fallback = genresForTrack({title,artist}).map(g=>g.trim()).filter(g=>g && g.toLocaleLowerCase('nl-NL') !== 'onbekend')
      const entry: TrackGenreEntry = {
        key, identity:trackGenreIdentity({title,artist}), title, artist,
        genres:current?.genres?.length && !current.genres.every(g=>normalizeGenreText(g)==='onbekend') ? current.genres : fallback.length ? fallback : ['onbekend'],
        manualGenres, rawTags:current?.rawTags || [], theAudioDbTags:current?.theAudioDbTags || [], wikipediaTags:current?.wikipediaTags || [], ...(current?.theAudioDbId ? {theAudioDbId:current.theAudioDbId} : {}), source:current?.source || (fallback.length ? 'curated' : 'unknown'),
        status:current?.status || 'manual', ...(current?.musicbrainzId ? {musicbrainzId:current.musicbrainzId} : {}),
        ...(current?.musicbrainzTitle ? {musicbrainzTitle:current.musicbrainzTitle} : {}),
        ...(current?.musicbrainzArtist ? {musicbrainzArtist:current.musicbrainzArtist} : {}),
        ...(current?.matchScore !== undefined ? {matchScore:current.matchScore} : {}), ...(current?.matchRejected ? {matchRejected:true} : {}), updatedAt:Date.now()
      }
      await setDoc(doc(db, 'genreIndexBuckets', genreBucketId(key)), { items:{[key]:entry}, updatedAt:Date.now() }, { merge:true })
      setGenreEditTrack(null); setGenreEditSelectedGenres([]); setGenreChoiceQuery('')
      setGenreAdminMessage(`Handmatige genre-indeling opgeslagen voor “${title}”. Deze correctie blijft behouden bij volgende Top 2000-uploads en automatische indexering.`)
    } catch (e) { setGenreAdminError(errorMessage(e)) }
    finally { setGenreAdminBusy(false) }
  }

  async function clearManualGenreOverride(track: {title:string;artist:string}) {
    if (!db || !isAdmin || genreAdminBusy || genreWorkerRunning) return
    const key = trackGenreKey(track)
    const current = genreIndexEntries[key]
    if (!current?.manualGenres?.length) return
    setGenreAdminBusy(true); setGenreAdminError('')
    try {
      const next = { ...current, manualGenres:[], updatedAt:Date.now() }
      await setDoc(doc(db, 'genreIndexBuckets', genreBucketId(key)), { items:{[key]:next}, updatedAt:Date.now() }, { merge:true })
      setGenreAdminMessage(`Handmatige correctie voor “${track.title}” verwijderd. De automatische of bestaande indeling is weer actief.`)
    } catch (e) { setGenreAdminError(errorMessage(e)) }
    finally { setGenreAdminBusy(false) }
  }

  function openGenreMatchEditor(track: {title:string;artist:string}) {
    const key = trackGenreKey(track)
    setGenreMatchTrack({key,title:track.title,artist:track.artist})
    setGenreMatchSearchTitle(track.title)
    setGenreMatchSearchArtist(track.artist)
    setGenreMatchCandidates([])
    setGenreMatchError('')
  }

  async function searchGenreMatchCandidates() {
    if (!user || !genreMatchTrack || genreMatchLoading) return
    setGenreMatchLoading(true); setGenreMatchError(''); setGenreMatchCandidates([])
    try {
      const idToken = await user.getIdToken()
      const url = `/api/musicbrainz?step=search&title=${encodeURIComponent(genreMatchSearchTitle)}&artist=${encodeURIComponent(genreMatchSearchArtist)}`
      const response = await fetch(url, {headers:{Accept:'application/json',Authorization:`Bearer ${idToken}`,'x-user-id':user.uid}})
      const body = await response.json().catch(()=>({}))
      if (!response.ok) throw new Error(String(body.error || `MusicBrainz gaf HTTP ${response.status}.`))
      const candidates = Array.isArray(body.candidates) ? body.candidates as GenreMatchCandidate[] : []
      setGenreMatchCandidates(candidates)
      if (!candidates.length) setGenreMatchError('Geen kandidaten gevonden. Probeer de zoekterm aan te passen of corrigeer de genres handmatig.')
    } catch (e) { setGenreMatchError(errorMessage(e)) }
    finally { setGenreMatchLoading(false) }
  }

  async function applyGenreMatchCandidate(candidate: GenreMatchCandidate) {
    if (!db || !user || !genreMatchTrack || genreAdminBusy || genreWorkerRunning) return
    setGenreAdminBusy(true); setGenreAdminError('')
    try {
      const idToken = await user.getIdToken()
      const response = await fetch(`/api/musicbrainz?step=lookup&recordingId=${encodeURIComponent(candidate.recordingId)}`, {headers:{Accept:'application/json',Authorization:`Bearer ${idToken}`,'x-user-id':user.uid}})
      const body = await response.json().catch(()=>({}))
      if (!response.ok) throw new Error(String(body.error || `MusicBrainz gaf HTTP ${response.status}.`))
      const current = genreIndexEntries[genreMatchTrack.key]
      const rawTags = Array.isArray(body.rawTags) ? body.rawTags.map((tag:any)=>({name:String(tag.name || ''),count:Number(tag.count || 1)})) : []
      const matchedGenres = normalizeMusicBrainzTags(rawTags, genreTagMappings)
      const audioDbGenres = normalizeMusicBrainzTags(current?.theAudioDbTags || [], genreTagMappings)
      const wikipediaGenres = normalizeMusicBrainzTags(current?.wikipediaTags || [], genreTagMappings)
      const fallback = genresForTrack(genreMatchTrack).map(g=>g.trim()).filter(g=>g && g.toLocaleLowerCase('nl-NL') !== 'onbekend')
      const entry: TrackGenreEntry = {
        key:genreMatchTrack.key, identity:trackGenreIdentity(genreMatchTrack), title:genreMatchTrack.title, artist:genreMatchTrack.artist,
        genres:matchedGenres.length ? matchedGenres : audioDbGenres.length ? audioDbGenres : wikipediaGenres.length ? wikipediaGenres : fallback.length ? fallback : ['onbekend'],
        ...(current?.manualGenres?.length ? {manualGenres:current.manualGenres} : {}), rawTags, theAudioDbTags:current?.theAudioDbTags || [], wikipediaTags:current?.wikipediaTags || [], ...(current?.theAudioDbId ? {theAudioDbId:current.theAudioDbId} : {}),
        source:matchedGenres.length ? 'musicbrainz' : audioDbGenres.length ? 'theaudiodb' : wikipediaGenres.length ? 'wikipedia' : fallback.length ? 'curated' : 'unknown', status:'indexed',
        musicbrainzId:candidate.recordingId, musicbrainzTitle:String(body.matchedTitle || candidate.title),
        musicbrainzArtist:String(body.matchedArtist || candidate.artist), matchScore:candidate.matchScore, matchRejected:false, updatedAt:Date.now()
      }
      await setDoc(doc(db,'genreIndexBuckets',genreBucketId(entry.key)),{items:{[entry.key]:entry},updatedAt:Date.now()},{merge:true})
      setGenreAdminMessage(`MusicBrainz-match bijgewerkt voor “${entry.title}” naar “${entry.musicbrainzTitle}” – ${entry.musicbrainzArtist}.`)
      setGenreMatchTrack(null); setGenreMatchCandidates([])
    } catch (e) { setGenreAdminError(errorMessage(e)) }
    finally { setGenreAdminBusy(false) }
  }

  async function rejectGenreMatch(track: {title:string;artist:string}) {
    if (!db || !isAdmin || genreAdminBusy || genreWorkerRunning) return
    const key = trackGenreKey(track)
    const current = genreIndexEntries[key]
    if (!current?.musicbrainzId) return
    setGenreAdminBusy(true); setGenreAdminError('')
    try {
      const audioDbGenres = normalizeMusicBrainzTags(current.theAudioDbTags || [],genreTagMappings)
      const wikipediaGenres = normalizeMusicBrainzTags(current.wikipediaTags || [],genreTagMappings)
      const fallback = genresForTrack(track).map(g=>g.trim()).filter(g=>g && g.toLocaleLowerCase('nl-NL') !== 'onbekend')
      const nextGenres = audioDbGenres.length ? audioDbGenres : wikipediaGenres.length ? wikipediaGenres : fallback
      const next: TrackGenreEntry = {
        ...current, genres:nextGenres.length ? nextGenres : ['onbekend'], source:audioDbGenres.length ? 'theaudiodb' : wikipediaGenres.length ? 'wikipedia' : fallback.length ? 'curated' : 'unknown',
        status:audioDbGenres.length || fallback.length ? 'indexed' : 'no-match', musicbrainzId:'', musicbrainzTitle:'', musicbrainzArtist:'', matchScore:0, rawTags:[], matchRejected:true,
        error:'MusicBrainz-match handmatig afgekeurd.', updatedAt:Date.now()
      }
      await setDoc(doc(db,'genreIndexBuckets',genreBucketId(key)),{items:{[key]:next},updatedAt:Date.now()},{merge:true})
      setGenreAdminMessage(`MusicBrainz-match voor “${track.title}” afgekeurd. De bestaande indeling wordt gebruikt totdat je een betere match kiest.`)
    } catch (e) { setGenreAdminError(errorMessage(e)) }
    finally { setGenreAdminBusy(false) }
  }

  async function retrySingleGenreTrack(track: {title:string;artist:string}) {
    if (!db || !isAdmin || genreAdminBusy || genreWorkerRunning) return
    if (hasResumableGenreJob) { setGenreAdminError('Hervat eerst de bestaande indexering voordat je één nummer opnieuw probeert.'); return }
    setGenreAdminBusy(true); setGenreAdminError(''); setGenreAdminMessage('')
    try {
      const key = trackGenreKey(track)
      const queue: GenreQueueTrack[] = [{key,identity:trackGenreIdentity(track),title:track.title,artist:track.artist}]
      const job: GenreIndexJob = {status:'ready',mode:'retry',queue,total:1,cursor:0,processed:0,errors:0,editionId:selectedGenreEditionId,updatedAt:Date.now()}
      const jobRef = doc(db,'genreIndexJobs','current')
      await runTransaction(db,async transaction=>{
        const existing=await transaction.get(jobRef)
        const lockedUntil=Number(existing.exists()?existing.data().lockedUntil||0:0)
        if(lockedUntil>Date.now()) throw new Error('Er draait al een genre-indexering in een ander venster.')
        transaction.set(jobRef,{...job,createdBy:user?.uid,createdAt:Date.now(),lockedUntil:0,lockedToken:''})
      })
      setGenreAdminMessage(`Opnieuw indexeren gestart voor “${track.title}”.`)
      void runGenreIndexQueue()
    } catch(e) { setGenreAdminError(errorMessage(e)) }
    finally { setGenreAdminBusy(false) }
  }

  async function saveGenreTagMapping(rawTag: string, selectedGenre: string | null) {
    if (!db || !user || !isAdmin || genreTagMappingBusy || genreWorkerRunning) return
    // Capture the narrowed Firestore instance before entering callbacks. TypeScript
    // does not preserve the nullable guard for `db` inside forEach closures.
    const firestore = db
    const key = normalizeGenreText(rawTag)
    if (!key) return
    if (selectedGenre !== null && selectedGenre !== '' && !CANONICAL_GENRES.includes(selectedGenre)) { setGenreAdminError('Kies een genre uit de vaste lijst.'); return }
    setGenreTagMappingBusy(true); setGenreAdminError(''); setGenreAdminMessage('')
    try {
      const nextMappings = {...genreTagMappings}
      if (selectedGenre === '') nextMappings[key] = '' // Explicitly ignore this raw MusicBrainz tag.
      else if (selectedGenre) nextMappings[key] = selectedGenre
      else delete nextMappings[key]
      const updatesByBucket = new Map<string,Record<string,TrackGenreEntry>>()
      let changed = 0
      for (const entry of Object.values(genreIndexEntries)) {
        if ((!entry.rawTags?.length && !entry.theAudioDbTags?.length && !entry.wikipediaTags?.length) || entry.manualGenres?.length) continue
        const mappedMusicBrainz = normalizeMusicBrainzTags(entry.rawTags || [],nextMappings)
        const mappedAudioDb = normalizeMusicBrainzTags(entry.theAudioDbTags || [],nextMappings)
        const mappedWikipedia = normalizeMusicBrainzTags(entry.wikipediaTags || [],nextMappings)
        const mappedGenres = mappedMusicBrainz.length ? mappedMusicBrainz : mappedAudioDb.length ? mappedAudioDb : mappedWikipedia
        const fallback = genresForTrack(entry).map(g=>g.trim()).filter(g=>g && g.toLocaleLowerCase('nl-NL') !== 'onbekend')
        const nextGenres = mappedGenres.length ? mappedGenres : fallback.length ? fallback : ['onbekend']
        const nextSource = mappedMusicBrainz.length ? 'musicbrainz' : mappedAudioDb.length ? 'theaudiodb' : mappedWikipedia.length ? 'wikipedia' : fallback.length ? 'curated' : 'unknown'
        if (JSON.stringify(entry.genres) === JSON.stringify(nextGenres) && entry.source === nextSource) continue
        const nextEntry: TrackGenreEntry = {...entry,genres:nextGenres,source:nextSource,updatedAt:Date.now()}
        const bucket = genreBucketId(entry.key)
        const bucketUpdates = updatesByBucket.get(bucket) || {}
        bucketUpdates[entry.key] = nextEntry
        updatesByBucket.set(bucket,bucketUpdates)
        changed++
      }
      const batch = writeBatch(firestore)
      batch.set(doc(firestore,'settings','genreTagMappings'),{mappings:nextMappings,updatedAt:Date.now(),updatedBy:user.uid},{merge:true})
      updatesByBucket.forEach((items,bucket)=>batch.set(doc(firestore,'genreIndexBuckets',bucket),{items,updatedAt:Date.now()},{merge:true}))
      await batch.commit()
      setGenreTagMappings(nextMappings)
      setGenreTagMappingSelections(current => { const next = {...current}; delete next[key]; return next })
      setGenreAdminMessage(selectedGenre === ''
        ? `Bron-tag “${rawTag}” wordt voortaan genegeerd. ${changed} bestaande nummers zijn opnieuw ingedeeld; toekomstige indexeringen slaan deze tag over.`
        : selectedGenre
          ? `Bron-tag “${rawTag}” gekoppeld aan “${selectedGenre}”. ${changed} bestaande nummers zijn opnieuw ingedeeld; toekomstige indexeringen gebruiken deze koppeling ook.`
          : `Eigen koppeling voor “${rawTag}” verwijderd. ${changed} nummers zijn opnieuw ingedeeld met de standaard vertaaltabel.`)
    } catch(e) { setGenreAdminError(errorMessage(e)) }
    finally { setGenreTagMappingBusy(false) }
  }

  const filteredTracks = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('nl-NL')
    if (!term) return marketTracks
    return marketTracks.filter((track) => `${track.rank} ${track.title} ${track.artist} ${track.year ?? ''}`.toLocaleLowerCase('nl-NL').includes(term))
  }, [query, marketTracks])

  const holdings: Record<string, Holding> = portfolio?.holdings ?? {}
  const holdingList: Holding[] = Object.values(holdings).sort((a, b) => a.rank - b.rank)
  const invested = holdingList.reduce((sum, item) => sum + item.price, 0)
  const cash = portfolio?.cash ?? STARTING_CAPITAL
  const portfolioCapacity = MAX_PORTFOLIO_SIZE + quizPurchasedSlots
  const totalWealth = cash + invested
  const genreListForTrack = (track: {title:string;artist:string}) => {
    const key = trackGenreKey(track)
    const entry = genreIndexEntries[key]
    if (entry?.manualGenres?.length) return entry.manualGenres
    if (entry?.genres?.length) return entry.genres
    return genresForTrack(track)
  }
  // Each rollover archive contains the full portfolio immediately before the edition changed.
  // Use those immutable snapshots plus the transaction ledger, split at rollover timestamps,
  // to reconstruct the badge state for each finished edition.
  const badgeEditionResults = useMemo(() => {
    const archives = [...portfolioHistory].sort((a,b)=>a.at-b.at)
    return archives.map((archive,index) => {
      const periodStart = index > 0 ? archives[index-1].at : 0
      const periodTransactions = myTransactions.filter(t => t.at > periodStart && t.at <= archive.at)
      const badges = evaluateBadges(archive.holdings, periodTransactions, archive.cash, genreListForTrack)
      return {
        id: archive.id,
        name: archive.name,
        year: editionYearFromLabel(archive.name, archive.name),
        at: archive.at,
        archiveVersion: archive.archiveVersion,
        transactionCount: periodTransactions.length,
        badges,
        unlockedCount: badges.filter(b=>b.unlocked).length
      }
    })
  }, [portfolioHistory, myTransactions, genreIndexEntries])
  const lastBadgeArchiveAt = portfolioHistory.reduce((latest,archive)=>Math.max(latest,archive.at),0)
  const currentEditionTransactions = useMemo(() => myTransactions.filter(t=>t.at > lastBadgeArchiveAt), [myTransactions,lastBadgeArchiveAt])
  const badgeResults = useMemo(() => evaluateBadges(holdingList, currentEditionTransactions, cash, genreListForTrack), [holdingList, currentEditionTransactions, cash, genreIndexEntries])
  const allTimeBadgeResults = useMemo(() => {
    const historic = new Map<string, (typeof badgeResults)[number]>()
    for (const edition of badgeEditionResults) {
      for (const badge of edition.badges) if (badge.unlocked && !historic.has(badge.id)) historic.set(badge.id,badge)
    }
    return badgeResults.map(badge => {
      const prior = historic.get(badge.id)
      return { ...badge, unlocked: badge.unlocked || Boolean(prior), tracks: badge.tracks.length ? badge.tracks : (prior?.tracks ?? []) }
    })
  }, [badgeEditionResults,badgeResults])
  const currentUnlockedBadges = badgeResults.filter(b => b.unlocked)
  const unlockedBadges = allTimeBadgeResults.filter(b => b.unlocked)
  const selectedBadgeEdition = badgeEditionResults.find(edition=>edition.id===badgeView)
  const displayBadgeResults = badgeView === 'all' ? allTimeBadgeResults : badgeView === 'current' ? badgeResults : (selectedBadgeEdition?.badges ?? badgeResults)
  const displayUnlockedBadgeCount = displayBadgeResults.filter(b=>b.unlocked).length
  const selectedHoldings: Holding[] = selectedPlayer ? Object.values(selectedPlayer.portfolio.holdings ?? {}) as Holding[] : []
  selectedHoldings.sort((a, b) => a.rank - b.rank)
  const selectedInvested = selectedHoldings.reduce((sum, item) => sum + item.price, 0)
  const selectedWealth = selectedPlayer ? selectedPlayer.portfolio.cash + selectedInvested : 0
  const selectedBadgeResults = selectedPlayer ? evaluateBadges(selectedHoldings, [], selectedPlayer.portfolio.cash, genreListForTrack).filter(b=>b.unlocked) : []
  const activeGenreStats = useMemo(() => genreEditorTracks.reduce((acc, track) => {
    const entry = genreIndexEntries[trackGenreKey(track)]
    if (entry?.manualGenres?.length) acc.manual++
    else if (!entry) acc.missing++
    else if (entry.status === 'error') acc.errors++
    else if (entry.status === 'no-match') acc.noMatch++
    else if (!entry.genres?.length || entry.genres.every(g=>normalizeGenreText(g)==='onbekend')) acc.unknown++
    else if (entry.source === 'musicbrainz') acc.musicbrainz++
    else if (entry.source === 'theaudiodb') acc.theaudiodb++
    else if (entry.source === 'wikipedia') acc.wikipedia++
    else if (entry.source === 'curated') acc.curated++
    else acc.unknown++
    return acc
  }, { musicbrainz:0, theaudiodb:0, wikipedia:0, curated:0, manual:0, unknown:0, errors:0, missing:0, noMatch:0 }), [genreEditorTracks, genreIndexEntries])

  const filteredGenreAdminRows = useMemo(() => {
    const term = genreAdminQuery.trim().toLocaleLowerCase('nl-NL')
    return genreEditorTracks.filter(track => {
      const entry = genreIndexEntries[trackGenreKey(track)]
      const manual = Boolean(entry?.manualGenres?.length)
      const unknown = Boolean(entry && (!entry.genres?.length || entry.genres.every(g=>normalizeGenreText(g)==='onbekend')))
      const matchesFilter = genreReviewFilter === 'all'
        || (genreReviewFilter === 'needs-review' && !manual && (!entry || entry.status === 'error' || entry.status === 'no-match' || unknown || Boolean(entry.theAudioDbError) || Boolean(entry.wikipediaError) || (Boolean(entry.musicbrainzId) && Number(entry.matchScore ?? 100) < 100)))
        || (genreReviewFilter === 'missing' && !entry)
        || (genreReviewFilter === 'unknown' && !manual && unknown)
        || (genreReviewFilter === 'errors' && !manual && (entry?.status === 'error' || Boolean(entry?.theAudioDbError) || Boolean(entry?.wikipediaError)))
        || (genreReviewFilter === 'no-match' && !manual && entry?.status === 'no-match')
        || (genreReviewFilter === 'manual' && manual)
        || (genreReviewFilter === 'musicbrainz' && Boolean(entry?.musicbrainzId))
        || (genreReviewFilter === 'theaudiodb' && entry?.source === 'theaudiodb')
        || (genreReviewFilter === 'wikipedia' && entry?.source === 'wikipedia')
        || (genreReviewFilter === 'curated' && entry?.source === 'curated')
        || (genreReviewFilter === 'low-score' && !manual && Boolean(entry?.musicbrainzId) && Number(entry?.matchScore ?? 100) < 100)
      const searchable = `${track.rank} ${track.title} ${track.artist} ${[...(entry?.rawTags || []), ...(entry?.theAudioDbTags || []), ...(entry?.wikipediaTags || [])].map(tag=>tag.name).join(' ')} ${entry?.musicbrainzTitle || ''} ${entry?.musicbrainzArtist || ''}`.toLocaleLowerCase('nl-NL')
      return matchesFilter && (!term || searchable.includes(term))
    }).sort((a,b) => {
      const ea=genreIndexEntries[trackGenreKey(a)], eb=genreIndexEntries[trackGenreKey(b)]
      const priority=(entry:TrackGenreEntry|undefined)=>entry?.status==='error'?0:entry?.status==='no-match'?1:!entry?2:(!entry.manualGenres?.length && entry.genres?.every(g=>normalizeGenreText(g)==='onbekend'))?3:4
      return priority(ea)-priority(eb) || a.rank-b.rank
    })
  }, [genreEditorTracks, genreIndexEntries, genreAdminQuery, genreReviewFilter])
  const genrePageCount = Math.max(1,Math.ceil(filteredGenreAdminRows.length/100))
  const genreAdminRows = useMemo(() => filteredGenreAdminRows.slice(genreAdminPage*100,genreAdminPage*100+100),[filteredGenreAdminRows,genreAdminPage])

  const unmappedTagRows = useMemo(() => {
    const counts = new Map<string,{name:string;tracks:Set<string>;examples:string[]}>()
    for (const track of genreEditorTracks) {
      const entry = genreIndexEntries[trackGenreKey(track)]
      for (const tag of [...(entry?.rawTags || []), ...(entry?.theAudioDbTags || []), ...(entry?.wikipediaTags || [])]) {
        const key = normalizeGenreText(tag.name)
        if (!key) continue
        const row = counts.get(key) || {name:tag.name,tracks:new Set<string>(),examples:[]}
        row.tracks.add(`${track.title} – ${track.artist}`)
        if (row.examples.length<2 && !row.examples.includes(`${track.title} – ${track.artist}`)) row.examples.push(`${track.title} – ${track.artist}`)
        counts.set(key,row)
      }
    }
    const term=genreTagQuery.trim().toLocaleLowerCase('nl-NL')
    return [...counts.entries()].map(([key,row])=>({
      key,
      name:row.name,
      count:row.tracks.size,
      examples:row.examples,
      defaultGenre:mappedMusicBrainzTag(row.name),
      customGenre:Object.prototype.hasOwnProperty.call(genreTagMappings,key) ? genreTagMappings[key] : undefined,
      hasCustom:Object.prototype.hasOwnProperty.call(genreTagMappings,key)
    })).filter(row=>!term || `${row.name} ${row.examples.join(' ')}`.toLocaleLowerCase('nl-NL').includes(term))
      .sort((a,b)=>b.count-a.count || a.name.localeCompare(b.name,'nl'))
  },[genreEditorTracks,genreIndexEntries,genreTagMappings,genreTagQuery])

  const genreTagPageCount = Math.max(1, Math.ceil(unmappedTagRows.length / 60))
  const genreTagPageRows = useMemo(() => unmappedTagRows.slice(genreTagPage * 60, genreTagPage * 60 + 60), [unmappedTagRows, genreTagPage])

  const audioDbRetryCount = useMemo(() => genreEditorTracks.reduce((count,track)=>{const entry=genreIndexEntries[trackGenreKey(track)];return count + (!entry?.manualGenres?.length && (entry?.theAudioDbError || entry?.wikipediaError) && entry.status==='indexed' ? 1 : 0)},0),[genreEditorTracks,genreIndexEntries])

  const retryableGenreCount = useMemo(() => genreEditorTracks.reduce((count,track)=>{
    const entry=genreIndexEntries[trackGenreKey(track)]
    return count + (!entry?.manualGenres?.length && (entry?.status==='error' || (entry?.status==='no-match' && !entry.matchRejected)) ? 1 : 0)
  },0),[genreEditorTracks,genreIndexEntries])


  async function handlePasswordAuth(e: FormEvent) {
    e.preventDefault(); setError(''); setNotice(''); setBusy(true)
    try {
      if (loginMode === 'register') {
        if (password.length < 6) throw new Error('Gebruik minimaal 6 tekens voor je wachtwoord.')
        if (password !== confirmPassword) throw new Error('De wachtwoorden komen niet overeen.')
        await registerWithPassword(email, password)
        setNotice('Account aangemaakt. Kies nu je spelersnaam.')
      } else {
        await loginWithPassword(email, password)
        setNotice('Inloggen gelukt.')
      }
    } catch (e) { setError(errorMessage(e)) }
    finally { setBusy(false) }
  }

  async function handlePasswordReset() {
    setError(''); setNotice('')
    if (!email.trim()) { setError('Vul eerst je e-mailadres in.'); return }
    setBusy(true)
    try { await resetPassword(email); setNotice('Als er een account met dit e-mailadres bestaat, ontvang je een bericht om je wachtwoord opnieuw in te stellen.') }
    catch (e) { setError(errorMessage(e)) }
    finally { setBusy(false) }
  }

  async function handleAddPassword(e: FormEvent) {
    e.preventDefault(); setError(''); setNotice('')
    if (password.length < 6) { setError('Gebruik minimaal 6 tekens voor je wachtwoord.'); return }
    if (password !== confirmPassword) { setError('De wachtwoorden komen niet overeen.'); return }
    setBusy(true)
    try { await addPasswordToCurrentAccount(password); setShowPasswordSetup(false); setPassword(''); setConfirmPassword(''); setNotice('Wachtwoord toegevoegd aan je bestaande account. Je portfolio en account-ID zijn behouden.') }
    catch (e) { setError(errorMessage(e)) }
    finally { setBusy(false) }
  }

  async function handleFinishLogin(e: FormEvent) {
    e.preventDefault(); setError(''); setBusy(true)
    try { await completeLogin(email); setNotice('Inloggen gelukt.') }
    catch (e) { setError(errorMessage(e)) }
    finally { setBusy(false) }
  }

  async function handleName(e: FormEvent) {
    e.preventDefault(); if (!user) return
    setError(''); setBusy(true)
    try { await savePlayerName(user, name); await ensurePlayerProfile(user, name); await ensurePortfolio(user.uid); setProfile({ displayName: name.trim(), email: user.email }); setNeedsName(false) }
    catch (e) { setError(errorMessage(e)) }
    finally { setBusy(false) }
  }

  async function handleBuy(track: Track) {
    if (!user) return
    if (holdingList.length >= portfolioCapacity) { setMarketError(`Je portfolio is vol. Je kunt maximaal ${portfolioCapacity} nummers bezitten.`); return }
    setBuyingRank(track.rank); setError(''); setMarketError(''); setMarketNotice('')
    try {
      await buyTrack(user.uid, track)
      setMarketError(''); setMarketNotice(`${track.title} van ${track.artist} toegevoegd aan je portfolio.`); void refreshStandings()
    } catch (e) { setMarketError(errorMessage(e)) }
    finally { setBuyingRank(null) }
  }

  async function confirmSell() {
    if (!user || !pendingSale || !marketOpen || !gameEnabled) return
    const holding = pendingSale
    setSellingRank(holding.rank); setError(''); setMarketError(''); setMarketNotice('')
    try {
      const received = await sellTrack(user.uid, holding)
      setMarketError(''); setMarketNotice(`${holding.title} verkocht. ${money(received)} is toegevoegd aan je saldo.`); void refreshStandings()
      setPendingSale(null)
    } catch (e) { setMarketError(`${errorMessage(e)} Controleer of de nieuwste Firestore-regels zijn gepubliceerd.`) }
    finally { setSellingRank(null) }
  }

  async function handleImportFile(file?: File) {
    if (!file) return
    setImportError(''); setImportMessage(''); setImportedTracks([]); setEditingSavedMatches(false); setSavedEditionId(''); setWildcardReviewPending(-1); setImportFileName(file.name)
    const detectedYear = editionYearFromLabel(file.name, '')
    if (detectedYear) setImportName(`Top 2000 – ${detectedYear}`)
    try {
      const data = await file.arrayBuffer()
      const workbook = XLSX.read(data, { type: 'array' })
      const sheet = workbook.Sheets[workbook.SheetNames[0]]
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { header: 1, defval: '' }) as unknown as unknown[][]
      const headerIndex = rows.findIndex(row => row.some(cell => normalize(String(cell)) === 'notering') && row.some(cell => normalize(String(cell)) === 'titel') && row.some(cell => normalize(String(cell)) === 'artiest'))
      if (headerIndex < 0) throw new Error('Ik kan de kolommen Notering, Titel en Artiest niet vinden. Gebruik een Top 2000-Excelbestand met deze kolomnamen.')
      const headers = rows[headerIndex].map(cell => normalize(String(cell)))
      const rankIndex = headers.indexOf('notering'), titleIndex = headers.indexOf('titel'), artistIndex = headers.indexOf('artiest'), yearIndex = headers.indexOf('jaartal')
      const previousByKey = new Map<string, Track[]>()
      const previousByTitle = new Map<string, Track[]>()
      marketTracks.forEach(t => {
        const key = `${normalizeTrackMatch(t.title)}|${normalizeTrackMatch(t.artist)}`
        previousByKey.set(key, [...(previousByKey.get(key) ?? []), t])
        previousByTitle.set(normalizeTrackMatch(t.title), [...(previousByTitle.get(normalizeTrackMatch(t.title)) ?? []), t])
      })
      const parsed: ImportedTrack[] = rows.slice(headerIndex + 1).map((row): ImportedTrack | null => {
        const rank = Number(row[rankIndex]), title = String(row[titleIndex] ?? '').trim(), artist = String(row[artistIndex] ?? '').trim()
        const yearValue = yearIndex >= 0 ? Number(row[yearIndex]) : NaN
        if (!Number.isInteger(rank) || rank < 1 || rank > 2000 || !title || !artist) return null
        const exact = previousByKey.get(`${normalizeTrackMatch(title)}|${normalizeTrackMatch(artist)}`) ?? []
        const titleMatches = previousByTitle.get(normalizeTrackMatch(title)) ?? []
        const matched = exact.length === 1 ? exact[0] : null
        const currentYear = editionYearFromLabel(activeEdition, '2025'); const newYear = editionYearFromLabel(importName, String(Number(currentYear)+1)); const rankHistory = { ...(matched?.rankHistory ?? {}), [currentYear]: matched?.rank ?? null, [newYear]: rank };
        return { rank, title, artist, year: Number.isInteger(yearValue) && yearValue > 1800 ? yearValue : null, previousRank: matched?.rank ?? null, matchRank: matched?.rank ?? null, rankHistory, matchStatus: matched ? 'exact' : (exact.length > 1 || titleMatches.length > 0 ? 'ambiguous' : 'unmatched') }
      }).filter((row): row is ImportedTrack => row !== null).sort((a,b)=>a.rank-b.rank)
      if (parsed.length !== 2000) throw new Error(`Er zijn ${parsed.length} geldige nummers gevonden. Voor een volledige Top 2000 moeten dit er precies 2.000 zijn.`)
      if (new Set(parsed.map(t=>t.rank)).size !== 2000) throw new Error('De Excel bevat dubbele noteringen. Corrigeer de rangnummers en upload opnieuw.')
      setImportedTracks(parsed)
      setImportMessage(`${parsed.length.toLocaleString('nl-NL')} nummers ingelezen. ${parsed.filter(t=>t.matchStatus==='exact').length} automatisch gekoppeld; ${parsed.filter(t=>t.matchStatus!=='exact').length} vragen controle.`)
    } catch (e) { setImportError(errorMessage(e)) }
  }

  function updateImportMatch(rank:number, value:string) {
    setImportedTracks(current => current.map(track => {
      if (track.rank !== rank || value === '__unreviewed') return track
      const parsedRank = value === '' ? null : Number(value)
      const matchRank = parsedRank !== null && Number.isInteger(parsedRank) && parsedRank >= 1 && parsedRank <= 2000 ? parsedRank : null
      const old = matchRank === null ? undefined : marketTracks.find(t=>t.rank===matchRank)
      const currentYear = editionYearFromLabel(activeEdition, '2025')
      const newYear = editionYearFromLabel(importName, String(Number(currentYear)+1))
      return { ...track, matchRank, previousRank: matchRank, rankHistory:{...(old?.rankHistory ?? track.rankHistory),[currentYear]:matchRank,[newYear]:track.rank}, matchStatus: matchRank !== null ? 'manual' : 'new' }
    }))
  }

  async function loadSavedEditionMatches() {
    if (!db || !savedEditionId) return
    setImportBusy(true); setImportError('')
    try {
      const chunks = await getDocs(collection(db,'editions',savedEditionId,'trackChunks'))
      const rows: ImportedTrack[] = []
      chunks.docs.sort((a,b)=>Number(a.id)-Number(b.id)).forEach(chunk => {
        const items = Array.isArray(chunk.data().items) ? chunk.data().items as Array<Record<string,unknown>> : []
        items.forEach(row => {
          const rank = Number(row.rank), previousRankValue = Number(row.previousRank)
          const previousRank = Number.isInteger(previousRankValue) && previousRankValue>=1 && previousRankValue<=2000 ? previousRankValue : null
          const status = String(row.matchStatus || (previousRank ? 'manual' : 'new'))
          rows.push({ rank, title:String(row.title||''), artist:String(row.artist||''), year:Number.isInteger(Number(row.year))?Number(row.year):null, previousRank, matchRank:previousRank, rankHistory:(row.rankHistory && typeof row.rankHistory==='object' ? row.rankHistory : {}) as Record<string,number|null>, matchStatus: status==='ambiguous'?'ambiguous':status==='exact'?'exact':status==='unmatched'?'unmatched':previousRank?'manual':'new' })
        })
      })
      if (rows.length!==2000) throw new Error(`De opgeslagen editie bevat ${rows.length} nummers; koppelingen kunnen niet veilig worden bewerkt.`)
      setImportedTracks(rows.sort((a,b)=>a.rank-b.rank)); setEditingSavedMatches(true)
      setNotice('Koppelingen geladen. Beoordeel de onzekere regels en sla daarna de koppelingen op.')
    } catch (error) { setImportError(errorMessage(error)) }
    finally { setImportBusy(false) }
  }

  async function saveSavedEditionMatches() {
    if (!db || !savedEditionId || importedTracks.length!==2000) return
    // Remaining ambiguous rows are deliberate non-matches: the administrator has reviewed the full list and left these rows unchanged. Persist them as new entries instead of blocking the entire save.
    const rowsToSave = importedTracks.map(track=>track.matchStatus==='ambiguous' ? {...track, matchRank:null, previousRank:null, matchStatus:'new' as const} : track)
    const defaultedToNew = importedTracks.filter(track=>track.matchStatus==='ambiguous').length
    const matchedRanks = rowsToSave.map(track=>track.matchRank).filter((rank):rank is number=>rank!==null)
    if (matchedRanks.some(rank=>!Number.isInteger(rank) || rank<1 || rank>2000)) { setImportError('Er staat een ongeldige oude notering in de selectie. Controleer de koppelingen opnieuw.'); return }
    if (new Set(matchedRanks).size!==matchedRanks.length) { setImportError('Een oude notering is dubbel gekoppeld. Los dit eerst op.'); return }
    setImportBusy(true); setImportError(''); setImportProgress('Koppelingen voorbereiden…')
    try {
      // Write the 20 chunks separately. A single atomic batch made every correction
      // disappear when any one write was rejected; individual writes give a precise
      // failure point and allow a safe retry without losing the editor state.
      for (let offset=0; offset<importedTracks.length; offset+=100) {
        const chunkNumber = Math.floor(offset/100)
        const items = rowsToSave.slice(offset,offset+100).map(track=>({ rank:track.rank, title:track.title, artist:track.artist, year:track.year, previousRank:track.matchRank, previousPrice:track.matchRank !== null ? 2001-track.matchRank : null, rankHistory:track.rankHistory, matchStatus:track.matchRank !== null ? (track.matchStatus==='exact'?'exact':'manual') : 'new' }))
        setImportProgress(`Koppelingen opslaan… ${Math.min(offset+100,2000).toLocaleString('nl-NL')} / 2.000`)
        await setDoc(doc(db,'editions',savedEditionId,'trackChunks',String(chunkNumber).padStart(2,'0')),{items,count:items.length})
      }
      setImportProgress('Opslag controleren…')
      const savedChunks = await getDocs(collection(db,'editions',savedEditionId,'trackChunks'))
      const savedRows = savedChunks.docs.flatMap(chunk => Array.isArray(chunk.data().items) ? chunk.data().items as Array<Record<string,unknown>> : [])
      const persistedMatches = savedRows.filter(row=>Number.isInteger(Number(row.previousRank)) && Number(row.previousRank)>=1 && Number(row.previousRank)<=2000).length
      const persistedNew = savedRows.filter(row=>row.matchStatus==='new' || row.matchStatus==='unmatched').length
      if (savedRows.length!==2000 || persistedMatches!==matchedRanks.length || persistedNew!==2000-matchedRanks.length) {
        throw new Error(`De controle na opslag klopt niet: ${savedRows.length} nummers, ${persistedMatches} koppelingen en ${persistedNew} nieuwe nummers teruggelezen. Je bewerkingen blijven open; probeer opnieuw.`)
      }
      await setDoc(doc(db,'editions',savedEditionId),{matchedCount:matchedRanks.length,unmatchedCount:2000-matchedRanks.length,matchingReviewedAt:Date.now(),matchingReviewedBy:user?.uid},{merge:true})
      setEditingSavedMatches(false); setImportedTracks([]); setImportProgress('')
      setNotice(`${matchedRanks.length.toLocaleString('nl-NL')} koppelingen opgeslagen en teruggelezen${defaultedToNew ? `; ${defaultedToNew} niet-gekoppelde regels als nieuwkomer vastgelegd` : ''}. Voer de volledige veiligheidscontrole opnieuw uit.`)
      await runEditionPreflight(true)
    } catch (error) {
      setImportError(`Koppelingen niet volledig opgeslagen: ${errorMessage(error)}. De bewerkingslijst is behouden; je kunt na herstel opnieuw opslaan.`)
    }
    finally { setImportBusy(false); setImportProgress('') }
  }

  async function repairWildcardForSavedEdition() {
    if (!db || !user || !savedEditionId) return
    const editionSnap = await getDoc(doc(db,'editions',savedEditionId))
    if (!editionSnap.exists()) { setImportError('Concepteditie niet gevonden.'); return }
    const editionName = String(editionSnap.data().name || importName)
    const sourceYear = Number(editionYearFromLabel(editionName,String(new Date().getFullYear())))
    const targetYear = sourceYear + 1
    const confirmed = window.confirm(`Wildcard instellen voor ${targetYear}, gebaseerd op de Top 2000-lijst van ${sourceYear}? Bestaande inzendingen blijven behouden.`)
    if (!confirmed) return
    setAdminBusy(true); setImportError('')
    try {
      await setDoc(doc(db,'settings','wildcard'),{targetYear:String(targetYear),sourceEditionId:savedEditionId,sourceEditionName:editionName,open:true,updatedAt:Date.now(),updatedBy:user.uid},{merge:true})
      setNotice(`Wildcard ${targetYear} is gekoppeld aan de lijst van ${sourceYear}.`)
      await runEditionPreflight(true)
    } catch (error) { setImportError(`Wildcard kon niet worden bijgewerkt: ${errorMessage(error)}`) }
    finally { setAdminBusy(false) }
  }

  async function runEditionPreflight(silent = false): Promise<EditionPreflightResult | null> {
    if (!db || !isAdmin || !savedEditionId) return null
    setEditionPreflightBusy(true)
    const items: EditionPreflightItem[] = []
    const add = (key:string, label:string, status:EditionPreflightItem['status'], detail:string) => items.push({key,label,status,detail})
    let portfolioCount = 0, carried = 0, dropped = 0, transactionCount = 0, questionDrafts = 0
    try {
      const editionRef = doc(db,'editions',savedEditionId)
      const [editionSnap, chunkSnap, legacySnap, wildcardSnap, genreJobSnap, gameSnap, portfoliosSnap, questionSnap] = await Promise.all([
        getDoc(editionRef),
        getDocs(collection(db,'editions',savedEditionId,'trackChunks')),
        getDocs(collection(db,'editions',savedEditionId,'tracks')),
        getDoc(doc(db,'settings','wildcard')),
        getDoc(doc(db,'genreIndexJobs','current')),
        getDoc(doc(db,'settings','game')),
        getDocs(collection(db,'portfolios')),
        getDocs(firestoreQuery(collection(db,'questionBank'),where('editionId','==',savedEditionId)))
      ])
      if (!editionSnap.exists()) throw new Error('De opgeslagen concepteditie bestaat niet meer.')
      const editionData = editionSnap.data()
      const editionYear = Number(editionYearFromLabel(String(editionData.name || importName), String(new Date().getFullYear())))
      const rows: Array<Record<string,unknown>> = []
      if (!chunkSnap.empty) {
        chunkSnap.docs.sort((a,b)=>Number(a.id)-Number(b.id)).forEach(d => {
          const data = d.data()
          if (Array.isArray(data.items)) rows.push(...data.items as Array<Record<string,unknown>>)
          else add(`chunk-${d.id}`,`Chunk ${d.id}`,'blocker','Dit chunk bevat geen geldige lijst met nummers.')
          if (Number(data.count) !== (Array.isArray(data.items) ? data.items.length : -1)) add(`chunk-count-${d.id}`,`Aantal in chunk ${d.id}`,'warning','De opgeslagen count wijkt af van het aantal items in dit chunk.')
        })
      } else if (!legacySnap.empty) rows.push(...legacySnap.docs.map(d=>d.data()))
      const ranks = rows.map(row=>Number(row.rank))
      const uniqueRanks = new Set(ranks)
      const validRows = rows.every(row=>Number.isInteger(Number(row.rank)) && Number(row.rank)>=1 && Number(row.rank)<=2000 && String(row.title||'').trim() && String(row.artist||'').trim())
      const fullRanks = uniqueRanks.size===2000 && Array.from({length:2000},(_,i)=>uniqueRanks.has(i+1)).every(Boolean)
      if (editionData.status !== 'ready-for-review') add('edition-status','Concepteditie-status','blocker',`Status is “${String(editionData.status || 'onbekend')}”; verwacht “ready-for-review”.`)
      else add('edition-status','Concepteditie-status','ok','De lijst is volledig opgeslagen en staat klaar voor controle.')
      if (Number(editionData.trackCount) !== 2000 || rows.length !== 2000 || !validRows || !fullRanks) add('track-integrity','Lijstintegriteit','blocker',`${rows.length.toLocaleString('nl-NL')} records gevonden; verwacht exact 2.000 unieke noteringen van #1 t/m #2000 met titel en artiest.`)
      else add('track-integrity','Lijstintegriteit','ok','2.000 nummers aanwezig; alle noteringen #1 t/m #2000 zijn uniek en gevuld.')

      const previousRanks = rows.map(row=>Number(row.previousRank)).filter(rank=>Number.isInteger(rank)&&rank>=1&&rank<=2000)
      const duplicatePreviousRanks = previousRanks.filter((rank,index)=>previousRanks.indexOf(rank)!==index)
      const unresolvedAmbiguous = rows.filter(row=>row.matchStatus==='ambiguous').length
      if (duplicatePreviousRanks.length) add('matching','Koppelingen met vorige editie','blocker',`${new Set(duplicatePreviousRanks).size} oude notering(en) zijn dubbel gekoppeld. De jaarovergang kan daardoor verkeerde nummers meenemen.`)
      else if (unresolvedAmbiguous) add('matching','Koppelingen met vorige editie','blocker',`${unresolvedAmbiguous} onzekere koppeling(en) zijn nog niet handmatig beoordeeld. Kies de juiste match of expliciet “Nieuw / geen match” voordat je opslaat.`)
      else add('matching','Koppelingen met vorige editie','ok',`${previousRanks.length.toLocaleString('nl-NL')} koppelingen naar de vorige lijst; geen dubbele of onbesliste koppelingen.`)
      const newEntries = rows.filter(row=>row.matchStatus==='new' || row.matchStatus==='unmatched').length
      if (newEntries) add('new-entries','Nieuwe binnenkomers','warning',`${newEntries} nummers zijn niet gekoppeld aan de vorige editie. Controleer of dit echte nieuwe binnenkomers zijn; ze worden niet als oude posities overgenomen.`)
      else add('new-entries','Nieuwe binnenkomers','ok','Alle nummers zijn gekoppeld aan de vorige editie.')

      const wildcard = wildcardSnap.exists() ? wildcardSnap.data() : {}
      const wildcardYear = Number(wildcard.targetYear)
      if (wildcardYear !== editionYear+1 || wildcard.sourceEditionId !== savedEditionId) add('wildcard','Wildcard volgende jaar','blocker',`Verwacht doeljaar ${editionYear+1} gekoppeld aan deze concepteditie; gevonden doeljaar ${Number.isFinite(wildcardYear)?wildcardYear:'geen jaar'}.`)
      else if (wildcard.open !== true) add('wildcard','Wildcard volgende jaar','warning',`Wildcard ${editionYear+1} is goed gekoppeld, maar inzenden staat momenteel dicht. Dit kan bewust zijn als je de ronde wilt bevriezen.`)
      else add('wildcard','Wildcard volgende jaar','ok',`Wildcard ${editionYear+1} is gekoppeld aan deze lijst en staat open.`)
      if (wildcardReviewPending > 0) add('wildcard-review','Wildcardbeoordeling','warning',`${wildcardReviewPending} inzending(en) wachten op beoordeling. De inzendperiode loopt nog; dit blokkeert de jaarovergang niet.`)
      else if (wildcardReviewPending < 0) add('wildcard-review','Wildcardbeoordeling','ok','De inzendperiode voor de volgende editie loopt nog. Er hoeft vóór de deadline geen wildcardwachtrij beoordeeld te worden.')
      else add('wildcard-review','Wildcardbeoordeling','ok','Er staan geen wildcardinzendingen open voor beoordeling.')

      const genreJob = genreJobSnap.exists() ? genreJobSnap.data() as GenreIndexJob : null
      if (!genreJob || genreJob.editionId !== savedEditionId) add('genres','Genre-indexering','warning','Geen actuele indexering voor deze concepteditie gevonden. Controleer de genrepagina voordat je de markt opent.')
      else if (genreJob.status==='completed' || genreJob.status==='completed-with-errors') {
        const remaining = Math.max(0,Number(genreJob.total||0)-Number(genreJob.cursor||0))
        add('genres','Genre-indexering',remaining===0 && genreJob.errors===0?'ok':'warning',`${Number(genreJob.processed||0).toLocaleString('nl-NL')} / ${Number(genreJob.total||0).toLocaleString('nl-NL')} verwerkt · ${Number(genreJob.errors||0)} fouten · status ${genreJob.status}.`)
      } else add('genres','Genre-indexering','warning',`${Number(genreJob.cursor||0).toLocaleString('nl-NL')} / ${Number(genreJob.total||0).toLocaleString('nl-NL')} verwerkt. Status: ${genreJob.status}. Indexering kan na de jaarovergang doorgaan.`)

      const gameSettings = gameSnap.exists() ? gameSnap.data() : {}
      if (activeEditionId && gameSettings.activeEditionId && gameSettings.activeEditionId !== activeEditionId) add('active-edition','Huidige actieve editie','blocker','De actieve editie in Firebase wijkt af van de editie die de app momenteel toont. Eerst synchroniseren voordat je doorgaat.')
      else add('active-edition','Huidige actieve editie','ok',`Huidige markt blijft ${activeEdition}; de nieuwe lijst wordt pas actief na de bevestigde jaarovergang.`)

      portfolioCount = portfoliosSnap.size
      const archiveId = `${activeEditionId || activeEdition.toLocaleLowerCase('nl-NL').replace(/[^a-z0-9_-]+/g,'-').replace(/^-|-$/g,'')}-archive-v3`
      const byIdentity = new Map<string,Record<string,unknown>>()
      const byPreviousRank = new Map<number,Record<string,unknown>>()
      for (const row of rows) {
        const identity = `${normalize(String(row.title??''))}|${normalize(String(row.artist??''))}`
        if (identity!=='|') byIdentity.set(identity,row)
        const previousRank = Number(row.previousRank)
        if (Number.isInteger(previousRank)&&previousRank>=1&&previousRank<=2000) byPreviousRank.set(previousRank,row)
      }
      let archiveConflicts = 0, invalidPortfolios = 0, invalidHoldings = 0, collisionCount = 0, transactionReadErrors = 0
      for (const portfolioDoc of portfoliosSnap.docs) {
        const portfolioData = portfolioDoc.data()
        const holdings = portfolioData.holdings && typeof portfolioData.holdings==='object' ? Object.values(portfolioData.holdings) as Array<Record<string,unknown>> : []
        if (!Number.isFinite(Number(portfolioData.cash)) || !portfolioData.holdings || typeof portfolioData.holdings!=='object') invalidPortfolios++
        const targetRanks = new Set<number>()
        for (const holding of holdings) {
          if (!Number.isInteger(Number(holding.rank)) || Number(holding.rank)<1 || Number(holding.rank)>2000 || !String(holding.title??'').trim() || !String(holding.artist??'').trim() || !Number.isFinite(Number(holding.price))) invalidHoldings++
          const identity = `${normalize(String(holding.title??''))}|${normalize(String(holding.artist??''))}`
          const next = holding.droppedFromEdition ? byIdentity.get(identity) : byPreviousRank.get(Number(holding.rank)) ?? byIdentity.get(identity)
          if (next) {
            const nextRank = Number(next.rank)
            if (targetRanks.has(nextRank)) collisionCount++
            targetRanks.add(nextRank); carried++
          } else dropped++
        }
        const [historySnap, txSnap] = await Promise.all([
          getDoc(doc(db,'portfolioHistory',portfolioDoc.id,'editions',archiveId)),
          getDocs(firestoreQuery(collection(db,'transactions'),where('playerId','==',portfolioDoc.id))).catch(()=>{ transactionReadErrors++; return null })
        ])
        if (historySnap.exists()) archiveConflicts++
        if (txSnap) transactionCount += txSnap.size
      }
      if (invalidPortfolios || invalidHoldings) add('portfolios','Spelersportefeuilles','blocker',`${invalidPortfolios} portfolio('s) missen een geldig saldo/holdings-object en ${invalidHoldings} positie(s) bevatten ongeldige gegevens.`)
      else add('portfolios','Spelersportefeuilles','ok',`${portfolioCount} portfolio’s gelezen en ${carried+dropped} posities gecontroleerd; saldi en positievelden zijn geldig.`)
      if (collisionCount) add('position-collisions','Herwaardering posities','blocker',`${collisionCount} dubbele doelnotering(en) ontstaan binnen spelersportfolio’s. Niet veilig om door te drukken.`)
      else add('position-collisions','Herwaardering posities','ok',`${carried} posities kunnen worden meegenomen; ${dropped} posities ontbreken in de nieuwe lijst en worden €0 waard.`)
      if (archiveConflicts) add('archive','Historie-archief','blocker',`${archiveConflicts} speler(s) hebben al een archief met dezelfde editie-ID. De jaarovergang zou deze historie overslaan.`)
      else add('archive','Historie-archief','ok','Voor geen enkele speler bestaat al een conflicterend jaararchief.')
      if (transactionReadErrors) add('transactions','Transactiehistorie','blocker',`Transacties konden bij ${transactionReadErrors} portfolio(’s) niet worden gelezen. Controleer Firestore-toegang voordat je doorgaat.`)
      else add('transactions','Transactiehistorie','ok',`${transactionCount.toLocaleString('nl-NL')} transacties uit ${portfolioCount} spelersaccounts zijn leesbaar; de transactieregels blijven behouden.`)

      questionDrafts = questionSnap.size
      if (questionDrafts>0) add('questions','Editiegebonden quizvragen','ok',`${questionDrafts} conceptvragen gevonden. Deze zijn niet publiek totdat je ze goedkeurt.`)
      else add('questions','Editiegebonden quizvragen','warning','Geen editiegebonden conceptvragen gevonden. Dit blokkeert de jaarovergang niet.')
      add('firebase-deploy','Firebase-regels en indexen','warning','De browser kan niet vaststellen of de nieuwste firestore.rules en firestore.indexes.json al in Firebase zijn gepubliceerd. Controleer dit handmatig in Firebase Console.')
      const blockers = items.filter(item=>item.status==='blocker').length
      const warnings = items.filter(item=>item.status==='warning').length
      const result: EditionPreflightResult = { editionId:savedEditionId, checkedAt:Date.now(), items, portfolioCount, carried, dropped, transactionCount, questionDrafts, blockers, warnings }
      setEditionPreflight(result)
      if (!silent) setNotice(blockers ? `Controle afgerond: ${blockers} blokkade(s) en ${warnings} waarschuwing(en). De jaarovergang blijft geblokkeerd.` : `Controle afgerond: geen blokkades, ${warnings} waarschuwing(en).`)
      return result
    } catch (e) {
      const result: EditionPreflightResult = { editionId:savedEditionId, checkedAt:Date.now(), items:[...items,{key:'fatal',label:'Controle kon niet volledig worden uitgevoerd',status:'blocker',detail:errorMessage(e)}], portfolioCount, carried, dropped, transactionCount, questionDrafts, blockers:items.filter(i=>i.status==='blocker').length+1, warnings:items.filter(i=>i.status==='warning').length }
      setEditionPreflight(result)
      if (!silent) setImportError(`Pre-flightcontrole afgebroken: ${errorMessage(e)}`)
      return result
    } finally { setEditionPreflightBusy(false) }
  }

  async function saveImportedEdition() {
    if (!db || !isAdmin || importedTracks.length !== 2000 || !importName.trim()) return
    const matchedRanks = importedTracks.map(t => t.matchRank).filter((rank): rank is number => rank !== null)
    if (new Set(matchedRanks).size !== matchedRanks.length) { setImportError('Eén nummer uit de vorige editie is aan meerdere nieuwe noteringen gekoppeld. Corrigeer de dubbele koppeling voordat je opslaat.'); return }
    setImportBusy(true); setImportError(''); setImportProgress('Voorbereiden…'); setWildcardReviewPending(-1)
    try {
      const editionId = `edition-${Date.now()}`
      await setDoc(doc(db, 'editions', editionId), { name: importName.trim(), trackCount: importedTracks.length, status: 'draft', importedAt: Date.now(), importedBy: user?.uid, sourceFile: importFileName, matchedCount: importedTracks.filter(t=>t.matchRank !== null).length, unmatchedCount: importedTracks.filter(t=>t.matchRank === null).length })
      // 20 documenten van 100 nummers in plaats van 2.000 losse trackdocumenten.
      // Dit houdt de editie ruim onder de Firestore-documentlimiet en maakt laden goedkoop.
      const chunkSize = 100
      for (let offset=0; offset<importedTracks.length; offset+=chunkSize) {
        const items = importedTracks.slice(offset,offset+chunkSize).map(track => ({ rank:track.rank, title:track.title, artist:track.artist, year:track.year, previousRank:track.matchRank, previousPrice:track.matchRank ? 2001-track.matchRank : null, rankHistory:track.rankHistory, matchStatus:track.matchStatus }))
        await setDoc(doc(db, 'editions', editionId, 'trackChunks', String(Math.floor(offset/chunkSize)).padStart(2,'0')), { items, count:items.length })
        setImportProgress(`${Math.min(offset+chunkSize,importedTracks.length).toLocaleString('nl-NL')} / 2.000 nummers opgeslagen…`)
      }
      await setDoc(doc(db, 'editions', editionId), { status:'ready-for-review', completedAt:Date.now() }, { merge:true })
      // Create edition-specific question drafts from this exact imported list. These are
      // objective position questions; they remain private drafts until an admin approves them.
      const editionYear = Number(editionYearFromLabel(importName, String(new Date().getFullYear())))
      let wildcardSetupError = ''
      try {
        await setDoc(doc(db, 'settings', 'wildcard'), {
          targetYear: String(editionYear + 1), open: true,
          sourceEditionId: editionId, sourceEditionName: importName.trim(),
          updatedAt: Date.now(), updatedBy: user?.uid,
        }, { merge: true })
      } catch (wildcardError) {
        wildcardSetupError = errorMessage(wildcardError)
      }
      const fingerprintInput = importedTracks.map(track => `${track.rank}|${track.title}|${track.artist}`).join('\n')
      let fingerprintHash = 2166136261
      for (let i=0; i<fingerprintInput.length; i++) { fingerprintHash ^= fingerprintInput.charCodeAt(i); fingerprintHash = Math.imul(fingerprintHash, 16777619) }
      const listFingerprint = (fingerprintHash >>> 0).toString(16)
      const questionBatch = writeBatch(db)
      const questionSpecs: Array<{ key: string; question: string; target: ImportedTrack; explanation: string; difficulty: 'Makkelijk' | 'Gemiddeld' | 'Moeilijk' }> = []
      ;[1, 2, 3, 10, 25].forEach(rank => {
        const target = importedTracks.find(track => track.rank === rank)
        if (target) questionSpecs.push({ key:`rank-${rank}`, question:`Welk nummer staat in de Top 2000 van ${editionYear} op positie #${rank}?`, target, explanation:`Volgens de geüploade Top 2000-lijst van ${editionYear} staat ${target.title} – ${target.artist} op positie #${rank}.`, difficulty:rank <= 3 ? 'Makkelijk' : 'Gemiddeld' })
      })
      const riser = importedTracks.filter(track => track.matchRank !== null && track.matchRank > track.rank).sort((a,b) => (b.matchRank! - b.rank) - (a.matchRank! - a.rank))[0]
      if (riser) questionSpecs.push({ key:'biggest-riser', question:`Welk nummer maakte in ${editionYear} de grootste stijging ten opzichte van de vorige editie?`, target:riser, explanation:`${riser.title} – ${riser.artist} steeg van #${riser.matchRank} naar #${riser.rank}, een winst van ${riser.matchRank! - riser.rank} plaatsen.`, difficulty:'Moeilijk' })
      const faller = importedTracks.filter(track => track.matchRank !== null && track.matchRank < track.rank).sort((a,b) => (b.rank - b.matchRank!) - (a.rank - a.matchRank!))[0]
      if (faller) questionSpecs.push({ key:'biggest-faller', question:`Welk nummer daalde in ${editionYear} het sterkst ten opzichte van de vorige editie?`, target:faller, explanation:`${faller.title} – ${faller.artist} daalde van #${faller.matchRank} naar #${faller.rank}, een verlies van ${faller.rank - faller.matchRank!} plaatsen.`, difficulty:'Moeilijk' })
      const highestNewEntry = importedTracks.filter(track => track.matchStatus === 'new').sort((a,b) => a.rank-b.rank)[0]
      if (highestNewEntry) questionSpecs.push({ key:'highest-new-entry', question:`Welk nummer is de hoogste nieuwe binnenkomer in de Top 2000 van ${editionYear}?`, target:highestNewEntry, explanation:`${highestNewEntry.title} – ${highestNewEntry.artist} is als nieuwe notering opgenomen op positie #${highestNewEntry.rank}.`, difficulty:'Gemiddeld' })
      const firestore = db
      questionSpecs.forEach(spec => {
        const correct = `${spec.target.title} – ${spec.target.artist}`
        const distractors = importedTracks.filter(track => track.rank !== spec.target.rank).sort((a,b) => Math.abs(a.rank-spec.target.rank)-Math.abs(b.rank-spec.target.rank)).slice(0,3).map(track => `${track.title} – ${track.artist}`)
        const options = [correct, ...distractors].sort((a,b) => a.localeCompare(b, 'nl-NL'))
        questionBatch.set(doc(firestore, 'questionBank', `auto-${editionId}-${spec.key}`), {
          question:spec.question, options, correctAnswer:correct, explanation:spec.explanation,
          category:'Top 2000', difficulty:spec.difficulty, sourceTitle:`Geüploade Top 2000-lijst ${editionYear}`,
          sourceUrl:'https://www.nporadio2.nl/top2000', status:'draft', editionScope:`Editie ${editionYear}`, editionYear,
          editionId, listFingerprint, generatedKey:spec.key, createdAt:serverTimestamp(), updatedAt:serverTimestamp(), schemaVersion:2
        })
      })
      let questionGenerationError = ''
      if (questionSpecs.length) { try { await questionBatch.commit() } catch (questionError) { questionGenerationError = errorMessage(questionError) } }
      setSavedEditionId(editionId)
      setEditionPreflight(null)
      setGenreTargetEditionId(editionId)
      setImportMessage(`Import opgeslagen als concepteditie “${importName.trim()}”. De huidige markt en portefeuilles zijn nog niet gewijzigd. De automatische genre-indexering is gestart. ${wildcardSetupError ? `De wildcard voor ${editionYear + 1} kon niet automatisch worden klaargezet: ${wildcardSetupError}` : `De wildcard voor ${editionYear + 1} staat automatisch klaar.`} ${questionGenerationError ? `De editievragen konden niet worden opgeslagen: ${questionGenerationError}` : `${questionSpecs.length} editiegebonden conceptvragen aangemaakt; deze moeten eerst worden beoordeeld.`}`)
      const importedGenreTracks: Track[] = importedTracks.map(track => ({
        rank:track.rank, title:track.title, artist:track.artist, year:track.year, price:2001-track.rank,
        previousRank:track.matchRank, previousPrice:track.matchRank ? 2001-track.matchRank : null,
        rankHistory:track.rankHistory
      }))
      void prepareGenreIndexing(false, editionId, importedGenreTracks)
      setImportedTracks([])
    } catch (e) { setImportError(errorMessage(e)) }
    finally { setImportBusy(false); setImportProgress('') }
  }

  async function migrateActiveEditionToChunks() {
    if (!db || !isAdmin || !activeEditionId) return
    const ok = window.confirm('De actieve editie omzetten naar 20 compacte documenten? De 2.000 oude trackdocumenten worden pas verwijderd nadat alle nieuwe chunks veilig zijn opgeslagen.')
    if (!ok) return
    setAdminBusy(true); setError(''); setNotice('Actieve editie wordt geoptimaliseerd…')
    try {
      const chunksRef = collection(db, 'editions', activeEditionId, 'trackChunks')
      const [existingChunks, legacy] = await Promise.all([getDocs(chunksRef), getDocs(collection(db, 'editions', activeEditionId, 'tracks'))])
      const chunkCount = existingChunks.docs.reduce((n,d)=>n+Number(d.data().count || (Array.isArray(d.data().items) ? d.data().items.length : 0)),0)
      if (chunkCount === 2000) {
        for (let offset=0; offset<legacy.docs.length; offset+=450) { const batch=writeBatch(db); legacy.docs.slice(offset,offset+450).forEach(d=>batch.delete(d.ref)); await batch.commit() }
        setNotice('Deze editie was al omgezet naar compacte documenten. Eventuele oude restanten zijn opgeruimd.')
        return
      }
      if (legacy.size !== 2000) throw new Error(`Verwachtte 2.000 oude trackdocumenten, maar vond ${legacy.size}; bestaande chunks bevatten ${chunkCount}. Er is niets verwijderd.`)
      const rows = legacy.docs.map(d => d.data())
      for (let offset=0; offset<rows.length; offset+=100) {
        const items = rows.slice(offset,offset+100)
        await setDoc(doc(db, 'editions', activeEditionId, 'trackChunks', String(Math.floor(offset/100)).padStart(2,'0')), { items, count:items.length })
      }
      for (let offset=0; offset<legacy.docs.length; offset+=450) {
        const batch = writeBatch(db)
        legacy.docs.slice(offset,offset+450).forEach(d=>batch.delete(d.ref))
        await batch.commit()
      }
      window.localStorage.removeItem(`top2000-edition-${activeEditionId}-v2`)
      setNotice('Actieve editie geoptimaliseerd: 2.000 losse documenten zijn vervangen door 20 compacte documenten. De volgende laadbeurt gebruikt de zuinige structuur.')
    } catch (e) { setError(`Optimaliseren is niet volledig gelukt: ${errorMessage(e)} Controleer de editie voordat je opnieuw probeert.`) }
    finally { setAdminBusy(false) }
  }

  const rolloverOperationId = (fromId:string,toId:string) => `rollover-${fromId || 'legacy'}-${toId}`.replace(/[^a-zA-Z0-9_-]/g,'-').slice(0,180)

  async function rollbackAnnualRollover(operationId:string) {
    if (!db || !isAdmin || !user) return
    const ok = window.confirm('Noodherstel uitvoeren? De app zet alle portfolio’s terug naar de opgeslagen back-up, verwijdert de door deze jaarovergang aangemaakte archieven en herstelt de vorige actieve editie en spelinstellingen. Transacties worden niet gewijzigd. Bij een afgeronde overgang kan dit alleen zolang er geen nieuwe transacties of portfolio-aanpassingen zijn gedaan.')
    if (!ok) return
    setRolloverRecoveryBusy(true); setImportError(''); setImportProgress('Back-ups controleren…')
    let rollbackStarted=false
    try {
      const opRef=doc(db,'rolloverOperations',operationId)
      const opSnap=await getDoc(opRef)
      if (!opSnap.exists()) throw new Error('De herstelregistratie bestaat niet meer.')
      const op=opSnap.data()
      if (op.status==='rolled-back') throw new Error('Deze jaarovergang is al teruggedraaid.')
      const backupSnap=await getDocs(collection(db,'rolloverOperations',operationId,'portfolioBackups'))
      const expected=Number(op.portfolioCount||0)
      if (!op.backupVerifiedAt && Number(op.processed||0)===0) {
        await setDoc(opRef,{status:'rolled-back',rolledBackAt:Date.now(),rolledBackBy:user.uid,updatedAt:Date.now(),note:'Afgebroken vóórdat live gegevens werden gewijzigd.'},{merge:true})
        setRolloverRecovery(null);setNotice('De afgebroken voorbereiding is veilig afgesloten. Er waren nog geen live gegevens gewijzigd.');return
      }
      if (backupSnap.size!==expected) throw new Error(`Back-up onvolledig: ${backupSnap.size} van ${expected} portfolio’s. Er is niets teruggezet. Controleer eerst de back-up.`)
      if (op.completedAt) {
        for (const backup of backupSnap.docs) {
          const live=await getDoc(doc(db,'portfolios',backup.id))
          const liveData=live.exists()?live.data():{}
          const revaluation=liveData.lastRevaluation
          if (op.rollbackFromCompleted!==true && (!revaluation || revaluation.editionId!==op.toEditionId || Number(liveData.lastPurchase?.at||0)>=Number(op.completedAt||0) || Number(liveData.lastSale?.at||0)>=Number(op.completedAt||0))) throw new Error(`Portfolio ${backup.id} is sinds de jaarovergang gewijzigd. Automatisch terugzetten is geblokkeerd om nieuwe gegevens niet te overschrijven.`)
          const tx=await getDocs(firestoreQuery(collection(db,'transactions'),where('playerId','==',backup.id)))
          if (tx.docs.some(d=>Number(d.data().at||0)>=Number(op.completedAt||0))) throw new Error(`Er zijn al transacties uitgevoerd na de jaarovergang (speler ${backup.id}). Terugzetten zou nieuwe aankopen/verkopen wissen; herstel is daarom geblokkeerd.`)
        }
      }
      await setDoc(opRef,{status:'rolling-back',rollbackFromCompleted:Boolean(op.completedAt),rollbackStartedAt:Date.now(),updatedAt:Date.now(),rollbackBy:user.uid},{merge:true})
      rollbackStarted=true
      await setDoc(doc(db,'settings','game'),{gameEnabled:false,updatedAt:serverTimestamp(),updatedBy:user.uid},{merge:true})
      setGameEnabled(false)
      for (let i=0;i<backupSnap.docs.length;i++) {
        const backupDoc=backupSnap.docs[i]
        const data=backupDoc.data()
        if (!data.portfolio || typeof data.portfolio!=='object') throw new Error(`Back-up van speler ${backupDoc.id} is ongeldig. Herstel is gestopt.`)
        await setDoc(doc(db,'portfolios',backupDoc.id),data.portfolio)
        const archiveRef=doc(db,'portfolioHistory',backupDoc.id,'editions',String(op.archivedEditionId))
        const archiveSnap=await getDoc(archiveRef)
        if (archiveSnap.exists()) await deleteDoc(archiveRef)
        setImportProgress(`Herstel: ${i+1} / ${backupSnap.size} portfolio’s teruggezet…`)
      }
      const systemBackup=await getDoc(doc(db,'rolloverOperations',operationId,'systemBackups','system'))
      if (!systemBackup.exists()) throw new Error('Systeemback-up ontbreekt. Portfolio’s zijn hersteld, maar de editie-/spelinstellingen moeten handmatig gecontroleerd worden.')
      const system=systemBackup.data()
      if (system.gameExists) { await setDoc(doc(db,'settings','game'),system.gameSettings); setGameEnabled(system.gameSettings?.gameEnabled !== false) }
      else { await deleteDoc(doc(db,'settings','game')); setGameEnabled(true) }
      if (system.editionExists) await setDoc(doc(db,'editions',String(op.toEditionId)),system.editionData)
      else await deleteDoc(doc(db,'editions',String(op.toEditionId)))
      setActiveEdition(String(op.fromEdition||activeEdition));setActiveEditionId(String(op.fromEditionId||''));setSavedEditionId(String(op.toEditionId||''));setImportName(String(op.toEdition||importName));setEditionPreflight(null)
      await setDoc(opRef,{status:'rolled-back',rolledBackAt:Date.now(),rolledBackBy:user.uid,updatedAt:Date.now()},{merge:true})
      setRolloverRecovery(null)
      setImportError('')
      setNotice('Jaarovergang volledig teruggedraaid. Portfolio’s, actieve spelinstellingen en concepteditie-status zijn hersteld. Transacties zijn onaangeroerd gebleven.')
      await refreshStandings(true)
    } catch(e) {
      if (rollbackStarted) await setDoc(doc(db,'rolloverOperations',operationId),{status:'rollback-failed',rollbackError:errorMessage(e),updatedAt:Date.now()},{merge:true}).catch(()=>undefined)
      setImportError(`Herstel niet volledig afgerond: ${errorMessage(e)}. Laat het spel uitgeschakeld en voer geen nieuwe jaarovergang uit.`)
      const snap=await getDoc(doc(db,'rolloverOperations',operationId)).catch(()=>null)
      if (snap?.exists()) { const d=snap.data(); setRolloverRecovery({id:operationId,status:String(d.status||'rollback-failed'),fromEdition:String(d.fromEdition||''),toEdition:String(d.toEdition||''),processed:Number(d.processed||0),portfolioCount:Number(d.portfolioCount||0),createdAt:Number(d.createdAt||0)}) }
    } finally { setRolloverRecoveryBusy(false); setImportProgress('') }
  }

  async function runAnnualRollover() {
    if (!db || !isAdmin || !savedEditionId || !user) return
    const freshCheck = await runEditionPreflight(true)
    if (!freshCheck || freshCheck.blockers > 0) {
      setImportError(`Jaarovergang geblokkeerd: de laatste controle vond ${freshCheck?.blockers ?? 1} blokkade(s). Los deze eerst op en voer de controle opnieuw uit.`)
      return
    }
    const confirmed = window.confirm(`ULTRA FAILSAFE · Jaarovergang naar ${importName.trim()}? Eerst worden alle portfolio’s en systeeminstellingen volledig geback-upt en teruggelezen. Pas daarna start de verwerking. Bij een fout blijft het spel uitgeschakeld en kun je de volledige overgang terugdraaien. Bestaande saldi, posities, quizpunten, extra plekken en transacties blijven behouden; ontbrekende nummers worden €0 waard.`)
    if (!confirmed) return
    const resumeGameAfterRollover = gameEnabled
    const operationId=rolloverOperationId(activeEditionId,savedEditionId)
    const opRef=doc(db,'rolloverOperations',operationId)
    setAdminBusy(true); setImportError(''); setImportProgress('Nieuwe editie ophalen…')
    try {
      const existingOp=await getDoc(opRef)
      if (existingOp.exists() && !['rolled-back','completed'].includes(String(existingOp.data().status))) throw new Error('Er bestaat al een onvoltooide jaarovergang. Gebruik eerst Noodherstel om deze volledig terug te draaien.')
      const editionRef = doc(db, 'editions', savedEditionId)
      const editionSnap = await getDoc(editionRef)
      if (!editionSnap.exists() || editionSnap.data().status !== 'ready-for-review') throw new Error('Deze concepteditie is niet klaar voor verwerking.')
      const chunksSnap = await getDocs(collection(db, 'editions', savedEditionId, 'trackChunks'))
      let editionRows: Array<Record<string, unknown>> = []
      if (!chunksSnap.empty) chunksSnap.docs.sort((a,b)=>Number(a.id)-Number(b.id)).forEach(d=>{const items=d.data().items;if(Array.isArray(items)) editionRows.push(...items as Array<Record<string,unknown>>)} )
      else { const legacySnap=await getDocs(collection(db, 'editions', savedEditionId, 'tracks')); editionRows=legacySnap.docs.map(d=>d.data()) }
      if (editionRows.length !== 2000 || new Set(editionRows.map(row=>Number(row.rank))).size!==2000) throw new Error(`De nieuwe editie bevat ${editionRows.length} nummers of dubbele noteringen; verwacht exact 2.000 unieke nummers.`)
      const portfoliosSnap=await getDocs(collection(db,'portfolios'))
      const portfolioDocs=portfoliosSnap.docs
      const archivedEditionId=`${activeEditionId || activeEdition.toLocaleLowerCase('nl-NL').replace(/[^a-z0-9_-]+/g,'-').replace(/^-|-$/g,'')}-archive-v3`
      const firestore = db
      const existingArchives=await Promise.all(portfolioDocs.map(p=>getDoc(doc(firestore,'portfolioHistory',p.id,'editions',archivedEditionId))))
      if (existingArchives.some(s=>s.exists())) throw new Error('Er bestaat al een archief voor deze overgang. Er zijn geen gegevens gewijzigd; controleer de archieven voordat je opnieuw probeert.')
      const oldGameSnap=await getDoc(doc(db,'settings','game'))
      const systemBackup={gameExists:oldGameSnap.exists(),gameSettings:oldGameSnap.exists()?oldGameSnap.data():null,editionExists:editionSnap.exists(),editionData:editionSnap.data()}
      await setDoc(opRef,{operationId,version:1,status:'preparing',fromEdition:activeEdition,toEdition:importName.trim(),fromEditionId:activeEditionId,toEditionId:savedEditionId,archivedEditionId,portfolioCount:portfolioDocs.length,processed:0,carried:0,dropped:0,createdAt:Date.now(),updatedAt:Date.now(),startedBy:user.uid,transactionsAreImmutable:true})
      await setDoc(doc(db,'rolloverOperations',operationId,'systemBackups','system'),systemBackup)
      // Save every full portfolio document before touching any live portfolio.
      for (let offset=0;offset<portfolioDocs.length;offset+=350) {
        const batch=writeBatch(firestore)
        portfolioDocs.slice(offset,offset+350).forEach(p=>batch.set(doc(firestore,'rolloverOperations',operationId,'portfolioBackups',p.id),{portfolio:p.data(),capturedAt:Date.now()}))
        await batch.commit()
      }
      const verifiedBackups=await getDocs(collection(db,'rolloverOperations',operationId,'portfolioBackups'))
      const verifiedSystem=await getDoc(doc(db,'rolloverOperations',operationId,'systemBackups','system'))
      if (verifiedBackups.size!==portfolioDocs.length || !verifiedSystem.exists()) throw new Error(`Back-upcontrole mislukt: ${verifiedBackups.size}/${portfolioDocs.length} portfolio’s teruggelezen. Er is nog niets aan de live portefeuilles gewijzigd.`)
      for (const backup of verifiedBackups.docs) if (!backup.data().portfolio || typeof backup.data().portfolio!=='object') throw new Error(`Back-up van ${backup.id} is ongeldig. Er is nog niets aan de live portefeuilles gewijzigd.`)
      await setDoc(opRef,{status:'backed-up',backupVerifiedAt:Date.now(),updatedAt:Date.now()},{merge:true})
      if (resumeGameAfterRollover) await setDoc(doc(db,'settings','game'),{gameEnabled:false,updatedAt:serverTimestamp(),updatedBy:user.uid},{merge:true})
      await setDoc(opRef,{status:'processing',updatedAt:Date.now()},{merge:true})
      const normalizeTrackIdentity=(value:unknown)=>normalize(String(value??''))
      const nextEditionByIdentity=new Map<string,Record<string,unknown>>()
      const nextEditionByPreviousRank=new Map<number,Record<string,unknown>>()
      for (const row of editionRows) {
        const identity=`${normalizeTrackIdentity(row.title)}|${normalizeTrackIdentity(row.artist)}`
        if (identity!=='|') nextEditionByIdentity.set(identity,row)
        const previousRank=Number(row.previousRank)
        if (Number.isInteger(previousRank)&&previousRank>=1&&previousRank<=2000) nextEditionByPreviousRank.set(previousRank,row)
      }
      const previousYear=editionYearFromLabel(activeEdition,'2025')
      const nextYear=editionYearFromLabel(importName.trim(),String(Number(previousYear)+1))
      let processed=0,carried=0,dropped=0
      for (let index=0;index<portfolioDocs.length;index++) {
        const pdoc=portfolioDocs[index]
        const portfolioRef=doc(db,'portfolios',pdoc.id)
        const historyRef=doc(db,'portfolioHistory',pdoc.id,'editions',archivedEditionId)
        const txSnap=await getDocs(firestoreQuery(collection(db,'transactions'),where('playerId','==',pdoc.id)))
        const archiveState=await runTransaction(db,async transaction=>{
          const [portfolioSnap,historySnap]=await Promise.all([transaction.get(portfolioRef),transaction.get(historyRef)])
          if (!portfolioSnap.exists()) throw new Error(`Portfolio van ${pdoc.id} ontbreekt tijdens verwerking.`)
          if (historySnap.exists()) throw new Error(`Archief van ${pdoc.id} bestaat onverwacht al; stop en gebruik noodherstel.`)
          const p=portfolioSnap.data() as Portfolio
          const oldHoldings=p.holdings??{}
          const totalBefore=p.cash+Object.values(oldHoldings).reduce((sum,h)=>sum+h.price,0)
          const nextHoldings:Record<string,Holding>={}
          let playerDropped=0,playerCarried=0
          for (const [oldKey,oldHolding] of Object.entries(oldHoldings)) {
            const identity=`${normalizeTrackIdentity(oldHolding.title)}|${normalizeTrackIdentity(oldHolding.artist)}`
            const nextTrack=oldHolding.droppedFromEdition?nextEditionByIdentity.get(identity):nextEditionByPreviousRank.get(Number(oldHolding.rank))??nextEditionByIdentity.get(identity)
            if (nextTrack) {
              const nextRank=Number(nextTrack.rank)
              if (!Number.isInteger(nextRank)||nextRank<1||nextRank>2000) throw new Error(`Ongeldige nieuwe notering voor ${oldHolding.title}.`)
              const nextKey=String(nextRank)
              if (nextHoldings[nextKey]) throw new Error(`Dubbele positie na herwaardering: ${oldHolding.title}.`)
              const carriedHolding:Holding={...oldHolding,holdingId:nextKey,rank:nextRank,title:String(nextTrack.title??oldHolding.title),artist:String(nextTrack.artist??oldHolding.artist),year:nextTrack.year==null?oldHolding.year:Number(nextTrack.year),previousRank:oldHolding.rank,price:2001-nextRank,basePrice:2001-nextRank,rankHistory:{...(oldHolding.rankHistory??{}),[previousYear]:oldHolding.rank,[nextYear]:nextRank}}
              delete carriedHolding.droppedFromEdition
              nextHoldings[nextKey]=carriedHolding;playerCarried++
            } else {const droppedKey=`dropped-${oldKey}`;nextHoldings[droppedKey]={...oldHolding,holdingId:droppedKey,price:0,droppedFromEdition:importName.trim()};playerDropped++}
          }
          const totalAfter=p.cash+Object.values(nextHoldings).reduce((sum,h)=>sum+h.price,0)
          transaction.set(historyRef,{editionId:archivedEditionId,editionName:activeEdition,archiveVersion:3,archivedAt:Date.now(),cash:p.cash,holdings:oldHoldings,totalBefore,totalAfter:totalBefore,droppedCount:0,transactionCount:txSnap.size})
          transaction.update(portfolioRef,{cash:p.cash,holdings:nextHoldings,updatedAt:serverTimestamp(),lastRevaluation:{editionId:savedEditionId,at:Date.now(),totalBefore,totalAfter}})
          return {carried:playerCarried,dropped:playerDropped}
        })
        processed++;carried+=archiveState.carried;dropped+=archiveState.dropped
        await setDoc(opRef,{processed,carried,dropped,lastProcessedUid:pdoc.id,updatedAt:Date.now()},{merge:true})
        setImportProgress(`${processed} portefeuilles herwaardeerd · ${index+1} / ${portfolioDocs.length} verwerkt…`)
      }
      await setDoc(editionRef,{status:'active',activatedAt:Date.now(),activatedBy:user.uid},{merge:true})
      await setDoc(doc(db,'settings','game'),{activeEdition:importName.trim(),activeEditionId:savedEditionId,gameEnabled:resumeGameAfterRollover,updatedAt:serverTimestamp(),updatedBy:user.uid},{merge:true})
      await setDoc(opRef,{status:'completed',completedAt:Date.now(),processed,carried,dropped,updatedAt:Date.now()},{merge:true})
      setRolloverRecovery(null)
      setActiveEdition(importName.trim());setActiveEditionId(savedEditionId);setSavedEditionId('')
      setImportMessage(`Nieuwe editie gestart. ${processed} portefeuilles zijn herwaardeerd; ${carried} posities zijn meegenomen en ${dropped} ontbrekende posities zijn op €0 gezet. De volledige voorjaarsback-up is bewaard voor noodherstel. Transacties zijn behouden.`)
      await refreshStandings(true)
    } catch(e) {
      const message=errorMessage(e)
      const currentOperation=await getDoc(opRef).catch(()=>null)
      if (!currentOperation?.exists() || currentOperation.data().status!=='completed') await setDoc(opRef,{status:'failed',failure:message,updatedAt:Date.now()},{merge:true}).catch(()=>undefined)
      const failedSnap=await getDoc(opRef).catch(()=>null)
      if (failedSnap?.exists()) {const d=failedSnap.data();setRolloverRecovery({id:operationId,status:String(d.status||'failed'),fromEdition:String(d.fromEdition||activeEdition),toEdition:String(d.toEdition||importName),processed:Number(d.processed||0),portfolioCount:Number(d.portfolioCount||0),createdAt:Number(d.createdAt||0)})}
      setImportError(`${message} Controleer de herstelstatus voordat je opnieuw probeert. Start geen nieuwe jaarovergang zolang deze registratie niet is opgelost.`)
    } finally {setAdminBusy(false);setImportProgress('')}
  }

  async function resetSinglePlayer() {
    if (!db || !isAdmin || !resetTargetUid) return
    const target = adminPlayers.find(p => p.uid === resetTargetUid)
    if (!target) return
    const ok = window.confirm(`Volledige spelreset voor ${target.displayName}? Account en profiel blijven bestaan; saldo, aankopen, transacties en portfoliohistorie worden gewist.`)
    if (!ok) return
    setResetBusy(true); setError(''); setNotice('')
    try {
      await setDoc(doc(db, 'portfolios', resetTargetUid), { cash: STARTING_CAPITAL, holdings: {}, createdAt: serverTimestamp(), updatedAt: serverTimestamp(), lastPurchase: null, lastSale: null, lastRevaluation: null })
      await updateDoc(doc(db, 'players', resetTargetUid), { isBlocked: false, updatedAt: serverTimestamp() })
      const txSnap = await getDocs(firestoreQuery(collection(db, 'transactions'), where('playerId', '==', resetTargetUid)))
      for (let i=0;i<txSnap.docs.length;i+=400) { const batch=writeBatch(db); txSnap.docs.slice(i,i+400).forEach(d=>batch.delete(d.ref)); await batch.commit() }
      const historySnap = await getDocs(collection(db, 'portfolioHistory', resetTargetUid, 'editions'))
      for (const editionDoc of historySnap.docs) { const archivedTx = await getDocs(collection(db, 'portfolioHistory', resetTargetUid, 'editions', editionDoc.id, 'transactions')); for (let i=0;i<archivedTx.docs.length;i+=400) { const batch=writeBatch(db); archivedTx.docs.slice(i,i+400).forEach(d=>batch.delete(d.ref)); await batch.commit() } }
      for (let i=0;i<historySnap.docs.length;i+=400) { const batch=writeBatch(db); historySnap.docs.slice(i,i+400).forEach(d=>batch.delete(d.ref)); await batch.commit() }
      await deleteDoc(doc(db, 'playerPresence', resetTargetUid))
      setNotice(`${target.displayName} is gereset naar 10.000 punten. Account en spelersprofiel zijn behouden.`)
    } catch (e) { setError(`Accountreset niet volledig afgerond: ${errorMessage(e)} Controleer de gegevens voordat je opnieuw probeert.`) }
    finally { setResetBusy(false) }
  }

  async function resetAllPlayerPoints() {
    if (!db || !isAdmin) return
    const ok = window.confirm('Weet je het zeker? Alle spelers krijgen 10.000 punten. Alle nummers worden uit de portfolio’s gehaald en de transactielijst wordt leeggemaakt. Accounts, deelnemers en Top 2000-edities blijven bestaan. Dit kan niet automatisch ongedaan worden gemaakt.')
    if (!ok) return
    setResetBusy(true); setError(''); setNotice('')
    try {
      const portfoliosSnap = await getDocs(collection(db, 'portfolios'))
      for (let i=0;i<portfoliosSnap.docs.length;i+=400) {
        const batch = writeBatch(db)
        portfoliosSnap.docs.slice(i,i+400).forEach(d => batch.update(d.ref, { cash:STARTING_CAPITAL, holdings:{}, lastPurchase:null, lastSale:null, lastRevaluation:null, updatedAt:serverTimestamp() }))
        await batch.commit()
      }
      const transactionsSnap = await getDocs(collection(db, 'transactions'))
      for (let i=0;i<transactionsSnap.docs.length;i+=400) {
        const batch = writeBatch(db)
        transactionsSnap.docs.slice(i,i+400).forEach(d => batch.delete(d.ref))
        await batch.commit()
      }
      setNotice(`Reset voltooid: ${portfoliosSnap.size} spelers hebben weer 10.000 punten. Accounts en editiegeschiedenis zijn behouden.`)
    } catch (e) { setError(`Reset niet volledig afgerond: ${errorMessage(e)} Controleer de portefeuilles voordat je opnieuw probeert.`) }
    finally { setResetBusy(false) }
  }

  async function exportGenreDatabase() {
    if (!db || !isAdmin || genreExportBusy) return
    setGenreExportBusy(true)
    setGenreExportMessage('')
    setGenreExportError('')
    try {
      // Read-only export: do not write to Firestore or touch the indexing queue.
      const [bucketSnapshot, jobSnapshot, mappingSnapshot] = await Promise.all([
        getDocs(collection(db, 'genreIndexBuckets')),
        getDoc(doc(db, 'genreIndexJobs', 'current')),
        getDoc(doc(db, 'settings', 'genreTagMappings'))
      ])
      const buckets = bucketSnapshot.docs
        .map(bucketDoc => ({ id: bucketDoc.id, data: bucketDoc.data() }))
        .sort((a, b) => a.id.localeCompare(b.id, 'en'))
      const entryCount = buckets.reduce((total, bucket) => {
        const items = bucket.data.items
        return total + (items && typeof items === 'object' ? Object.keys(items).length : 0)
      }, 0)
      const tagMappings = mappingSnapshot.exists() && mappingSnapshot.data().mappings && typeof mappingSnapshot.data().mappings === 'object'
        ? mappingSnapshot.data().mappings as Record<string, string>
        : {}
      const exportData = {
        exportType: 'top2000-genre-index',
        exportVersion: 2,
        exportedAt: new Date().toISOString(),
        source: 'Firestore',
        readOnly: true,
        summary: {
          bucketCount: buckets.length,
          entryCount,
          tagMappingCount: Object.keys(tagMappings).length,
          hasIndexingJob: jobSnapshot.exists()
        },
        buckets,
        tagMappings,
        indexingJob: jobSnapshot.exists() ? jobSnapshot.data() : null
      }
      const json = JSON.stringify(exportData, null, 2)
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `top2000-genre-index-export-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setGenreExportMessage(`Export aangemaakt: ${entryCount.toLocaleString('nl-NL')} genre-items in ${buckets.length} buckets en ${Object.keys(tagMappings).length} eigen tagkoppelingen${jobSnapshot.exists() ? ', inclusief indexeringsstatus' : ''}.`)
    } catch (e) {
      setGenreExportError(errorMessage(e))
    } finally {
      setGenreExportBusy(false)
    }
  }

  type GameSettingsUpdate = {
    gameEnabled?: boolean
    startupPhaseEnabled?: boolean
    seasonPricingOverride?: SeasonPricingOverride
    purchasePercentActive?: number
    purchasePercentFinalMonth?: number
    purchasePercentOffSeason?: number
    offSeasonThroughDecemberDay?: number
    activeEdition?: string
    quizEnabled?: boolean
  }

  async function saveGameSettings(next: GameSettingsUpdate) {
    if (!db || !isAdmin) return
    setAdminBusy(true); setError('')
    const nextGameEnabled = next.gameEnabled ?? gameEnabled
    const nextQuizEnabled = next.quizEnabled ?? quizEnabled
    const nextStartupPhaseEnabled = next.startupPhaseEnabled ?? startupPhaseEnabled
    const nextSeasonOverride = next.seasonPricingOverride ?? seasonPricingOverride
    const nextPercentages: PurchasePercentages = {
      active: normalizePurchasePercent(next.purchasePercentActive ?? purchasePercentages.active),
      finalMonth: normalizePurchasePercent(next.purchasePercentFinalMonth ?? purchasePercentages.finalMonth),
      offSeason: normalizePurchasePercent(next.purchasePercentOffSeason ?? purchasePercentages.offSeason),
    }
    const nextEdition = next.activeEdition ?? activeEdition
    const nextDecemberCutoff = Math.max(14, Math.min(31, Math.floor(next.offSeasonThroughDecemberDay ?? offSeasonThroughDecemberDay) || 14))
    try {
      await setDoc(doc(db, 'settings', 'game'), {
        gameEnabled: nextGameEnabled,
        quizEnabled: nextQuizEnabled,
        startupPhaseEnabled: nextStartupPhaseEnabled,
        seasonPricingOverride: nextSeasonOverride,
        purchasePercentActive: nextPercentages.active,
        purchasePercentFinalMonth: nextPercentages.finalMonth,
        purchasePercentOffSeason: nextPercentages.offSeason,
        offSeasonThroughDecemberDay: nextDecemberCutoff,
        activeEdition: nextEdition,
        updatedAt: serverTimestamp(),
        updatedBy: user?.uid,
      }, { merge: true })
      setGameEnabled(nextGameEnabled)
      setQuizEnabled(nextQuizEnabled)
      setStartupPhaseEnabled(nextStartupPhaseEnabled)
      setSeasonPricingOverride(nextSeasonOverride)
      setPurchasePercentages(nextPercentages)
      setPurchasePercentDraft({ active: String(nextPercentages.active), finalMonth: String(nextPercentages.finalMonth), offSeason: String(nextPercentages.offSeason) })
      setOffSeasonThroughDecemberDay(nextDecemberCutoff)
      setOffSeasonThroughDecemberDayDraft(String(nextDecemberCutoff))
      setActiveEdition(nextEdition)
      setNotice('Spelinstellingen opgeslagen.')
    } catch (e) { setError(errorMessage(e)) }
    finally { setAdminBusy(false) }
  }



  function finishGuide() {
    if (user) window.localStorage.setItem(`top2000-guide-v21.7.22-${user.uid}`, 'seen')
    setShowWelcomeGuide(false)
  }

  async function togglePlayerTestFlag(player: {uid:string;isTestAccount:boolean;displayName:string}) {
    if (!db || !isAdmin) return
    setAdminBusy(true)
    try {
      const next = !player.isTestAccount
      await Promise.all([
        updateDoc(doc(db, 'players', player.uid), { isTestAccount: next, updatedAt: serverTimestamp() }),
        updateDoc(doc(db, 'publicProfiles', player.uid), { isTestAccount: next, updatedAt: serverTimestamp() }),
      ])
      if (next) await deleteDoc(doc(db, 'playerPresence', player.uid)).catch(() => undefined)
      setStandings(current => current.filter(row => row.uid !== player.uid || !next))
      writeJsonCache('top2000-standings-v2', standings.filter(row => row.uid !== player.uid || !next))
      setNotice(`${player.displayName}: ${next ? 'verborgen als testaccount' : 'weer zichtbaar als deelnemer'}.`)
    } catch (e) { setError(errorMessage(e)) }
    finally { setAdminBusy(false) }
  }

  async function togglePlayerBlock(player: {uid:string;isBlocked:boolean;displayName:string}) {
    if (!db || !isAdmin) return
    setAdminBusy(true)
    try { await updateDoc(doc(db, 'players', player.uid), { isBlocked: !player.isBlocked, updatedAt: serverTimestamp() }); setNotice(`${player.displayName} ${player.isBlocked ? 'weer toegelaten' : 'geblokkeerd'}.`) }
    catch (e) { setError(errorMessage(e)) }
    finally { setAdminBusy(false) }
  }

  function addToPlaylist(track: Track) {
    setPlaylist(current => current.some(item => item.rank === track.rank) ? current : [...current, track])
    setNotice(`${track.title} toegevoegd aan de wachtrij.`)
  }

  function removeFromPlaylist(rank: number) { setPlaylist(current => current.filter(item => item.rank !== rank)) }

  function playNextFromPlaylist() {
    const next = playlist[0]
    if (!next) return
    if (playingPreview?.track) setPlaylistHistory(current => [...current.slice(-49), playingPreview.track])
    setPlaylist(current => current.filter(item => item.rank !== next.rank))
    void playTrackPreview(next)
  }

  function playPreviousFromPlaylist() {
    const previous = playlistHistory[playlistHistory.length - 1]
    if (!previous) return
    if (playingPreview?.track && playingPreview.track.rank !== previous.rank) setPlaylist(current => current.some(item => item.rank === playingPreview.track.rank) ? current : [playingPreview.track, ...current])
    setPlaylistHistory(current => current.slice(0, -1))
    void playTrackPreview(previous)
  }

  playNextRef.current = playNextFromPlaylist

  function movePlaylistItem(rank: number, direction: -1 | 1) {
    setPlaylist(current => { const index = current.findIndex(item => item.rank === rank); const target = index + direction; if (index < 0 || target < 0 || target >= current.length) return current; const copy = [...current]; [copy[index], copy[target]] = [copy[target], copy[index]]; return copy })
  }

  async function playTrackPreview(track: Track) {
    setPreviewLoadingRank(track.rank)
    setPlayingPreview(null)
    setYoutubeChoices([])
    setYoutubeError('')
    try {
      const cacheKey = `top2000-youtube-${track.rank}-${normalize(track.title)}-${normalize(track.artist)}`
      const cached = window.localStorage.getItem(cacheKey)
      if (cached) {
        const saved = JSON.parse(cached) as {videoId:string;title:string;channelTitle:string}
        // Keep the cached choice as a quick first attempt; the player error handler
        // clears it and searches for alternatives if YouTube rejects the embed.
        setPlayingPreview({track, videoId:saved.videoId, videoTitle:saved.title, channelTitle:saved.channelTitle})
        return
      }
      const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY as string | undefined
      if (!apiKey) throw new Error('De volledige muziekspeler is nog niet geconfigureerd. Voeg VITE_YOUTUBE_API_KEY toe aan de Vercel-omgevingsvariabelen.')
      const searchTerm = `${track.title} ${track.artist} official audio`
      const endpoint = new URL('https://www.googleapis.com/youtube/v3/search')
      endpoint.search = new URLSearchParams({part:'snippet',type:'video',q:searchTerm,maxResults:'10',videoEmbeddable:'true',videoSyndicated:'true',key:apiKey}).toString()
      const response = await fetch(endpoint.toString())
      const data = await response.json()
      if (!response.ok) throw new Error(data?.error?.message || 'YouTube zoeken is niet gelukt.')
      const choices = (data.items ?? []).map((item:any) => ({videoId:item.id?.videoId,title:item.snippet?.title || 'YouTube-video',channelTitle:item.snippet?.channelTitle || 'YouTube'})).filter((item:any) => item.videoId)
      if (!choices.length) throw new Error('Geen insluitbare volledige video gevonden. Probeer later opnieuw of controleer de YouTube-zoekresultaten.')
      setYoutubeChoices(choices)
      const first = choices[0]
      const selected = {videoId:first.videoId,title:first.title,channelTitle:first.channelTitle}
      try { window.localStorage.setItem(cacheKey, JSON.stringify(selected)) } catch { /* opslag kan geblokkeerd zijn */ }
      setPlayingPreview({track, videoId:selected.videoId, videoTitle:selected.title, channelTitle:selected.channelTitle})
    } catch (e) {
      setYoutubeError(e instanceof Error ? e.message : 'De muziek kon niet worden geladen.')
    } finally { setPreviewLoadingRank(null) }
  }

  function selectYoutubeVideo(choice: {videoId:string;title:string;channelTitle:string}) {
    if (!playingPreview) return
    const cacheKey = `top2000-youtube-${playingPreview.track.rank}-${normalize(playingPreview.track.title)}-${normalize(playingPreview.track.artist)}`
    window.localStorage.setItem(cacheKey, JSON.stringify(choice))
    setPlayingPreview({...playingPreview,...choice})
  }

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file || !user) return
    setPhotoBusy(true); setError('')
    try {
      const photoData = await compressProfilePhoto(file)
      await saveProfilePhoto(user.uid, photoData)
    } catch (e) { setError(errorMessage(e)) }
    finally { setPhotoBusy(false); event.target.value = '' }
  }

  if (loading || busy && !user) return <div className="screen-center"><div className="loader"/><span>Even afstemmen op de Top 2000…</span></div>

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="/" aria-label="Top2000 Platenbeurs"><img className="brand-logo" src="/top2000-logo.png" alt="NPO Radio 2 Top 2000"/><span className="brand-caption">PLATENBEURS</span></a>
      <div className="topbar-right">{user && <button className={`topbar-badges ${activeTab==='badges'?'active':''}`} onClick={()=>setActiveTab('badges')}><Sparkles size={16}/> <span>Badges</span><b>{unlockedBadges.length}</b></button>}<span className="season-pill"><span className={marketOpen ? "live-dot" : "live-dot closed-dot"}/> {activeEdition.toUpperCase()} · {!gameEnabled ? "SPEL UIT" : startupPhaseEnabled ? "OPSTARTFASE · 100%" : `${seasonStatus.label.toUpperCase()} · ${currentPurchasePercent}%`}</span>{user && <><div className="help-wrap"><button className="icon-button" onClick={() => setShowWelcomeGuide(v=>!v)} title="Rondleiding / speluitleg" aria-expanded={showWelcomeGuide}><CircleHelp size={17}/></button>{showWelcomeGuide && <GuideModal step={guideStep} onClose={()=>setShowWelcomeGuide(false)} onBack={()=>{const next=Math.max(0,guideStep-1);setGuideStep(next);if(next<8)setActiveTab((['overview','market','collection','forecast','wildcard','badges','players','history'] as const)[next])}} onNext={()=>{const next=Math.min(9,guideStep+1);setGuideStep(next);if(next<8)setActiveTab((['overview','market','collection','forecast','wildcard','badges','players','history'] as const)[next])}} onFinish={finishGuide}/>}</div><div className="menu-wrap"><button className="icon-button menu-trigger" onClick={()=>setMenuOpen(v=>!v)} aria-label="Menu" aria-expanded={menuOpen}><Menu size={21}/></button>{menuOpen && <><button className="menu-dismiss" aria-label="Menu sluiten" onClick={()=>setMenuOpen(false)}/><div className="account-menu"><div className="menu-profile"><Avatar profile={profile}/><span><strong>{profile?.displayName || "Speler"}</strong><small>Account en spelinstellingen</small></span></div><button onClick={()=>{setGuideStep(0);setShowWelcomeGuide(true);setMenuOpen(false)}}><CircleHelp size={16}/> Speluitleg en introductie</button><button onClick={()=>void installPwaFromMenu()}><Download size={16}/> {pwaInstalled ? 'App is geïnstalleerd' : 'App installeren'}</button><button onClick={()=>{setAccountOpen(true);setMenuOpen(false)}}><UserRound size={16}/> Account beheren</button>{isAdmin && <button onClick={()=>{setActiveTab("admin");setMenuOpen(false)}}><ShieldCheck size={16}/> Beheer</button>}<button onClick={()=>{setShowPasswordSetup(true);setMenuOpen(false);setPassword('');setConfirmPassword('');setError('')}}><Settings size={16}/> Wachtwoord wijzigen</button><button className="menu-logout" onClick={()=>void logout()}><LogOut size={16}/> Uitloggen</button></div></>}</div></>}</div>
    </header>

    {showPwaHelp && <div className="pwa-help-backdrop" role="presentation" onClick={()=>setShowPwaHelp(false)}><section className="pwa-help-modal panel" role="dialog" aria-modal="true" aria-labelledby="pwa-help-title" onClick={event=>event.stopPropagation()}><div className="panel-heading"><div><div className="eyebrow">TOP2000 PLATENBEURS</div><h2 id="pwa-help-title">Speel verder als app.</h2></div><button className="icon-button" onClick={()=>setShowPwaHelp(false)} aria-label="Sluiten"><X size={17}/></button></div><p className="muted">Zet Top2000 Platenbeurs op je beginscherm. Daarna open je het rechtstreeks vanaf je telefoon, zonder eerst een browsertabblad te zoeken.</p>{pwaInstalled ? <div className="notice import-notice">De app is al op dit apparaat geïnstalleerd.</div> : pwaInstallPrompt ? <button className="primary-button" onClick={()=>void installPwaFromAdmin()}>Installeer app <Download size={16}/></button> : <><div className="panel-subsection"><h3>Android</h3><ol className="admin-setup-steps"><li>Open deze website in Chrome.</li><li>Tik op de drie puntjes rechtsboven.</li><li>Kies ‘App installeren’ of ‘Toevoegen aan startscherm’.</li><li>Bevestig de installatie.</li></ol></div><div className="panel-subsection"><h3>iPhone en iPad</h3><ol className="admin-setup-steps"><li>Open deze website in Safari.</li><li>Tik op de knop Delen.</li><li>Kies ‘Zet op beginscherm’ en tik op ‘Voeg toe’.</li></ol></div><p className="muted">Gebruik je een andere browser? Kijk dan in het browsermenu of ‘Installeren’ of ‘Toevoegen aan beginscherm’ beschikbaar is.</p></>}{pwaInstallMessage && <p className="muted">{pwaInstallMessage}</p>}</section></div>}

    {!firebaseConfigured ? <main className="setup-wrap"><div className="setup-card"><div className="eyebrow"><ShieldCheck size={15}/> TECHNISCHE INSTELLING</div><h1>De basis staat.<br/><em>Firebase moet nog worden gekoppeld.</em></h1><p>De applicatie is klaar om met je Firebase-project te verbinden. Vul de zes Firebase-waarden in bij de omgevingsvariabelen van Vercel. Je vindt ze in Firebase onder Projectinstellingen → Algemeen → Je apps → SDK-configuratie.</p><div className="code-note">VITE_FIREBASE_API_KEY<br/>VITE_FIREBASE_AUTH_DOMAIN<br/>VITE_FIREBASE_PROJECT_ID<br/>VITE_FIREBASE_STORAGE_BUCKET<br/>VITE_FIREBASE_MESSAGING_SENDER_ID<br/>VITE_FIREBASE_APP_ID</div><p className="muted">Gebruik de waarden uit de Firebase Web SDK-configuratie. Geen service-accountbestand of private key.</p></div></main>
    : !user ? <main className="login-layout">
      <section className="hero-panel"><div className="hero-glow"/><div className="hero-content"><div className="eyebrow"><Sparkles size={14}/> HET MUZIEKJAAR ALS BELEGGING</div><h1>Jouw smaak.<br/><em>Jouw portfolio.</em><br/>Jouw Top 2000.</h1><p>Koop de klassiekers, volg hun koers en ontdek wie van je vrienden de beste muzikale belegger is.</p><div className="hero-bottom"><div className="sound-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><span>2.000 nummers · Eén gezamenlijke ranglijst</span></div></div><div className="hero-vertical">NPO RADIO 2 · TOP 2000</div></section>
      <section className="login-panel"><div className="login-card"><div className="eyebrow">WELKOM BIJ DE TOP 2000</div><h2>{loginMode === 'register' ? 'Maak je account.' : 'Speel mee.'}</h2><p className="muted">Gebruik een e-mailadres dat je zelf kunt openen. Je hebt geen Google- of Outlook-account nodig.</p>
        {!isEmailLink() && <div className="login-mode-switch"><button type="button" className={loginMode==='login'?'selected':''} onClick={()=>{setLoginMode('login');setError('');setNotice('')}}>Inloggen</button><button type="button" className={loginMode==='register'?'selected':''} onClick={()=>{setLoginMode('register');setError('');setNotice('')}}>Account maken</button></div>}
        {isEmailLink() ? <form onSubmit={handleFinishLogin} className="login-form"><label htmlFor="email">E-mailadres</label><input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="jij@voorbeeld.nl" autoComplete="email" required/><button className="primary-button" type="submit" disabled={busy}>{busy ? 'Even geduld…' : 'Inloggen afronden'} <ArrowUpRight size={17}/></button></form> : <form onSubmit={handlePasswordAuth} className="login-form"><label htmlFor="email">E-mailadres</label><input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="jij@voorbeeld.nl" autoComplete="email" required/><label htmlFor="password">Wachtwoord</label><input id="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Minimaal 6 tekens" autoComplete={loginMode==='register'?'new-password':'current-password'} minLength={6} required/>{loginMode==='register' && <><label htmlFor="confirm-password">Herhaal wachtwoord</label><input id="confirm-password" type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="Wachtwoord opnieuw" autoComplete="new-password" minLength={6} required/><div className="password-security-note"><ShieldCheck size={16}/><span>Je wachtwoord wordt via Firebase Authentication beveiligd opgeslagen als hash, niet als leesbare tekst. Gebruik bij voorkeur een uniek wachtwoord dat je niet op andere websites gebruikt. Kies iets sterks dat je zelf goed kunt onthouden.</span></div></>}<button className="primary-button" type="submit" disabled={busy}>{busy ? 'Even geduld…' : loginMode==='register' ? 'Account aanmaken' : 'Inloggen'} <ArrowUpRight size={17}/></button></form>}
        {loginMode==='login' && !isEmailLink() && <div className="login-extra-actions"><button type="button" className="text-action" onClick={()=>void handlePasswordReset()}>Wachtwoord vergeten?</button></div>}
        {notice && <div className="notice success">{notice}</div>}{error && <div className="notice error">{error}</div>}
        <div className="login-foot"><ShieldCheck size={15}/><span>Je gebruikt een eigen wachtwoord voor deze game. Dit is niet het wachtwoord van je e-mailaccount.</span></div>
        <p className="login-contact">Vragen, suggesties of werkt er iets niet? Mail <a href="mailto:roykienhuis@hotmail.com">roykienhuis@hotmail.com</a>.</p>
      </div><div className="login-legal">ALLEEN VOOR DE VRIENDENGROEP <span>•</span> GEEN ECHT GELD</div></section>
    </main>
    : needsName ? <main className="setup-wrap"><div className="setup-card"><div className="eyebrow"><Music2 size={15}/> BIJNA KLAAR</div><h1>Hoe mogen we<br/><em>je noemen?</em></h1><p>Deze naam wordt zichtbaar voor de andere spelers op de ranglijst. Je e-mailadres blijft privé.</p><form className="login-form" onSubmit={handleName}><label htmlFor="playername">Spelersnaam</label><input id="playername" value={name} onChange={e => setName(e.target.value)} placeholder="Bijvoorbeeld: VinylViking" minLength={2} maxLength={24} required/><button className="primary-button" disabled={busy}>Account aanmaken <ArrowUpRight size={17}/></button></form>{error && <div className="notice error">{error}</div>}</div></main>
    : <main className={`dashboard ${playingPreview || youtubeError ? 'has-player-dock' : ''} ${playerMinimized ? 'player-minimized' : ''}`}>
      <section className="welcome-row"><div><div className="eyebrow">PERSOONLIJK OVERZICHT</div><h1>Welkom, <em>{profile?.displayName ?? 'speler'}.</em></h1><p className="muted">{gameEnabled ? 'Stel je muzikale portfolio samen. De markt is het hele jaar open.' : 'Het spel staat tijdelijk uit; je kunt wel muziek blijven luisteren.'}</p></div><div className="account-chip profile-chip"><button className="avatar-button" onClick={() => photoInput.current?.click()} title="Profielfoto toevoegen of wijzigen"><Avatar profile={profile}/><span className="camera-badge"><Camera size={12}/></span></button><span>{profile?.displayName}<small>{photoBusy ? 'Foto verwerken…' : 'Profielfoto wijzigen'}</small><span className="profile-badge-strip">{unlockedBadges.slice().sort((a,b)=>({legendary:5,epic:4,rare:3,uncommon:2,common:1}[b.rarity]-{legendary:5,epic:4,rare:3,uncommon:2,common:1}[a.rarity])).slice(0,4).map(b=><i key={b.id} title={b.name}>{b.icon}</i>)}<button onClick={()=>setActiveTab('badges')}>Bekijk alle</button></span></span><input ref={photoInput} type="file" accept="image/*" className="visually-hidden" onChange={handlePhotoChange}/></div></section>
      {error && <div className="notice error global-notice">{error}</div>}
      {marketNotice && <div className="notice success global-notice"><Check size={15}/>{marketNotice}</div>}
      {marketError && <div className="notice error global-notice"><AlertTriangle size={15}/>{marketError}</div>}
      <nav className="app-tabs" aria-label="Hoofdnavigatie">
        <button className={activeTab === 'overview' ? 'app-tab active' : 'app-tab'} onClick={() => setActiveTab('overview')}><Wallet size={16}/> Overzicht</button>
        <button className={activeTab === 'market' ? 'app-tab active' : 'app-tab'} onClick={() => setActiveTab('market')}><ShoppingCart size={16}/> Nummer kopen <span className="tab-count">2.000</span></button>
        <button className={activeTab === 'collection' ? 'app-tab active' : 'app-tab'} onClick={() => setActiveTab('collection')}><Disc3 size={16}/> Mijn platenkast <span className="tab-count">{holdingList.length}</span></button>
        <button className={activeTab === 'forecast' ? 'app-tab active' : 'app-tab'} onClick={() => setActiveTab('forecast')}><TrendingUp size={16}/> Prognose</button>
        <button className={activeTab === 'wildcard' ? 'app-tab active' : 'app-tab'} onClick={() => setActiveTab('wildcard')}><Sparkles size={16}/> Wildcard</button>
        <button className={activeTab === 'players' ? 'app-tab active' : 'app-tab'} onClick={() => setActiveTab('players')}><Users size={16}/> Deelnemers <span className="tab-count">{standings.length}</span></button><button className={activeTab === 'history' ? 'app-tab active' : 'app-tab'} onClick={() => setActiveTab('history')}><Disc3 size={16}/> Mijn transacties</button><button className={activeTab === 'admin' ? 'app-tab active' : 'app-tab'} onClick={() => setActiveTab('admin')}><ShieldCheck size={16}/> Beheer</button>
      </nav>
      {activeTab === 'overview' ? <>
        <section className="stats-grid"><div className="stat-card main-stat"><div className="stat-label"><Wallet size={16}/> TOTAAL VERMOGEN</div><div className="stat-value">{money(totalWealth).replace(' pt','')} <small>pt</small></div><div className="stat-foot"><span className="neutral-tag">CASH + POSITIEWAARDE</span><span>Cash + actuele posities</span></div></div><div className="stat-card"><div className="stat-label"><Wallet size={16}/> VRIJ SALDO</div><div className="stat-value">{money(cash).replace(' pt','')} <small>pt</small></div><div className="stat-foot">Beschikbaar om te beleggen</div></div><div className="stat-card"><div className="stat-label"><Disc3 size={16}/> POSITIES</div><div className="stat-value">{holdingList.length} <small>nummers</small></div><div className="stat-foot">Actuele positiewaarde: {money(invested)} · maximaal {portfolioCapacity}</div></div></section>

        {portfolio?.lastRevaluation && <section className="panel performance-panel"><div><div className="eyebrow">LAATSTE JAAROVERGANG</div><h3>Jaarresultaat</h3><p className="muted">Vermogen vóór en na herwaardering van de Top 2000.</p></div><div className="performance-values"><div><small>Voor herwaardering</small><strong>{money(portfolio.lastRevaluation.totalBefore)}</strong></div><div><small>Na herwaardering</small><strong>{money(portfolio.lastRevaluation.totalAfter)}</strong></div><div className={portfolio.lastRevaluation.totalAfter>=portfolio.lastRevaluation.totalBefore?'performance-positive':'performance-negative'}><small>Resultaat</small><strong>{portfolio.lastRevaluation.totalAfter>=portfolio.lastRevaluation.totalBefore?'+':''}{money(portfolio.lastRevaluation.totalAfter-portfolio.lastRevaluation.totalBefore)}</strong><small>{portfolio.lastRevaluation.totalBefore>0?`${((portfolio.lastRevaluation.totalAfter-portfolio.lastRevaluation.totalBefore)/portfolio.lastRevaluation.totalBefore*100).toFixed(1).replace('.',',')}%`:''}</small></div></div></section>}
        <section className="overview-carousel panel">
          <div className="overview-carousel-head"><div><div className="eyebrow">JOUW DASHBOARD</div><h3>In één oogopslag</h3></div><div className="carousel-controls"><button className="carousel-arrow" onClick={()=>setOverviewSlide(v=>(v+2)%3)} aria-label="Vorige kaart"><ChevronDown size={17}/></button><span>{overviewSlide+1} / 3</span><button className="carousel-arrow next" onClick={()=>setOverviewSlide(v=>(v+1)%3)} aria-label="Volgende kaart"><ChevronDown size={17}/></button></div></div>
          <div className="overview-carousel-window"><div className="overview-carousel-track" style={{transform:`translateX(-${overviewSlide*100}%)`}}>
            <article className="overview-slide"><div className="eyebrow">JOUW SELECTIE</div><div className="overview-slide-title"><h3>In je portfolio</h3><span className="track-count">{holdingList.length} posities</span></div>{holdingList.length ? <div className="overview-compact-holdings">{holdingList.slice(0,5).map(h=><div className="compact-holding" key={h.holdingId || h.rank}><Artwork title={h.title} artist={h.artist}/><span><strong>{h.title}</strong><small>{h.artist}</small></span><b>{money(h.price)}</b></div>)}</div> : <div className="chart-empty">Je portfolio is nog leeg. Koop je eerste nummer via de markt.</div>}{holdingList.length>5 && <p className="chart-disclaimer">En nog {holdingList.length-5} andere nummers in je collectie.</p>}</article>
            <article className="overview-slide"><div className="eyebrow">HISTORISCHE ONTWIKKELING</div><div className="overview-slide-title"><h3>Vermogen per editie</h3><span className="track-count">{portfolioHistory.length} jaarovergangen</span></div>{portfolioHistory.length>0 ? <><div className="portfolio-chart compact-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={portfolioHistory}><defs><linearGradient id="portfolioFillCompact" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e53d46" stopOpacity={0.28}/><stop offset="100%" stopColor="#e53d46" stopOpacity={0.02}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.08)"/><XAxis dataKey="name" stroke="#9aa1af" tick={{fontSize:10}}/><YAxis stroke="#9aa1af" tick={{fontSize:10}}/><Tooltip formatter={(value:number)=>[money(value),'Vermogen']} contentStyle={{background:'#171a22',border:'1px solid rgba(255,255,255,.12)',borderRadius:10}}/><Area type="monotone" dataKey="value" stroke="#e53d46" strokeWidth={2.5} fill="url(#portfolioFillCompact)"/></AreaChart></ResponsiveContainer></div><p className="chart-disclaimer">Je huidige vermogen staat bovenaan. De grafiek toont alleen afgeronde jaarovergangen.</p></> : <div className="chart-empty">Nog geen echte jaarovergangen vastgelegd. Je historische vermogen verschijnt hier na de eerste definitieve uitslag.</div>}</article>
            <article className="overview-slide"><div className="eyebrow">GROEPSOVERZICHT</div><div className="overview-slide-title"><h3>Hoe gaat het met de anderen?</h3><span className="track-count">{standings.length} spelers</span></div><div className="mini-standings">{standings.slice(0,5).map((player,index)=><button className="standing-row" key={player.uid} onClick={()=>setSelectedPlayer(player)}><span className="standing-place">{index+1}</span><Avatar profile={{displayName:player.profile.displayName,email:null,photoData:player.profile.photoData}}/><span className="standing-name">{player.profile.displayName}{player.uid===user.uid?' (jij)':''}</span><strong>{Object.keys(player.portfolio.holdings??{}).length} nummers</strong><ArrowUpRight size={14}/></button>)}{playersLoading && <p className="muted">Deelnemers laden…</p>}{!playersLoading && standings.length===0 && <p className="muted">Er zijn nog geen andere deelnemers zichtbaar.</p>}</div><button className="text-action" onClick={()=>setActiveTab('players')}>Bekijk alle deelnemers <ArrowUpRight size={14}/></button></article>
          </div></div>
          <div className="carousel-dots">{[0,1,2].map(i=><button key={i} className={overviewSlide===i?'active':''} onClick={()=>setOverviewSlide(i)} aria-label={`Toon kaart ${i+1}`}/>)}</div>
        </section>
        <section className="panel record-shelf-panel"><div className="panel-heading"><div><div className="eyebrow">JOUW MUZIEKCOLLECTIE</div><h3>Mijn platenkast</h3><p className="muted">Je verzameling groeit met ieder nummer dat je koopt.</p></div><span className="track-count">{holdingList.length} / {portfolioCapacity} platen</span></div>{holdingList.length ? <><div className="record-shelf">{holdingList.slice(0,6).map(h=><button className="shelf-record shelf-record-button" key={h.holdingId || h.rank} title={`Speel ${h.title} – ${h.artist}`} onClick={()=>void playTrackPreview({...h,price:h.price})}><div className="shelf-sleeve"><Artwork title={h.title} artist={h.artist}/><span className="sleeve-shine"/><span className="shelf-play"><Play size={18} fill="currentColor"/></span></div><strong>{h.title}</strong><small>{h.artist}</small></button>)}</div><button className="text-action shelf-view-all" onClick={()=>setActiveTab('collection')}>Bekijk volledige platenkast <ArrowUpRight size={14}/></button></> : <div className="shelf-empty"><Disc3 size={27}/><span>Je platenkast is nog leeg. Koop nummers om je collectie op te bouwen.</span><button className="text-action" onClick={()=>setActiveTab('market')}>Ontdek de markt <ArrowUpRight size={14}/></button></div>}</section>
        <section className="panel chart-panel"><div className="panel-heading"><div><div className="eyebrow">PORTFOLIO-ANALYSE</div><h3>Verdeling van je beleggingen</h3></div><span className="track-count">Actuele positiewaarde</span></div>{holdingList.length ? <div className="allocation-list">{[...holdingList].sort((a,b)=>b.price-a.price).slice(0,8).map(item => <div className="allocation-row" key={item.holdingId || item.rank}><span>{item.droppedFromEdition ? 'Niet in nieuwe lijst' : `#${item.rank}`} · {item.title}</span><div className="allocation-track"><i style={{width: `${invested ? item.price / invested * 100 : 0}%`}}/></div><strong>{money(item.price)}</strong></div>)}</div> : <div className="chart-empty">Koop nummers om de verdeling van je portfolio te zien.</div>}<p className="chart-disclaimer">Een historische vermogensgrafiek verschijnt zodra de eerste jaarlijkse herwaardering is opgeslagen. Er wordt nu geen rendement verzonnen.</p></section>
      </> : activeTab === 'forecast' ? <Suspense fallback={<section className="panel forecast-panel"><div className="chart-empty">Historische Top 2000-data laden…</div></section>}><ForecastPanel holdings={holdingList} tracks={marketTracks} activeEdition={activeEdition} activeEditionId={activeEditionId} cash={cash}/></Suspense> : activeTab === 'wildcard' ? <WildcardPanel db={db} playerId={user.uid} activeEdition={wildcardReferenceEditionName || activeEdition} targetYear={String(wildcardTargetYear)} tracks={wildcardReferenceLoadedId === wildcardReferenceEditionId && wildcardReferenceTracks.length === 2000 ? wildcardReferenceTracks : marketTracks} referenceReady={!wildcardReferenceEditionId || wildcardReferenceLoadedId === wildcardReferenceEditionId} submissionsOpen={wildcardSubmissionsOpen}/> : activeTab === 'collection' ? <><section className="panel collection-panel"><div className="panel-heading"><div><div className="eyebrow">JOUW MUZIEKCOLLECTIE</div><h2>Mijn platenkast</h2><p className="muted">Je volledige verzameling. Speel een nummer af of beheer je positie rechtstreeks vanuit deze lijst.</p></div><span className="track-count">{holdingList.length} / {portfolioCapacity} platen</span></div><div className="collection-toolbar"><label className="search-box"><Search size={16}/><input value={collectionQuery} onChange={e=>setCollectionQuery(e.target.value)} placeholder="Zoek in je platenkast…" aria-label="Zoek in je platenkast"/></label><span className="muted">{holdingList.filter(h=>`${h.title} ${h.artist}`.toLocaleLowerCase('nl-NL').includes(collectionQuery.toLocaleLowerCase('nl-NL'))).length} resultaten</span></div>{holdingList.length ? <div className="collection-grid">{holdingList.filter(h=>`${h.title} ${h.artist}`.toLocaleLowerCase('nl-NL').includes(collectionQuery.toLocaleLowerCase('nl-NL'))).map(h=><article className="collection-card" key={h.holdingId || h.rank}><div className="collection-cover"><Artwork title={h.title} artist={h.artist}/><button className="collection-play" onClick={()=>void playTrackPreview({...h,price:h.price})} title={`Speel ${h.title} af`}><Play size={17} fill="currentColor"/></button></div><div className="collection-meta"><strong>{h.title}</strong><small>{h.artist}</small><small>{h.droppedFromEdition ? 'Niet in nieuwe lijst' : `Notering #${h.rank}`} · {money(h.price)}</small></div><div className="collection-actions"><button className="buy-button collection-play-text" onClick={()=>void playTrackPreview({...h,price:h.price})} disabled={previewLoadingRank===h.rank}>{previewLoadingRank===h.rank?'Laden…':'Afspelen'}</button><button className="sell-button" onClick={()=>addToPlaylist({...h,price:h.price})}><ListPlus size={14}/> Wachtrij</button><button className="sell-button" onClick={()=>setPendingSale(h)} disabled={!gameEnabled || !marketOpen || sellingRank!==null}>Verkoop</button></div></article>)}</div> : <div className="chart-empty">Je platenkast is nog leeg. Koop nummers via de markt om je collectie te vullen.</div>}{holdingList.length>0 && holdingList.filter(h=>`${h.title} ${h.artist}`.toLocaleLowerCase('nl-NL').includes(collectionQuery.toLocaleLowerCase('nl-NL'))).length===0 && <div className="chart-empty">Geen nummers gevonden voor “{collectionQuery}”.</div>}</section>{portfolioHistory.length>0 && <section className="panel archive-collection-panel"><div className="panel-heading"><div><div className="eyebrow">PERSOONLIJKE GESCHIEDENIS</div><h2>Platenkasten van eerdere jaren</h2><p className="muted">Je oude portefeuilles blijven bewaard. Ze veranderen niet meer en tellen niet mee voor je huidige ranglijst.</p></div><span className="track-count">{portfolioHistory.length} edities</span></div><div className="archive-edition-tabs"><button className={!selectedArchiveEdition?'active':''} onClick={()=>setSelectedArchiveEdition('')}>Kies een editie…</button>{portfolioHistory.map(item=><button key={item.id} className={selectedArchiveEdition===item.id?'active':''} onClick={()=>setSelectedArchiveEdition(item.id)}>{item.name}</button>)}</div>{selectedArchiveEdition && (()=>{const archive=portfolioHistory.find(item=>item.id===selectedArchiveEdition);if(!archive)return null;return <>{archive.archiveVersion<2 && <div className="notice import-notice">Dit archief is aangemaakt met een oudere jaarovergang. De toenmalige versie kon posities herwaarderen; behandel de getoonde kast daarom als historisch overzicht, niet als gegarandeerde eindstand.</div>}<div className="archive-collection-summary"><span><small>Eindvermogen</small><strong>{money(archive.value)}</strong></span><span><small>Vrij saldo</small><strong>{money(archive.cash)}</strong></span><span><small>Platen</small><strong>{archive.holdings.length}</strong></span><span><small>Transacties</small><strong>{archive.transactionCount}</strong></span></div>{archive.holdings.length?<div className="collection-grid">{[...archive.holdings].sort((a,b)=>a.rank-b.rank).map(h=><article className="collection-card archive-track-card" key={`${archive.id}-${h.rank}`}><div className="collection-cover"><Artwork title={h.title} artist={h.artist}/></div><div className="collection-meta"><strong>{h.title}</strong><small>{h.artist}</small><small>Afgesloten notering #{h.rank} · {money(h.price)}</small></div><div className="collection-actions"><button className="sell-button" onClick={()=>void playTrackPreview({...h,price:h.price})}>Afspelen</button><button className="sell-button" onClick={()=>addToPlaylist({...h,price:h.price})}>Wachtrij</button></div></article>)}</div>:<div className="chart-empty">Deze editie is afgesloten met een lege platenkast.</div>}</>})()}</section>}</>  : activeTab === 'badges' ? <section className="panel badges-panel">
        <div className="panel-heading">
          <div>
            <div className="eyebrow"><Sparkles size={14}/> PRESTATIES & MUZIEKVERZAMELING</div>
            <h2>{badgeView==='all' ? 'Je totale trofeeënkast.' : selectedBadgeEdition ? `${selectedBadgeEdition.name} · badges` : 'Jouw trofeeënkast.'}</h2>
            <p className="muted">Bekijk wat je dit jaar hebt verdiend, wat in eerdere edities is behaald en hoeveel unieke badges je inmiddels hebt verzameld.</p>
          </div>
          <span className="track-count">{displayUnlockedBadgeCount} / 100 verdiend</span>
        </div>
        <div className="badge-history-summary">
          <div><small>DIT JAAR</small><strong>{currentUnlockedBadges.length} / 100</strong><span>{editionYearFromLabel(activeEdition,'huidig')}</span></div>
          <div><small>ALLE JAREN</small><strong>{unlockedBadges.length} / 100</strong><span>Unieke badges verzameld</span></div>
          <div><small>AFGERONDE EDITIES</small><strong>{badgeEditionResults.length}</strong><span>Historische platenkasten</span></div>
        </div>
        <div className="badge-edition-tabs" aria-label="Badgegeschiedenis">
          <button className={badgeView==='current'?'active':''} onClick={()=>setBadgeView('current')}>Huidige editie · {editionYearFromLabel(activeEdition,'huidig')}</button>
          <button className={badgeView==='all'?'active':''} onClick={()=>setBadgeView('all')}>Alle jaren · {unlockedBadges.length}</button>
          {badgeEditionResults.map(edition=><button key={edition.id} className={badgeView===edition.id?'active':''} onClick={()=>setBadgeView(edition.id)}>{edition.year}</button>)}
        </div>
        {selectedBadgeEdition && selectedBadgeEdition.archiveVersion < 3 && <div className="notice import-notice">Deze oudere jaaropname is minder volledig. De toenmalige jaarovergang kon posities herwaarderen; de badge-uitkomst is daarom een reconstructie, geen gegarandeerde exacte eindstand.</div>}
        <div className="badge-progress"><span style={{width:`${displayUnlockedBadgeCount}%`}}/></div>
        <div className="badge-rarity-legend"><span><i className="rarity-common"/> Gewoon</span><span><i className="rarity-uncommon"/> Ongewoon</span><span><i className="rarity-rare"/> Zeldzaam</span><span><i className="rarity-epic"/> Episch</span><span><i className="rarity-legendary"/> Legendarisch</span></div>
        {['Artiesten','Genres','Beleggen','Historie','Jaarlijks','Roast','Collectie','Sociaal','Wildcard','Geheim'].map(category=><div className="badge-category" key={category}>
          <div className="badge-category-head"><h3>{category}</h3><span>{displayBadgeResults.filter(b=>b.category===category&&b.unlocked).length} / {displayBadgeResults.filter(b=>b.category===category).length}</span></div>
          <div className="badge-grid">{displayBadgeResults.filter(b=>b.category===category).map(b=><article className={`achievement-badge ${b.unlocked?'is-unlocked':'is-locked'} rarity-${b.rarity}`} key={b.id} tabIndex={0} title={`${b.description} · Criterium: ${b.requirement}`}>
            <div className="achievement-medallion"><span>{b.icon}</span><small>{b.id.slice(-3)}</small></div>
            <div className="achievement-copy"><strong>{b.name}</strong><small>{b.description}</small><em>{b.unlocked?'VERDIEND':b.requirement}</em></div>
            <span className="achievement-rarity">{({common:'GEWOON',uncommon:'ONGEWOON',rare:'ZELDZAAM',epic:'EPISCH',legendary:'LEGENDARISCH'} as Record<string,string>)[b.rarity]}</span>
            <div className="badge-tracks" role="tooltip"><strong>{b.unlocked?'Hier komt het door':'Wat moet je doen?'}</strong><em className="badge-criterion">{b.requirement}</em>{b.tracks.length>0 && <><small className="badge-track-count">{b.tracks.length} bijdragende nummers</small>{b.tracks.slice(0,10).map(t=><span key={t.rank}>{t.title} · {t.artist}{b.category==='Genres' ? ` (${t.genres.slice(0,2).join(', ')})` : ''}</span>)}{b.tracks.length>10 && <small>+ {b.tracks.length-10} meer</small>}</>}</div>
          </article>)}</div>
        </div>)}
        <p className="chart-disclaimer">Oude edities worden berekend met de bewaarde eind-platenkasten en transacties tussen de jaarovergangen. De huidige automatische badgecontrole ondersteunt 39 van de 100 criteria; diverse sociale, wildcard-, wekelijkse en historische badges zijn nog niet geïmplementeerd. Een badge die vóór de jaarafsluiting werd verdiend maar daarna alweer verloren ging, is zonder eerdere registratie niet achteraf te bewijzen. Badges leveren geen punten op.</p>
      </section>: activeTab === 'players' ? <section className="panel players-panel"><div className="panel-heading"><div><div className="eyebrow">DE VRIENDENGROEP</div><h2>Deelnemers</h2><p className="muted">Bekijk wie er meedoet en open een portfolio.</p></div><div className="panel-heading-actions"><span className="track-count">{standings.length} spelers</span><button className="sell-button" onClick={()=>void refreshStandings()} disabled={playersLoading}>Ververs</button></div></div><div className="live-presence-panel"><div className="live-presence-heading"><strong><i/> Nu online</strong><span>{liveListeners.length} {liveListeners.length===1?'speler':'spelers'}</span></div>{liveListeners.length ? <div className="live-presence-list">{liveListeners.map(person=><div className="live-presence-person" key={person.uid} title={person.trackTitle ? `Luistert naar ${person.trackTitle} – ${person.artist}` : `${person.displayName} is online`}><Avatar profile={{displayName:person.displayName,email:null,photoData:person.photoData}}/><strong>{person.displayName}{person.uid===user.uid?' (jij)':''}</strong><small className="live-person-activity">{person.trackTitle ? `Luistert naar ${person.trackTitle} – ${person.artist}` : person.page === 'market' ? 'Bekijkt de markt' : person.page === 'players' ? 'Bekijkt de deelnemers' : person.page === 'collection' ? 'In de platenkast' : person.page === 'badges' ? 'Bekijk badges' : person.page === 'history' ? 'Bekijk transacties' : person.page === 'wildcard' ? 'Maakt een wildcardvoorspelling' : person.page === 'overview' ? 'Op het overzicht' : 'Online'}</small><i className={person.trackTitle?'is-listening':''}/></div>)}</div> : <p className="muted">Er zijn momenteel geen andere spelers online.</p>}</div>{playersLoading ? <div className="chart-empty">Deelnemers laden…</div> : standings.length ? <div className="players-table">{standings.map((player,index) => { const playerHoldings = Object.values(player.portfolio.holdings ?? {}) as Holding[]; const playerInvested = playerHoldings.reduce((n,h)=>n+h.price,0); const wealth = player.portfolio.cash + playerInvested; return <button className="player-card-row" key={player.uid} onClick={() => setSelectedPlayer(player)}><span className="standing-place">{index+1}</span><span className="participant-avatar-tone" style={{'--player-tone':playerTone(player.uid)} as React.CSSProperties}><Avatar profile={{displayName:player.profile.displayName,email:null,photoData:player.profile.photoData}}/></span><span className="player-card-name"><strong>{player.profile.displayName}{player.uid === user.uid ? ' (jij)' : ''}</strong><small>{playerHoldings.length} posities · {money(player.portfolio.cash)} vrij</small>{liveListeners.find(x=>x.uid===player.uid)?.trackTitle && <small className="participant-listening-track">Luistert naar: {liveListeners.find(x=>x.uid===player.uid)!.trackTitle} – {liveListeners.find(x=>x.uid===player.uid)!.artist}</small>}</span>{liveListeners.find(x=>x.uid===player.uid)?.trackTitle && <span className="participant-listening-tag"><i/> Luistert</span>}<span className="player-card-value"><strong>{money(wealth)}</strong><small>Actuele waarde</small></span><ArrowUpRight size={17}/></button>})}</div> : <div className="chart-empty">Nog geen deelnemers gevonden. Deel de website met je groep.</div>}</section> : activeTab === 'history' ? <section className="panel players-panel"><div className="panel-heading"><div><div className="eyebrow">PERSOONLIJK TRANSACTIELOG</div><h2>Mijn transacties</h2><p className="muted">Je aankopen en verkopen, nieuwste bovenaan.</p></div><span className="track-count">{myTransactions.length} transacties</span></div><div className="admin-transactions">{myTransactions.length ? myTransactions.map(t=><div className="admin-transaction-row" key={t.id}><Artwork title={t.title} artist={t.artist}/><span className={t.type==='buy'?'transaction-buy':'transaction-sell'}>{t.type==='buy'?'KOOP':'VERKOOP'}</span><div><strong>{t.title}</strong><small>{t.artist} · #{t.rank}</small></div><strong>{money(t.amount)}</strong><small>{new Date(t.at).toLocaleString('nl-NL')}</small></div>) : <div className="chart-empty">Je hebt nog geen nummers gekocht of verkocht.</div>}</div></section> : activeTab === 'admin' && !isAdmin ? <section className="panel admin-panel admin-setup-panel"><div className="eyebrow"><ShieldCheck size={14}/> BEHEERDERSINSTELLING</div><h2>Beheer is nog niet geactiveerd.</h2><p className="muted">Je account heeft momenteel geen beheerrechten. Maak één keer een admin-document aan in Firebase. Daarna verschijnt het volledige dashboard hier.</p><div className="admin-uid-box"><span>Jouw Firebase gebruikers-ID (UID)</span><code>{user.uid}</code><button className="sell-button" onClick={() => { void navigator.clipboard?.writeText(user.uid); setNotice('UID gekopieerd.') }}>Kopieer UID</button></div><ol className="admin-setup-steps"><li>Open Firebase Console → Firestore Database → Data.</li><li>Maak een collectie <code>admins</code> (als die nog niet bestaat).</li><li>Maak een document met exact bovenstaande UID als document-ID.</li><li>Voeg veld <code>enabled</code> toe met type <code>boolean</code> en waarde <code>true</code>.</li><li>Ververs deze pagina. De beheerrechten worden automatisch opnieuw gecontroleerd bij opnieuw inloggen.</li></ol><p className="chart-disclaimer">Dit scherm is alleen een uitleg. Je kunt jezelf niet vanuit de app beheerder maken.</p></section> : activeTab === 'admin' && isAdmin ? <section className="panel admin-panel"><div className="panel-heading"><div><div className="eyebrow">SPELBEHEER</div><h2>Beheerdersdashboard</h2><p className="muted">Alle onderdelen van het spel, de jaargangen, inzendingen en muziekdata op één plek.</p></div><span className="neutral-tag">ADMIN</span></div><div className="admin-tabs admin-tabs-organized" role="tablist"><div className="admin-tab-group"><small>DEELNEMERS</small><button className={adminSection==='players'?'app-tab active':'app-tab'} onClick={()=>setAdminSection('players')}>Spelers</button><button className={adminSection==='wildcards'?'app-tab active':'app-tab'} onClick={()=>setAdminSection('wildcards')}>Wildcards</button></div><div className="admin-tab-group"><small>SPELBEHEER</small><button className={adminSection==='game'?'app-tab active':'app-tab'} onClick={()=>setAdminSection('game')}>Spel & markt</button><button className={adminSection==='edition'?'app-tab active':'app-tab'} onClick={()=>setAdminSection('edition')}>Edities</button><button className={adminSection==='maintenance'?'app-tab active':'app-tab'} onClick={()=>setAdminSection('maintenance')}>Onderhoud</button></div><div className="admin-tab-group"><small>MUZIEKDATA</small><button className={adminSection==='genres'?'app-tab active':'app-tab'} onClick={()=>setAdminSection('genres')}>Genres</button><button className={adminSection==='questions'?'app-tab active':'app-tab'} onClick={()=>setAdminSection('questions')}>Vragenbank</button></div><div className="admin-tab-group"><small>SYSTEEM</small><button className={adminSection==='export'?'app-tab active':'app-tab'} onClick={()=>setAdminSection('export')}>Export</button><button className={adminSection==='pwa'?'app-tab active':'app-tab'} onClick={()=>setAdminSection('pwa')}>Installaties</button></div></div>{adminSection==='game' && <><div className="admin-settings">
  <section className="admin-settings-group"><div className="admin-settings-heading"><strong>Spelstatus</strong><small>Hoofdschakelaar en opstartfase</small></div>
  <div className="admin-setting-card">
    <div><strong>Spel actief</strong><p className="muted">De hoofdschakelaar voor aankopen en verkopen. Staat het spel uit, dan zijn transacties voor iedereen geblokkeerd. Muziek luisteren en portfolio’s bekijken blijven mogelijk.</p></div>
    <button className={gameEnabled ? 'buy-button' : 'buy-button danger-button'} disabled={adminBusy} onClick={() => void saveGameSettings({gameEnabled:!gameEnabled})}>{gameEnabled ? 'Spel uitschakelen' : 'Spel inschakelen'}</button>
  </div>
  <div className="admin-setting-card">
    <div><strong>Wekelijkse Top 2000 Quiz</strong><p className="muted">De quizknop blijft voor alle spelers verborgen totdat je deze hier activeert. De quizserver vereist de Vercel-variabelen FIREBASE_SERVICE_ACCOUNT_JSON, VITE_FIREBASE_PROJECT_ID en VITE_FIREBASE_API_KEY. Activeer de quiz pas nadat deze zijn ingesteld.</p><small>{quizEnabled ? 'Quiz zichtbaar buiten de kooppagina.' : 'Quiz uitgeschakeld en geen quizverzoeken bij het inloggen.'}</small></div>
    <button className={quizEnabled ? 'buy-button danger-button' : 'buy-button'} disabled={adminBusy} onClick={() => void saveGameSettings({quizEnabled:!quizEnabled})}>{quizEnabled ? 'Quiz uitschakelen' : 'Quiz inschakelen'}</button>
  </div>
  <div className="admin-setting-card season-setting-card">
    <div><strong>Opstartfase actief</strong><p className="muted">Tijdens de opstartfase koopt iedereen tegen de basisprijs: 100%. Er geldt geen seizoentoeslag. Zet deze schakelaar uit wanneer de eerste fase voorbij is.</p><small>{startupPhaseEnabled ? 'Actief · alle aankopen zijn 100% van de basisprijs' : 'Uit · het ingestelde seizoenspercentage geldt'}</small></div>
    <button className={startupPhaseEnabled ? 'buy-button' : 'sell-button'} disabled={adminBusy} onClick={() => void saveGameSettings({startupPhaseEnabled:!startupPhaseEnabled})}>{startupPhaseEnabled ? 'Opstartfase beëindigen' : 'Opstartfase heropenen'}</button>
  </div>
  </section><section className="admin-settings-group season-group"><div className="admin-settings-heading"><strong>Seizoensregeling</strong><small>Kalender en aankoopprijzen</small></div>
  <div className="admin-setting-card season-setting-card">
    <div><strong>Seizoensregeling</strong><p className="muted">{seasonStatus.description} De kalender bepaalt alleen welk aankooppercentage geldt. De markt sluit niet vanwege het seizoen.</p><small>Huidige fase: {seasonStatus.label} · huidig aankooppercentage: {currentPurchasePercent}%</small></div>
    <div className="admin-edition"><select value={seasonPricingOverride} onChange={e=>void saveGameSettings({seasonPricingOverride:e.target.value as SeasonPricingOverride})} disabled={adminBusy} aria-label="Seizoensregeling"><option value="auto">Automatische kalender</option><option value="active">Actief seizoen (vanaf decembergrens t/m januari)</option><option value="final-month">Laatste handelsmaand (februari)</option><option value="off-season">Buiten seizoen (handmatige override)</option></select></div>
  </div>
  <div className="admin-setting-card season-percent-settings">
    <div><strong>Aankooppercentages per periode</strong><p className="muted">100% is de normale basisprijs. Hogere percentages verhogen de koopprijs. Stel hier de toeslag in die na de opstartfase geldt. Waarden zijn hele percentages van 100 t/m 500.</p></div>
    <div className="season-percent-grid">
      <label><span>December – januari</span><input type="number" min={100} max={500} step={1} value={purchasePercentDraft.active} onChange={e=>setPurchasePercentDraft(current=>({...current,active:e.target.value}))} aria-label="Aankooppercentage december en januari"/></label>
      <label><span>Februari</span><input type="number" min={100} max={500} step={1} value={purchasePercentDraft.finalMonth} onChange={e=>setPurchasePercentDraft(current=>({...current,finalMonth:e.target.value}))} aria-label="Aankooppercentage februari"/></label>
      <label><span>Maart – november</span><input type="number" min={100} max={500} step={1} value={purchasePercentDraft.offSeason} onChange={e=>setPurchasePercentDraft(current=>({...current,offSeason:e.target.value}))} aria-label="Aankooppercentage maart tot en met november"/></label>
    </div>
    <div className="admin-setting-card season-cutoff-setting"><div><strong>Verlengde buiten-seizoenperiode in december</strong><p className="muted">De buiten-seizoentoeslag loopt minimaal t/m 14 december. Vanaf de volgende dag geldt het actieve seizoen; deze grens kun je later verlengen.</p></div><div className="admin-edition season-cutoff-input"><label htmlFor="off-season-december-day">Laatste dag met toeslag</label><div><input id="off-season-december-day" type="number" min="14" max="31" step="1" value={offSeasonThroughDecemberDayDraft} onChange={e=>setOffSeasonThroughDecemberDayDraft(e.target.value)}/><span>december</span></div><button className="buy-button" disabled={adminBusy || !/^\d+$/.test(offSeasonThroughDecemberDayDraft) || Number(offSeasonThroughDecemberDayDraft)<14 || Number(offSeasonThroughDecemberDayDraft)>31} onClick={()=>void saveGameSettings({offSeasonThroughDecemberDay:Number(offSeasonThroughDecemberDayDraft)})}>Periode opslaan</button></div></div>
    <div className="season-percent-actions"><button className="buy-button" disabled={adminBusy || !Object.values(purchasePercentDraft).every(value=>/^\d+$/.test(value) && Number(value)>=100 && Number(value)<=500)} onClick={()=>void saveGameSettings({purchasePercentActive:Number(purchasePercentDraft.active),purchasePercentFinalMonth:Number(purchasePercentDraft.finalMonth),purchasePercentOffSeason:Number(purchasePercentDraft.offSeason)})}>Percentages opslaan</button></div>
  </div>
  </section></div></>}{adminSection==='genres' && <>
  <div className="genre-admin-intro">
    <div><div className="eyebrow">MUZIEKDATA · KWALITEITSCONTROLE</div><h3>Genre-index en correcties</h3><p className="muted">MusicBrainz wordt eerst geraadpleegd, daarna TheAudioDB en als derde fallback Wikipedia. Wikipedia wordt alleen gebruikt wanneer de eerste twee bronnen geen bruikbaar genre opleveren en er op de gevonden pagina een expliciet genreveld beschikbaar is. Daarna volgt pas de bestaande indeling. Handmatige correcties blijven altijd leidend. Chosic heeft geen stabiele officiële openbare API en Spotify is geen betrouwbare gratis bulkbron voor dit project.</p></div>
    <span className="neutral-tag">32 DATABASEBUCKETS</span>
  </div>
  <div className="genre-stats-grid">
    <div><strong>{activeGenreStats.musicbrainz}</strong><small>Genres uit MusicBrainz</small></div>
    <div><strong>{activeGenreStats.theaudiodb}</strong><small>Automatisch via TheAudioDB</small></div>
    <div><strong>{activeGenreStats.wikipedia}</strong><small>Fallback via Wikipedia</small></div>
    <div><strong>{activeGenreStats.curated}</strong><small>Bestaande indeling</small></div>
    <div><strong>{activeGenreStats.manual}</strong><small>Handmatige correcties</small></div>
    <div><strong>{activeGenreStats.missing}</strong><small>Nog geen indexrecord</small></div>
    <div><strong>{activeGenreStats.unknown}</strong><small>Geen bruikbaar genre</small></div>
    <div><strong>{activeGenreStats.noMatch}</strong><small>Geen opname gevonden</small></div>
    <div><strong>{activeGenreStats.errors}</strong><small>Technische fouten</small></div>
  </div>
  <div className="genre-index-controls">
    <label><span>Te controleren Top 2000-lijst</span><select value={genreTargetEditionId || '__active__'} onChange={e=>{setGenreTargetEditionId(e.target.value);setGenreAdminPage(0)}}><option value="__active__">Actieve lijst · {activeEdition}</option>{editionHistory.filter(ed=>ed.id!==activeEditionId).map(ed=><option key={ed.id} value={ed.id}>{ed.name} · {ed.status}</option>)}</select></label>
    <div className="genre-index-actions">
      <button className="primary-button" disabled={genreAdminBusy || genreIndexLoading || genreEditorLoading || genreWorkerRunning} onClick={()=>void (genreIndexJob && genreIndexJob.editionId === selectedGenreEditionId && ['ready','paused','running'].includes(genreIndexJob.status) && genreIndexJob.cursor < genreIndexJob.total ? runGenreIndexQueue() : prepareGenreIndexing(false))}>{genreAdminBusy ? 'Voorbereiden…' : genreWorkerRunning ? 'Indexeren…' : genreIndexJob && genreIndexJob.editionId === selectedGenreEditionId && ['ready','paused','running'].includes(genreIndexJob.status) && genreIndexJob.cursor < genreIndexJob.total ? 'Hervat indexering' : 'Indexeer nieuwe nummers'} <ArrowUpRight size={15}/></button>
      <button className="sell-button" disabled={genreAdminBusy || genreIndexLoading || genreEditorLoading || genreWorkerRunning || hasResumableGenreJob || retryableGenreCount===0} onClick={()=>void prepareGenreIndexing(true)}>Probeer fouten / geen match opnieuw ({retryableGenreCount})</button>
      <button className="sell-button" disabled={genreAdminBusy || genreIndexLoading || genreEditorLoading || genreWorkerRunning || hasResumableGenreJob || (activeGenreStats.unknown+activeGenreStats.missing+activeGenreStats.noMatch+activeGenreStats.errors+audioDbRetryCount)===0} onClick={()=>void prepareGenreFallback()}>Vul ontbrekende genres automatisch aan via de databronnen ({activeGenreStats.unknown+activeGenreStats.missing+activeGenreStats.noMatch+activeGenreStats.errors+audioDbRetryCount})</button>
      <button className="sell-button" disabled={genreAdminBusy || genreIndexLoading || genreEditorLoading || genreWorkerRunning || hasResumableGenreJob || (activeGenreStats.unknown+activeGenreStats.missing+activeGenreStats.noMatch+activeGenreStats.errors)===0} onClick={()=>void prepareGenreWikipedia()}>Controleer ontbrekende genres met Wikipedia ({activeGenreStats.unknown+activeGenreStats.missing+activeGenreStats.noMatch+activeGenreStats.errors})</button>
      <button className="sell-button" disabled={!genreWorkerRunning} onClick={()=>void pauseGenreIndexQueue()}>Pauzeren</button>
    </div>
  </div>
  {genreIndexLoading && <div className="notice import-notice">Genre-index laden uit Firestore…</div>}{genreEditorLoading && <div className="notice import-notice">Geselecteerde Top 2000-lijst laden…</div>}
  {genreIndexJob && <div className="genre-job-status"><div className="genre-job-top"><strong>{genreIndexJob.status==='completed'?'Indexering afgerond':genreIndexJob.status==='completed-with-errors'?'Afgerond met fouten':genreIndexJob.status==='paused'?'Indexering gepauzeerd':genreIndexJob.status==='running'?'Indexering actief':'Indexering klaar om te starten'}</strong><span>{Number(genreIndexJob.cursor||0).toLocaleString('nl-NL')} / {Number(genreIndexJob.total||0).toLocaleString('nl-NL')}</span></div><div className="genre-progress-track"><i style={{width:`${genreIndexJob.total ? Math.min(100, Number(genreIndexJob.cursor||0)/genreIndexJob.total*100) : 0}%`}}/></div><small>{genreIndexJob.errors || 0} fouten · laatst verwerkt: {genreIndexJob.lastTrack || 'nog niets'}</small><p className="muted">{genreIndexJob.mode==='wikipedia-only'?'Deze aparte controle raadpleegt uitsluitend Wikipedia voor nummers zonder bruikbaar genre. Bestaande genres en handmatige correcties blijven behouden.':'De indexering respecteert de wachttijden van de bronnen. De volgorde is MusicBrainz, TheAudioDB, Wikipedia en daarna de bestaande indeling. De wachtrij is hervatbaar; bestaande handmatige correcties worden overgeslagen.'}</p></div>}
  {genreAdminMessage && <div className="notice success import-notice">{genreAdminMessage}</div>}{genreAdminError && <div className="notice error import-notice">{genreAdminError}</div>}
  <div className="genre-editor panel-subsection">
    <div className="panel-heading"><div><div className="eyebrow">CONTROLE & CORRECTIES</div><h3>Genres per nummer</h3><p className="muted">De standaardweergave toont eerst nummers die aandacht nodig hebben. Kies een filter om ook alle correcte classificaties of handmatige correcties te bekijken.</p></div><span className="track-count">{filteredGenreAdminRows.length.toLocaleString('nl-NL')} resultaten</span></div>
    <div className="genre-review-toolbar"><label className="search-box"><Search size={16}/><input value={genreAdminQuery} onChange={e=>{setGenreAdminQuery(e.target.value);setGenreAdminPage(0)}} placeholder="Zoek titel, artiest, rang of bron-tag…" aria-label="Zoek in genre-index"/></label><select value={genreReviewFilter} onChange={e=>{setGenreReviewFilter(e.target.value as GenreReviewFilter);setGenreAdminPage(0)}} aria-label="Filter genre-index"><option value="needs-review">Aandacht nodig</option><option value="all">Alle nummers</option><option value="missing">Nog niet geïndexeerd</option><option value="unknown">Geen bruikbaar genre</option><option value="errors">Technische fouten</option><option value="no-match">Geen MusicBrainz-match</option><option value="low-score">Matchscore lager dan 100</option><option value="musicbrainz">MusicBrainz-matches</option><option value="theaudiodb">TheAudioDB-fallback</option><option value="wikipedia">Wikipedia-fallback</option><option value="curated">Bestaande indeling</option><option value="manual">Handmatig aangepast</option></select></div>
    {genreEditTrack && <div className="genre-edit-form genre-edit-form-expanded"><div className="genre-edit-heading"><strong>{genreEditTrack.title}</strong><small>{genreEditTrack.artist} · selecteer maximaal vier genres</small></div><label className="genre-choice-search"><span>Filter genrekeuzes</span><input value={genreChoiceQuery} onChange={e=>setGenreChoiceQuery(e.target.value)} placeholder="Bijv. rock, soul, elektronisch…"/></label><div className="genre-choice-groups">{CANONICAL_GENRE_GROUPS.map(group=>{
      const choices=group.genres.filter(genre=>!genreChoiceQuery.trim() || genre.toLocaleLowerCase('nl-NL').includes(genreChoiceQuery.trim().toLocaleLowerCase('nl-NL')))
      if(!choices.length) return null
      return <div className="genre-choice-group" key={group.label}><strong>{group.label}</strong><div>{choices.map(genre=><label className="genre-choice" key={genre}><input type="checkbox" checked={genreEditSelectedGenres.includes(genre)} disabled={genreAdminBusy || genreWorkerRunning || (!genreEditSelectedGenres.includes(genre) && genreEditSelectedGenres.length>=4)} onChange={e=>setGenreEditSelectedGenres(current=>toggleManualGenreSelection(current,genre,e.target.checked))}/><span>{genre==='onbekend'?'Onbekend / geen passende categorie':genre}</span></label>)}</div></div>
    })}</div><div className="genre-edit-footer"><span>{genreEditSelectedGenres.length} / 4 geselecteerd</span><div className="genre-edit-actions"><button className="buy-button" disabled={genreAdminBusy || genreWorkerRunning || !genreEditSelectedGenres.length} onClick={()=>void saveManualGenreOverride()}>Correctie opslaan</button><button className="sell-button" onClick={()=>{setGenreEditTrack(null);setGenreEditSelectedGenres([]);setGenreChoiceQuery('')}}>Annuleren</button></div></div></div>}
    {genreMatchTrack && <div className="genre-match-editor"><div className="genre-match-heading"><div><strong>MusicBrainz-opname controleren</strong><small>Voor: {genreMatchTrack.title} – {genreMatchTrack.artist}</small></div><button className="text-action" onClick={()=>{setGenreMatchTrack(null);setGenreMatchCandidates([]);setGenreMatchError('')}}>Sluiten</button></div><div className="genre-match-search"><label><span>Zoektitel</span><input value={genreMatchSearchTitle} onChange={e=>setGenreMatchSearchTitle(e.target.value)}/></label><label><span>Artiest / uitvoerende</span><input value={genreMatchSearchArtist} onChange={e=>setGenreMatchSearchArtist(e.target.value)}/></label><button className="buy-button" disabled={genreMatchLoading || !genreMatchSearchTitle.trim() || !genreMatchSearchArtist.trim()} onClick={()=>void searchGenreMatchCandidates()}>{genreMatchLoading?'Zoeken…':'Zoek op MusicBrainz'}</button></div>{genreMatchError && <div className="notice import-notice">{genreMatchError}</div>}{genreMatchCandidates.length>0 && <div className="genre-match-results"><strong>{genreMatchCandidates.length} mogelijke opnames</strong>{genreMatchCandidates.map(candidate=><div className="genre-match-candidate" key={candidate.recordingId}><div><b>{candidate.title}</b><small>{candidate.artist}{candidate.firstReleaseDate?` · ${candidate.firstReleaseDate}`:''} · score {candidate.matchScore}</small><small className="genre-match-id">{candidate.recordingId}</small></div><button className="sell-button" disabled={genreAdminBusy || genreWorkerRunning} onClick={()=>void applyGenreMatchCandidate(candidate)}>Gebruik deze opname</button></div>)}</div>}<p className="chart-disclaimer">Controleer titel, artiest en eventuele live-/albumversie voordat je een kandidaat kiest. De geselecteerde opname vervangt alleen de MusicBrainz-koppeling; een bestaande handmatige genre-indeling blijft behouden.</p></div>}
    <div className="genre-admin-list">{genreAdminRows.map(track=>{
      const info=genreForDisplay(track)
      const currentManual=Boolean(info.entry?.manualGenres?.length)
      const hasMatch=Boolean(info.entry?.musicbrainzId)
      return <div className="genre-admin-row" key={info.key}>
        <div className="genre-admin-track"><strong>#{track.rank} · {track.title}</strong><small>{track.artist}</small></div>
        <div className="genre-admin-labels">{info.genres.map(genre=><span key={genre}>{genre}</span>)}<small>{currentManual?'Handmatige correctie':info.source}{info.entry?.status==='error' ? ` · ${info.entry.error || 'API-fout'}` : info.entry?.theAudioDbError ? ` · TheAudioDB: ${info.entry.theAudioDbError}` : ''}</small>{Boolean(info.entry?.rawTags?.length || info.entry?.theAudioDbTags?.length) && <small className="genre-raw-tags" title="Ruwe bron-tags">Bron-tags: {[...(info.entry?.rawTags || []), ...(info.entry?.theAudioDbTags || [])].slice(0,8).map(tag=>`${tag.name}${tag.count>1?` (${tag.count})`:''}`).join(' · ')}</small>}{hasMatch && <small className="genre-raw-tags">Match: {info.entry!.musicbrainzTitle || 'Titel onbekend'} · {info.entry!.musicbrainzArtist || 'Artiest onbekend'} · score {info.entry!.matchScore ?? '—'}</small>}{!info.entry && <small>Nog geen record in de genre-index</small>}</div>
        <div className="genre-admin-row-actions"><button className="text-action" disabled={genreWorkerRunning || genreAdminBusy} onClick={()=>{setGenreEditTrack({key:info.key,title:track.title,artist:track.artist});setGenreEditSelectedGenres((info.entry?.manualGenres?.length ? info.entry.manualGenres : info.genres).map(genre=>canonicalizeGenreSelection(genre)).filter((genre):genre is string=>Boolean(genre)).slice(0,4));setGenreChoiceQuery('')}}>{currentManual?'Wijzig genres':'Corrigeer genres'}</button><button className="text-action" disabled={genreWorkerRunning || genreAdminBusy} onClick={()=>openGenreMatchEditor(track)}>{hasMatch?'Wijzig match':'Zoek match'}</button>{hasMatch && <button className="text-action danger-text-action" disabled={genreWorkerRunning || genreAdminBusy} onClick={()=>void rejectGenreMatch(track)}>Match afkeuren</button>}{Boolean(info.entry?.manualGenres?.length) && <button className="text-action" disabled={genreWorkerRunning || genreAdminBusy} onClick={()=>void clearManualGenreOverride(track)}>Herstel genres</button>}{(info.entry?.status==='error' || info.entry?.status==='no-match') && !info.entry?.manualGenres?.length && !info.entry?.matchRejected && <button className="text-action" disabled={genreWorkerRunning || genreAdminBusy || hasResumableGenreJob} onClick={()=>void retrySingleGenreTrack(track)}>Opnieuw zoeken</button>}</div>
      </div>
    })}{genreAdminRows.length===0 && <p className="muted">Geen nummers gevonden met deze filters.</p>}</div>
    {filteredGenreAdminRows.length>100 && <div className="genre-pagination"><span>Pagina {genreAdminPage+1} van {genrePageCount} · {filteredGenreAdminRows.length.toLocaleString('nl-NL')} nummers</span><div><button className="sell-button" disabled={genreAdminPage===0} onClick={()=>setGenreAdminPage(p=>Math.max(0,p-1))}>Vorige</button><button className="sell-button" disabled={genreAdminPage+1>=genrePageCount} onClick={()=>setGenreAdminPage(p=>Math.min(genrePageCount-1,p+1))}>Volgende</button></div></div>}
  </div>
  <div className="genre-tag-mapping panel-subsection"><div className="panel-heading"><div><div className="eyebrow">BULKCORRECTIES</div><h3>Alle ruwe genre-tags</h3><p className="muted">Hier kun je onbekende en al herkende tags uit MusicBrainz en TheAudioDB aanpassen. Koppel een tag aan een vast genre, of negeer hem wanneer het geen bruikbare genre-aanduiding is. De correctie werkt bestaande nummers bij en geldt ook voor toekomstige indexeringen.</p></div><span className="track-count">{unmappedTagRows.length} unieke tags</span></div>
    <label className="search-box"><Search size={16}/><input value={genreTagQuery} onChange={e=>{setGenreTagQuery(e.target.value);setGenreTagPage(0)}} placeholder="Zoek een ruwe genre-tag…" aria-label="Zoek genre-tags"/></label>
    {unmappedTagRows.length>0 ? <><div className="genre-tag-list">{genreTagPageRows.map(row=>{
      const currentValue=row.hasCustom ? (row.customGenre || '__ignore__') : (row.defaultGenre || '')
      const choice=genreTagMappingSelections[row.key] ?? currentValue
      const changed=choice!==currentValue
      return <div className="genre-tag-row" key={row.key}>
        <div><strong>{row.name}</strong><small>{row.count} {row.count===1?'nummer':'nummers'} · {row.hasCustom ? (row.customGenre ? `Eigen: ${row.customGenre}` : 'Eigen: genegeerd') : row.defaultGenre ? `Standaard: ${row.defaultGenre}` : 'Nog niet gekoppeld'}{row.examples.length?` · ${row.examples.join(' | ')}`:''}</small></div>
        <select value={choice} onChange={e=>setGenreTagMappingSelections(current=>({...current,[row.key]:e.target.value}))} aria-label={`Kies genre voor tag ${row.name}`}>
          <option value="">Niet toegewezen</option><option value="__ignore__">Negeer deze tag</option>
          {CANONICAL_GENRE_GROUPS.map(group=><optgroup key={group.label} label={group.label}>{group.genres.map(genre=><option value={genre} key={genre}>{genre==='onbekend'?'Onbekend / geen passende categorie':genre}</option>)}</optgroup>)}
        </select>
        <div className="genre-tag-actions"><button className="sell-button" disabled={!changed || !choice || genreTagMappingBusy || genreWorkerRunning} onClick={()=>void saveGenreTagMapping(row.name,choice==='__ignore__'?'':choice)}>Opslaan</button>{row.hasCustom && <button className="text-action" disabled={genreTagMappingBusy || genreWorkerRunning} onClick={()=>void saveGenreTagMapping(row.name,null)}>Herstel standaard</button>}</div>
      </div>
    })}</div>{unmappedTagRows.length>60 && <div className="genre-pagination"><span>Pagina {genreTagPage+1} van {genreTagPageCount} · {unmappedTagRows.length.toLocaleString('nl-NL')} tags</span><div><button className="sell-button" disabled={genreTagPage===0} onClick={()=>setGenreTagPage(page=>Math.max(0,page-1))}>Vorige</button><button className="sell-button" disabled={genreTagPage+1>=genreTagPageCount} onClick={()=>setGenreTagPage(page=>Math.min(genreTagPageCount-1,page+1))}>Volgende</button></div></div>}</> : <p className="muted">Nog geen ruwe genre-tags beschikbaar voor deze lijst. Records zonder ruwe tags corrigeer je per nummer of door een andere MusicBrainz-match te kiezen.</p>}
    {genreTagMappingBusy && <div className="notice import-notice">Tagkoppeling opslaan en bestaande genre-indelingen bijwerken…</div>}
  </div>
  <p className="chart-disclaimer">Per nummer kun je genres aanpassen, een MusicBrainz-match opnieuw zoeken of afkeuren, en technische fouten opnieuw proberen. Een handmatige genrecorrectie wordt nooit door de automatische indexering overschreven. Eigen tagkoppelingen worden opgeslagen in Firestore en hergebruikt bij latere jaargangen.</p>
</>}{adminSection==='questions' && <QuestionBankAdmin db={db} activeEdition={activeEdition} tracks={marketTracks}/>}{adminSection==='pwa' && <AppInstallationsAdmin db={db}/>}{adminSection==='export' && <>
  <div className="panel-subsection reset-panel">
    <div><div className="eyebrow">DATABASEBACK-UP · ALLEEN LEZEN</div><h3>Genre-index exporteren</h3>
      <p className="muted">Download alle opgeslagen genre-indexgegevens uit Firestore in één JSON-bestand. De export bevat de genre-items, ruwe MusicBrainz-tags, handmatige correcties, eigen tagkoppelingen en de huidige indexeringswachtrij met voortgang.</p>
      <p className="muted">Deze actie leest uitsluitend gegevens. Er wordt niets aangepast, verwijderd of opnieuw geïndexeerd.</p>
    </div>
    <button className="buy-button" disabled={genreExportBusy || !db || !isAdmin} onClick={()=>void exportGenreDatabase()}>{genreExportBusy ? 'Exporteren…' : 'Download JSON-export'} <Download size={15}/></button>
  </div>
  {genreExportMessage && <div className="notice success import-notice">{genreExportMessage}</div>}
  {genreExportError && <div className="notice error import-notice">Export mislukt: {genreExportError}</div>}
  <div className="panel-subsection"><strong>Wat zit er in het bestand?</strong><ul className="admin-setup-steps"><li>Genre-indeling per nummer, inclusief bron en status.</li><li>Ruwe tags en MusicBrainz-matchgegevens.</li><li>Handmatige genre-overrides.</li><li>Eigen vertalingen van ruwe genre-tags.</li><li>Indexeringswachtrij, cursor, voortgang en eventuele fouten.</li></ul></div>
</>}{adminSection==='maintenance' && <><div className="panel-subsection"><div><div className="eyebrow">WEBSITESTATISTIEK</div><h3>LinkedIn-profielklikken</h3><p className="muted">Totaal aantal keren dat spelers via de footer naar het LinkedIn-profiel zijn gegaan.</p></div><div className="admin-edition"><strong>{linkedinClicks===null?'Nog niet geladen':`${linkedinClicks.reduce((n,x)=>n+x.count,0)} klikken · ${linkedinClicks.length} spelers`}</strong><button className="sell-button" onClick={loadLinkedinClicks}>{linkedinClicks===null?'Tonen':'Verversen'}</button></div>{linkedinClicks && linkedinClicks.length>0 && <ul className="linkedin-clicks">{linkedinClicks.map(x=><li key={x.uid}><span>{x.name}</span><span>{x.count}× · {x.last ? new Date(x.last).toLocaleString('nl-NL') : ''}</span></li>)}</ul>}</div><div className="panel-subsection reset-panel"><div><div className="eyebrow">NIEUWE SPELRONDE</div><h3>Handmatige noodreset</h3><p className="muted">Alleen voor herstel/testdoeleinden. Verwijdert alle huidige posities en transacties zonder een nieuwe editie te starten. Gebruik voor de normale jaarwisseling de actie bij Edities.</p></div><button className="buy-button danger-button" disabled={resetBusy || adminBusy} onClick={()=>void resetAllPlayerPoints()}>{resetBusy ? 'Resetten…' : 'Reset alle spelerspunten'}</button></div><div className="panel-subsection reset-panel"><div><div className="eyebrow">TEST- EN ACCOUNTBEHEER</div><h3>Eén account resetten</h3><p className="muted">Noodreset voor één speler. Wist diens huidige portfolio, transacties en portfoliohistorie; Quizpunten en vrijgespeelde plekken blijven behouden.</p></div><div className="admin-edition"><select value={resetTargetUid} onChange={e=>setResetTargetUid(e.target.value)} aria-label="Selecteer speler voor reset"><option value="">Selecteer speler…</option>{adminPlayers.map(p=><option key={p.uid} value={p.uid}>{p.displayName}{p.isTestAccount ? ' · testaccount' : ''}</option>)}</select><button className="buy-button danger-button" disabled={!resetTargetUid || resetBusy || adminBusy} onClick={()=>void resetSinglePlayer()}>{resetBusy ? 'Resetten…' : 'Reset account'}</button></div></div></>}{adminSection==='edition' && <><div className="admin-import panel-subsection"><div className="panel-heading"><div><div className="eyebrow"><FileSpreadsheet size={14}/> FASE 4 · NIEUWE TOP 2000</div><h3>Excel importeren</h3><p className="muted">Upload de nieuwe Top 2000 als .xls of .xlsx. De app koppelt nummers automatisch aan de vorige editie.</p></div></div><div className="import-controls"><input type="text" value={importName} onChange={e=>setImportName(e.target.value)} disabled={!!savedEditionId} aria-label="Naam van nieuwe editie" placeholder="Naam editie"/><label className="import-file-button"><Upload size={15}/> Excel kiezen<input type="file" accept=".xls,.xlsx" onChange={e=>void handleImportFile(e.target.files?.[0])}/></label></div>{importFileName && <p className="import-file-name">Bestand: {importFileName}</p>}{importMessage && <div className="notice success import-notice">{importMessage}</div>}{importError && <div className="notice error import-notice">{importError}</div>}{importProgress && <div className="notice import-notice">{importProgress}</div>}{importedTracks.length>0 && !editingSavedMatches && <><div className="import-summary"><span><strong>{importedTracks.length.toLocaleString('nl-NL')}</strong> nummers</span><span><strong>{importedTracks.filter(t=>t.matchStatus==='exact').length}</strong> automatisch gekoppeld</span><span><strong>{importedTracks.filter(t=>t.matchRank===null).length}</strong> zonder match</span></div><p className="muted">Controleer hieronder de onzekere koppelingen. Kies het juiste nummer uit de vorige editie, of kies “Nieuw / geen match”. Voorgestelde overeenkomsten zijn gerangschikt op overeenkomst en worden nooit automatisch gekoppeld.</p><div className="import-review-list">{importedTracks.filter(t=>t.matchStatus!=='exact').map(track=><div className="import-review-row" key={track.rank}><span className="track-rank">#{track.rank}</span><div><strong>{track.title}</strong><small>{track.artist}</small></div><select value={track.matchStatus==='ambiguous'?'__unreviewed':track.matchRank ?? ''} onChange={e=>updateImportMatch(track.rank,e.target.value)}>{track.matchStatus==='ambiguous' && <option value="__unreviewed" disabled>Nog beoordelen…</option>}<option value="">Nieuw / geen match</option>{(()=>{const suggestions=suggestedMatches(track,marketTracks);const suggestedRanks=new Set(suggestions.map(item=>item.old.rank));return <>{suggestions.length>0 && <optgroup label="Voorgestelde overeenkomsten · controleer zelf">{suggestions.map(({old,score})=>{const usedElsewhere=importedTracks.some(other=>other.rank!==track.rank && other.matchRank===old.rank);return <option key={`suggest-${old.rank}`} value={old.rank} disabled={usedElsewhere}>#{old.rank} · {old.title} – {old.artist} ({Math.round(score*100)}%){usedElsewhere?' · al gekoppeld':''}</option>})}</optgroup>}<optgroup label="Alle noteringen vorige editie">{marketTracks.filter(old=>!suggestedRanks.has(old.rank)).map(old=>{const usedElsewhere=importedTracks.some(other=>other.rank!==track.rank && other.matchRank===old.rank);return <option key={old.rank} value={old.rank} disabled={usedElsewhere}>#{old.rank} · {old.title} – {old.artist}{usedElsewhere?' (al gekoppeld)':''}</option>})}</optgroup></>})()}</select></div>)}</div><button className="primary-button import-save" onClick={()=>void saveImportedEdition()} disabled={importBusy || !importName.trim() || genreAdminBusy || genreWorkerRunning || hasAnyResumableGenreJob}>{importBusy ? 'Import opslaan…' : 'Controle opslaan als concepteditie'} <ArrowUpRight size={16}/></button></>}{savedEditionId && <div className="saved-matching-tools"><div><strong>Koppelingen met vorige editie</strong><p className="muted">Je hoeft niets opnieuw te beoordelen. Geselecteerde oude noteringen worden opgeslagen; regels die je ongemoeid laat, worden als ‘Nieuw / geen match’ opgeslagen.</p></div><button className="sell-button" disabled={importBusy || adminBusy} onClick={()=>editingSavedMatches?void saveSavedEditionMatches():void loadSavedEditionMatches()}>{importBusy?(editingSavedMatches?'Opslaan…':'Laden…'):editingSavedMatches?'Koppelingen opslaan':'Koppelingen oplossen'}</button>{editingSavedMatches && <><div className="import-summary"><span><strong>{importedTracks.filter(t=>t.matchStatus==='ambiguous'||t.matchStatus==='unmatched').length}</strong> te beoordelen</span><span><strong>{importedTracks.filter(t=>t.matchRank!==null).length}</strong> gekoppeld</span></div><div className="import-review-list">{importedTracks.filter(t=>t.matchStatus!=='exact').map(track=><div className="import-review-row" key={track.rank}><span className="track-rank">#{track.rank}</span><div><strong>{track.title}</strong><small>{track.artist}</small></div><select value={track.matchStatus==='ambiguous'?'__unreviewed':track.matchRank ?? ''} onChange={e=>updateImportMatch(track.rank,e.target.value)}>{track.matchStatus==='ambiguous' && <option value="__unreviewed" disabled>Nog beoordelen…</option>}<option value="">Nieuw / geen match</option>{(()=>{const suggestions=suggestedMatches(track,marketTracks);const suggestedRanks=new Set(suggestions.map(item=>item.old.rank));return <>{suggestions.length>0 && <optgroup label="Voorgestelde overeenkomsten · controleer zelf">{suggestions.map(({old,score})=>{const usedElsewhere=importedTracks.some(other=>other.rank!==track.rank && other.matchRank===old.rank);return <option key={`suggest-${old.rank}`} value={old.rank} disabled={usedElsewhere}>#{old.rank} · {old.title} – {old.artist} ({Math.round(score*100)}%){usedElsewhere?' · al gekoppeld':''}</option>})}</optgroup>}<optgroup label="Alle noteringen vorige editie">{marketTracks.filter(old=>!suggestedRanks.has(old.rank)).map(old=>{const usedElsewhere=importedTracks.some(other=>other.rank!==track.rank && other.matchRank===old.rank);return <option key={old.rank} value={old.rank} disabled={usedElsewhere}>#{old.rank} · {old.title} – {old.artist}{usedElsewhere?' (al gekoppeld)':''}</option>})}</optgroup></>})()}</select></div>)}</div><button className="primary-button import-save" disabled={importBusy} onClick={()=>void saveSavedEditionMatches()}>Koppelingen opslaan</button></>}</div>}{rolloverRecovery && <div className="edition-preflight rollover-recovery-panel"><div className="eyebrow">NOODHERSTEL · JAAROVERGANG</div><h3>{rolloverRecovery.status==='completed'?'Jaarovergang-back-up beschikbaar':'Onvoltooide jaarovergang gedetecteerd'}</h3><p className="muted">{rolloverRecovery.fromEdition} → {rolloverRecovery.toEdition}. Status: {rolloverRecovery.status}. {rolloverRecovery.processed} van {rolloverRecovery.portfolioCount} portfolio’s verwerkt. De originele back-ups blijven bewaard. Na een geslaagde overgang kan terugzetten alleen zolang er nog geen nieuwe transacties of portfolio-aanpassingen zijn gedaan.</p><button className="primary-button danger-button" disabled={rolloverRecoveryBusy || adminBusy} onClick={()=>void rollbackAnnualRollover(rolloverRecovery.id)}>{rolloverRecoveryBusy?'Herstellen…':'Volledig terugzetten naar back-up'}</button></div>}{savedEditionId && <div className="edition-preflight"><div className="edition-preflight-heading"><div><div className="eyebrow">VEILIGHEIDSCONTROLE · VOOR DE JAAROVERGANG</div><h3>Controle nieuwe editie</h3><p className="muted">Leescontrole van de lijst, koppelingen, wildcard, genre-indexering, spelersportefeuilles, archieven en transacties. Er worden tijdens deze controle geen gegevens gewijzigd.</p></div><button className="sell-button" onClick={()=>void runEditionPreflight()} disabled={editionPreflightBusy || adminBusy}>{editionPreflightBusy?'Controleren…':editionPreflight?'Controle opnieuw uitvoeren':'Volledige controle uitvoeren'}</button></div>{editionPreflight && editionPreflight.editionId===savedEditionId && <><div className="edition-preflight-summary"><strong className={editionPreflight.blockers?'has-blockers':'is-clear'}>{editionPreflight.blockers ? `${editionPreflight.blockers} blokkades` : 'Geen blokkades'}</strong><span>{editionPreflight.warnings} waarschuwingen</span><span>{editionPreflight.portfolioCount} portfolio’s</span><span>{editionPreflight.carried} posities meenemen</span><span>{editionPreflight.dropped} naar 0 punten</span><small>Laatst gecontroleerd: {new Date(editionPreflight.checkedAt).toLocaleString('nl-NL')}</small></div><div className="edition-preflight-list">{editionPreflight.items.map(item=><div className="edition-preflight-item" key={item.key}><span className={`preflight-indicator ${item.status}`}>{item.status==='ok'?'✓':item.status==='warning'?'!':'×'}</span><div><strong>{item.label}</strong><small>{item.detail}</small>{item.key==='matching' && item.status==='blocker' && <button className="preflight-action" onClick={()=>void loadSavedEditionMatches()}>Open koppelingen om op te lossen</button>}{item.key==='new-entries' && item.status==='warning' && <button className="preflight-action" onClick={()=>void loadSavedEditionMatches()}>Controleer binnenkomers en matches</button>}{item.key==='wildcard' && item.status==='blocker' && <button className="preflight-action" disabled={adminBusy} onClick={()=>void repairWildcardForSavedEdition()}>Wildcard koppelen aan {Number(editionYearFromLabel(importName,'2026'))+1}</button>}{item.key==='wildcard-review' && item.status!=='ok' && <button className="preflight-action" onClick={()=>{setAdminSection('wildcards');setWildcardReviewPending(-1)}}>Open wildcardbeoordeling</button>}{item.key==='genres' && <button className="preflight-action" onClick={()=>setAdminSection('genres')}>Open genrebeheer</button>}{item.key==='questions' && <button className="preflight-action" onClick={()=>setAdminSection('questions')}>Open vragenbank</button>}</div><em>{item.status==='ok'?'GEREED':item.status==='warning'?'AANDACHT':'BLOKKADE'}</em></div>)}</div>{editionPreflight.blockers===0 && <p className="edition-preflight-safe">De controle heeft geen blokkades. Waarschuwingen zoals nieuwe binnenkomers of enkele genre-fouten zijn zichtbaar ter beoordeling en blokkeren de overgang niet.</p>}{editionPreflight.blockers===0 && <div className="rollover-launch"><strong>Alles wat de jaarovergang blokkeert is opgelost.</strong><p className="muted">De app voert vlak voor de start nog één laatste controle uit. Je moet de actie daarna ook expliciet bevestigen.</p><button className="primary-button rollover-launch-button" disabled={adminBusy || editionPreflightBusy || !editionPreflight || editionPreflight.editionId!==savedEditionId} onClick={()=>void runAnnualRollover()}>{adminBusy?'Jaarovergang uitvoeren…':'Nieuwe editie starten · posities behouden'}</button></div>}</>}</div>}</div><div className="panel-subsection edition-history"><div className="eyebrow">EDITIE-ARCHIEF</div><h3>Importgeschiedenis</h3><p className="muted">Hier zie je welke Excel-lijsten zijn opgeslagen. De status ACTIEF geeft aan welke editie de jaarovergang heeft afgerond.</p>{editionHistory.length ? editionHistory.map(ed=><div className="edition-history-row" key={ed.id}><span><strong>{ed.name}</strong><small>{ed.sourceFile || 'Bronbestand niet vastgelegd'} · {ed.trackCount.toLocaleString('nl-NL')} nummers</small></span><span className={`edition-status ${ed.status==='active'?'is-active':''}`}>{ed.status==='active'?'ACTIEF':ed.status==='ready-for-review'?'KLAAR VOOR REVIEW':ed.status.toUpperCase()}</span>{ed.status==='ready-for-review' && <button className="sell-button" disabled={adminBusy} onClick={()=>{setSavedEditionId(ed.id);setEditionPreflight(null);setImportName(ed.name);setWildcardReviewPending(-1);setAdminSection('edition');setImportError('')}}>Controle hervatten</button>}</div>) : <p className="muted">Nog geen Excel-imports opgeslagen in Firestore.</p>}</div><div className="panel-subsection edition-active-summary"><div><div className="eyebrow">ACTIEVE EDITIE</div><strong>{activeEdition}</strong><p className="muted">Deze lijst wordt gebruikt voor de markt en de huidige voorspelling. De naam en lijst worden automatisch bijgewerkt na de jaarovergang.</p></div>{activeEditionId && <button className="sell-button" disabled={adminBusy} onClick={()=>void migrateActiveEditionToChunks()}>Database optimaliseren</button>}</div></>}{adminSection==='wildcards' && <WildcardInboxAdmin db={db} activeYear={String(wildcardTargetYear)} editions={editionHistory} onPendingChange={setWildcardReviewPending}/>}{adminSection==='players' && <><div className="panel-heading admin-player-heading"><div><div className="eyebrow">DEELNEMERSBEHEER</div><h3>Spelers ({adminPlayers.length})</h3></div></div><div className="admin-player-list">{adminPlayers.map(p=><div className="admin-player-item" key={p.uid}><div className="admin-player-row"><div><strong>{p.displayName}</strong><small>{p.email}</small></div><span className={p.isBlocked ? 'status-blocked' : 'status-active'}>{p.isBlocked ? 'Geblokkeerd' : 'Actief'}</span><button className="sell-button" disabled={adminBusy} onClick={()=>void togglePlayerBlock(p)}>{p.isBlocked ? 'Deblokkeren' : 'Blokkeren'}</button><button className={p.isTestAccount ? 'buy-button danger-button' : 'buy-button'} disabled={adminBusy} onClick={()=>void togglePlayerTestFlag(p)}>{p.isTestAccount ? 'Normale speler maken' : 'Markeer als testaccount'}</button><button className="text-action" onClick={()=>void togglePlayerActivity(p.uid)}>{openPlayerUid===p.uid?'Verberg':'Transacties'}</button></div>{openPlayerUid===p.uid && <div className="admin-tx-list">{!playerTx[p.uid] ? <p className="muted">Laden…</p> : playerTx[p.uid].length===0 ? <p className="muted">Nog geen transacties.</p> : playerTx[p.uid].map(t=><div className="admin-tx-row" key={t.id}><span className={t.type==='buy'?'transaction-buy':'transaction-sell'}>{t.type==='buy'?'KOOP':'VERKOOP'}</span><div><strong>{t.title}</strong><small>{t.artist} · #{t.rank}</small></div><strong>{money(t.amount)}</strong><small>{new Date(t.at).toLocaleString('nl-NL')}</small></div>)}</div>}</div>)}</div></>}<p className="chart-disclaimer">Blokkeren voorkomt nieuwe transacties. Bestaande portfolio’s en gegevens blijven bewaard. Excel-import wordt eerst als concepteditie opgeslagen. Na wildcardcontrole kun je de nieuwe editie starten. Bestaande posities en saldo’s blijven behouden; posities worden herwaardeerd op de nieuwe notering en nummers die ontbreken worden €0 waard.</p></section> : <section className="market-panel panel" id="markt"><div className="market-title-row"><div><div className="eyebrow"><ShoppingCart size={14}/> DE TOP 2000-MARKT</div><h2>Koop je favorieten.</h2><p className="muted">Kies uit alle 2.000 nummers van de actieve Top 2000-editie. De basisprijs volgt de notering; na de opstartfase kan het seizoen de uiteindelijke koopprijs verhogen.</p></div><div className="market-total"><strong>{holdingList.length}</strong><small>in je portfolio</small></div></div>
        <div className="market-balance"><span>Beschikbaar saldo</span><strong>{money(cash)}</strong><span>{holdingList.length} / {portfolioCapacity} nummers in bezit</span></div>
        {!gameEnabled && <div className="notice error market-message">De spelmodus staat uit. Aankopen en verkopen zijn tijdelijk uitgeschakeld; muziek luisteren blijft mogelijk.</div>}{holdingList.length>=portfolioCapacity && <div className="notice import-notice market-message">Je portfolio is vol ({portfolioCapacity}/{portfolioCapacity}). Verkoop eerst een nummer voordat je iets nieuws koopt.</div>}<div className="market-toolbar"><div className="search-box"><Search size={17}/><input aria-label="Zoek in de Top 2000" value={query} onChange={e => setQuery(e.target.value)} placeholder="Zoek op nummer, titel, artiest of jaartal…"/><span>{filteredTracks.length.toLocaleString('nl-NL')} resultaten</span>{query && <button className="clear-search" onClick={() => setQuery('')} aria-label="Zoekopdracht wissen"><X size={15}/></button>}</div><div className="market-hint">Scroll door de lijst om alle nummers te bekijken</div></div>{liveListeners.length>0 && <div className="market-live-strip"><span className="eyebrow">NU AAN HET LUISTEREN</span>{liveListeners.map(person=><span className="market-live-person" key={person.uid}><strong>{person.displayName}</strong> · {person.trackTitle} – {person.artist}</span>)}</div>}
        <div className="market-list-head"><span>NOTERING</span><span>NUMMER</span><span>PRIJS</span><span>ACTIE</span></div>
        <div className="market-list" key={query ? 'filtered' : 'all'}>{filteredTracks.length ? filteredTracks.map(track => {
          const owned = holdingList.some(h => normalize(h.title) === normalize(track.title) && normalize(h.artist) === normalize(track.artist))
          const purchasePrice = calculatePurchasePrice(track.price, currentPurchasePercent)
          const canAfford = cash >= purchasePrice
          const genreInfo = genreForDisplay(track)
          return <div className={`market-row ${owned ? 'is-owned' : ''}`} key={track.rank}><span className="market-rank">{String(track.rank).padStart(4,'0')}</span><span className="market-track"><Artwork title={track.title} artist={track.artist}/><span className="market-track-text"><strong>{track.title}</strong><small>{track.artist}{track.year ? ` · ${track.year}` : ''}</small><small className="market-genre-line"><span>GENRE</span> {genreInfo.genres.join(' · ') || 'Onbekend'} <em>{genreInfo.source}</em></small>{rankHistoryLabel(track.rankHistory, track.rank)}{standings.some(p=>Object.values(p.portfolio.holdings??{}).some(h=>normalize(h.title)===normalize(track.title)&&normalize(h.artist)===normalize(track.artist))) && <AvatarStack people={standings.filter(p=>Object.values(p.portfolio.holdings??{}).some(h=>normalize(h.title)===normalize(track.title)&&normalize(h.artist)===normalize(track.artist))).map(p=>({uid:p.uid,displayName:p.profile.displayName,photoData:p.profile.photoData}))}/>}{liveListeners.filter(person=>person.rank===track.rank).length>0 && <span className="track-listening"><AvatarStack compact people={liveListeners.filter(person=>person.rank===track.rank).map(person=>({uid:person.uid,displayName:person.displayName,photoData:person.photoData}))}/><span><i/> Luistert</span></span>}</span><button className="vinyl-play" title={`Speel ${track.title} af`} aria-label={`Speel ${track.title} af`} onClick={()=>void playTrackPreview(track)} disabled={previewLoadingRank===track.rank}><span className="vinyl-disc"><Play size={11} fill="currentColor"/></span></button><button className="queue-track-button" title={`Voeg ${track.title} toe aan wachtrij`} aria-label={`Voeg ${track.title} toe aan wachtrij`} onClick={()=>addToPlaylist(track)}><ListPlus size={16}/></button></span><span className="market-price">{money(purchasePrice)}{currentPurchasePercent !== 100 && <small>{currentPurchasePercent}% van basis</small>}</span><span className="market-action">{owned ? <span className="owned-tag"><Check size={13}/> In bezit</span> : <button className="buy-button" onClick={() => void handleBuy(track)} disabled={!gameEnabled || !marketOpen || !canAfford || buyingRank !== null || holdingList.length >= portfolioCapacity}>{buyingRank === track.rank ? 'Kopen…' : holdingList.length >= portfolioCapacity ? 'Vol' : canAfford ? 'Koop' : 'Te duur'}</button>}</span></div>
        }) : <div className="no-results">Geen nummers gevonden. Probeer een andere zoekterm.</div>}</div>
        <div className="market-footer"><span>BASISPRIJS = 2.001 − NOTERING · OPSTARTFASE = 100%</span><span>Na de opstartfase geldt het ingestelde seizoenspercentage. De markt blijft het hele jaar open zolang het spel actief is.</span></div>
      </section>}
      {(playingPreview || youtubeError || playlist.length > 0) && <section className={`player-dock${playerMinimized ? ' is-minimized' : ''}`} aria-label="Muziekspeler"><div className="dock-video"><iframe ref={playerFrame} onLoad={() => { setIsPlaying(true); const target = playerFrame.current?.contentWindow; if (target) { target.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), 'https://www.youtube-nocookie.com'); target.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onError'] }), 'https://www.youtube-nocookie.com'); target.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }), 'https://www.youtube-nocookie.com') } }} key={playingPreview?.videoId || 'empty'} src={playingPreview ? `https://www.youtube-nocookie.com/embed/${playingPreview.videoId}?autoplay=1&playsinline=1&controls=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}` : undefined} title={playingPreview ? `${playingPreview.track.title} - ${playingPreview.track.artist}` : 'YouTube player'} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin"/></div><div className="dock-content"><div className="dock-kicker"><span>PLATENKAST RADIO</span><span className="dock-live">NU AAN HET DRAAIEN</span></div>{youtubeError ? <div className="player-error"><strong>Nummer niet gestart</strong><p>{youtubeError}</p></div> : playingPreview && <div className="dock-track"><Artwork title={playingPreview.track.title} artist={playingPreview.track.artist}/><span className="dock-track-meta"><strong>{playingPreview.track.title}</strong><small>{playingPreview.track.artist}</small><small className="player-source">{playingPreview.channelTitle}</small></span><span className="playing-indicator"><i/><i/><i/><i/></span></div>}{playingPreview && <div className="dock-transport" role="group" aria-label="Afspelen"><button className="icon-button transport-btn" onClick={playPreviousFromPlaylist} disabled={playlistHistory.length===0} aria-label="Vorig nummer" title="Vorig nummer"><SkipBack size={18}/></button><button className="icon-button transport-btn transport-play" onClick={togglePlayback} aria-label={isPlaying?'Pauzeren':'Afspelen'} title={isPlaying?'Pauzeren':'Afspelen'}>{isPlaying?<Pause size={20}/>:<Play size={20}/>}</button><button className="icon-button transport-btn" onClick={playNextFromPlaylist} disabled={playlist.length===0} aria-label="Volgend nummer" title="Volgend nummer"><SkipForward size={18}/></button></div>}{youtubeChoices.length>1 && <details className="player-alternatives"><summary>Ander resultaat kiezen ({youtubeChoices.length})</summary><div>{youtubeChoices.map(choice=><button key={choice.videoId} onClick={()=>selectYoutubeVideo(choice)} className={choice.videoId===playingPreview?.videoId?'selected':''}><strong>{choice.title}</strong><small>{choice.channelTitle}</small></button>)}</div></details>}<details className="dock-playlist" open={playlistOpen} onToggle={e=>setPlaylistOpen((e.currentTarget as HTMLDetailsElement).open)}><summary><span><ListPlus size={14}/> Wachtrij ({playlist.length})</span><span>{playlist.length?'Volgende nummers':'Voeg nummers toe via + '}</span></summary>{playlist.length>0 && <div className="dock-playlist-items">{playlist.map((item,index)=><div className="dock-playlist-item" key={item.rank}><span className="queue-index">{index+1}</span><span className="queue-track-meta"><strong>{item.title}</strong><small>{item.artist}</small></span><button className="queue-mini-button" onClick={()=>movePlaylistItem(item.rank,-1)} disabled={index===0} aria-label="Omhoog">↑</button><button className="queue-mini-button" onClick={()=>movePlaylistItem(item.rank,1)} disabled={index===playlist.length-1} aria-label="Omlaag">↓</button><button className="queue-mini-button" onClick={()=>removeFromPlaylist(item.rank)} aria-label="Verwijderen"><X size={12}/></button></div>)}<div className="dock-playlist-actions"><button className="buy-button" onClick={playNextFromPlaylist}>Speel volgende</button><button className="sell-button" onClick={()=>setPlaylist([])}>Wachtrij wissen</button></div></div>}</details><p className="dock-note">Bediening via de YouTube-speler</p></div><div className="dock-turntable" aria-hidden="true"><div className="turntable-platter"><div className="turntable-record">{playingPreview && <Artwork title={playingPreview.track.title} artist={playingPreview.track.artist}/>}<span className="record-center"/></div></div><div className="turntable-arm"><i/></div></div><img className="dock-watermark-logo" src="/top2000-logo.png" alt="Top 2000"/><div className="dock-actions">{playingPreview && (()=>{const owned=holdingList.find(h=>normalize(h.title)===normalize(playingPreview.track.title)&&normalize(h.artist)===normalize(playingPreview.track.artist));const marketTrack=marketTracks.find(t=>t.rank===playingPreview.track.rank);return owned ? <button className="sell-button dock-trade" onClick={()=>setPendingSale(owned)} disabled={!gameEnabled || !marketOpen || sellingRank!==null}>Verkoop</button> : <button className="buy-button dock-trade" onClick={()=>marketTrack ? void handleBuy(marketTrack) : setActiveTab('market')} disabled={!gameEnabled || !marketOpen || buyingRank!==null || !marketTrack || holdingList.length>=portfolioCapacity}>{buyingRank===playingPreview.track.rank?'Kopen…':'Koop nummer'}</button>})()}<button className="icon-button dock-playlist-toggle" onClick={()=>setPlaylistOpen(v=>!v)} aria-label="Wachtrij tonen" title="Wachtrij"><ListPlus size={17}/>{playlist.length>0 && <span>{playlist.length}</span>}</button>{playingPreview && <div className="transport-compact"><button className="icon-button dock-skip" onClick={playPreviousFromPlaylist} disabled={playlistHistory.length===0} aria-label="Vorig nummer" title="Vorig nummer"><SkipBack size={16}/></button><button className="icon-button dock-playpause" onClick={togglePlayback} aria-label={isPlaying?'Pauzeren':'Afspelen'} title={isPlaying?'Pauzeren':'Afspelen'}>{isPlaying?<Pause size={17}/>:<Play size={17}/>}</button><button className="icon-button dock-skip" onClick={playNextFromPlaylist} disabled={playlist.length===0} aria-label="Volgend nummer" title="Volgend nummer"><SkipForward size={16}/></button></div>}<button className="icon-button dock-minimize" onClick={()=>setPlayerMinimized(v=>!v)} aria-label={playerMinimized?'Player uitklappen':'Player minimaliseren'} title={playerMinimized?'Uitklappen':'Minimaliseren'}>{playerMinimized?<ChevronUp size={17}/>:<ChevronDown size={17}/>}</button><button className="icon-button dock-close" onClick={()=>{setPlayingPreview(null);setYoutubeChoices([]);setYoutubeError('')}} aria-label="Speler sluiten"><X size={17}/></button></div></section>}
      {accountOpen && <div className="modal-backdrop drawer-backdrop" role="presentation" onClick={()=>setAccountOpen(false)}><section className="player-modal account-modal panel" role="dialog" aria-modal="true" aria-label="Account beheren" onClick={e=>e.stopPropagation()}><button className="modal-close icon-button" onClick={()=>setAccountOpen(false)} aria-label="Sluiten"><X size={18}/></button><div className="eyebrow">PERSOONLIJKE INSTELLINGEN</div><h2>Account beheren.</h2><div className="account-edit-photo"><button className="avatar-button" onClick={()=>photoInput.current?.click()}><Avatar profile={profile}/><span className="camera-badge"><Camera size={12}/></span></button><span><strong>{profile?.displayName}</strong><small>{photoBusy?'Foto verwerken…':'Profielfoto wijzigen'}</small></span></div><input ref={photoInput} type="file" accept="image/*" className="visually-hidden" onChange={handlePhotoChange}/><div className="account-detail"><small>E-mailadres</small><strong>{user?.email || 'Niet beschikbaar'}</strong></div><div className="account-detail"><small>Spelersnaam</small><strong>{profile?.displayName}</strong></div><button className="primary-button" onClick={()=>{setAccountOpen(false);setShowPasswordSetup(true);setPassword('');setConfirmPassword('');setError('')}}>Wachtwoord wijzigen <ArrowUpRight size={16}/></button><p className="chart-disclaimer">Je account en portfolio blijven gekoppeld aan hetzelfde Firebase-account.</p></section></div>}
      {showPasswordSetup && <div className="modal-backdrop drawer-backdrop" role="presentation" onClick={()=>setShowPasswordSetup(false)}><section className="player-modal panel" role="dialog" aria-modal="true" aria-label="Wachtwoord instellen" onClick={e=>e.stopPropagation()}><button className="modal-close icon-button" onClick={()=>setShowPasswordSetup(false)} aria-label="Sluiten"><X size={18}/></button><div className="eyebrow">ACCOUNTBEVEILIGING</div><h2>Wachtwoord instellen.</h2><p className="muted">Dit koppelt een wachtwoord aan je huidige account. Je bestaande portfolio blijft gekoppeld aan hetzelfde account.</p><form className="login-form" onSubmit={handleAddPassword}><label htmlFor="new-password">Nieuw wachtwoord</label><input id="new-password" type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={6} autoComplete="new-password" required/><label htmlFor="confirm-new-password">Herhaal wachtwoord</label><input id="confirm-new-password" type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} minLength={6} autoComplete="new-password" required/><button className="primary-button" disabled={busy}>{busy?'Opslaan…':'Wachtwoord koppelen'}</button></form>{error && <div className="notice error">{error}</div>}</section></div>}

      {pendingSale && <div className="modal-backdrop" role="presentation" onClick={()=>{if(sellingRank===null){setPendingSale(null);setMarketError('')}}}><section className="player-modal sale-modal panel" role="dialog" aria-modal="true" aria-label="Verkoop bevestigen" onClick={e=>e.stopPropagation()}><button className="modal-close icon-button" onClick={()=>{setPendingSale(null);setMarketError('')}} disabled={sellingRank!==null} aria-label="Sluiten"><X size={18}/></button><div className="eyebrow">PORTFOLIO · VERKOOP</div><h2>Nummer verkopen?</h2><p className="muted">Weet je zeker dat je dit nummer wilt verkopen?</p><div className="sale-confirm-track"><strong>{pendingSale.title}</strong><span>{pendingSale.artist}</span><small>{pendingSale.droppedFromEdition ? 'Niet opgenomen in de nieuwe lijst' : `Notering #${pendingSale.rank}`}</small></div><p className="muted sale-ledger-note">{pendingSale.droppedFromEdition ? 'Dit nummer staat niet meer in de nieuwe Top 2000-lijst en is daarom €0 waard.' : new Date(clockNow).getUTCMonth()===11 || new Date(clockNow).getUTCMonth()===0 ? 'In december en januari ontvang je de volledige actuele waarde van deze positie.' : 'Buiten december en januari geldt de bestaande verkoopregeling: 90% van de oorspronkelijke aankoopprijs.'}</p><div className="sale-confirm-value"><span>{pendingSale.droppedFromEdition ? 'Niet meer in de lijst · 0%' : new Date(clockNow).getUTCMonth()===11 || new Date(clockNow).getUTCMonth()===0 ? 'Actuele waarde · 100%' : 'Indicatief · 90% van oorspronkelijke aankoopprijs'}</span><strong>{money(pendingSale.droppedFromEdition ? 0 : new Date(clockNow).getUTCMonth()===11 || new Date(clockNow).getUTCMonth()===0 ? pendingSale.price : Math.floor((pendingSale.originalPurchasePrice ?? pendingSale.price) * 0.9))}</strong></div>{marketError && <div className="notice error import-notice">{marketError}</div>}<div className="sale-confirm-actions"><button className="sell-button" onClick={()=>{setPendingSale(null);setMarketError('')}} disabled={sellingRank!==null}>Annuleren</button><button className="buy-button danger-button" onClick={()=>void confirmSell()} disabled={sellingRank!==null || !marketOpen || !gameEnabled}>{sellingRank===pendingSale.rank?'Verkopen…':!gameEnabled?'Spel uit':'Bevestig verkoop'}</button></div></section></div>}
      {selectedPlayer && <div className="modal-backdrop" role="presentation" onClick={() => setSelectedPlayer(null)}><section className="player-modal panel" role="dialog" aria-modal="true" aria-label={`Portfolio van ${selectedPlayer.profile.displayName}`} onClick={e => e.stopPropagation()}><button className="modal-close icon-button" onClick={() => setSelectedPlayer(null)} aria-label="Sluiten"><X size={18}/></button><div className="player-modal-head"><Avatar profile={{displayName:selectedPlayer.profile.displayName,email:null,photoData:selectedPlayer.profile.photoData}}/><div><div className="eyebrow">PORTFOLIO VAN</div><h2>{selectedPlayer.profile.displayName}</h2></div></div><div className="stats-grid modal-stats"><div className="stat-card"><div className="stat-label">TOTAAL VERMOGEN</div><div className="stat-value">{money(selectedWealth)}</div></div><div className="stat-card"><div className="stat-label">VRIJ SALDO</div><div className="stat-value">{money(selectedPlayer.portfolio.cash)}</div></div><div className="stat-card"><div className="stat-label">POSITIES</div><div className="stat-value">{selectedHoldings.length}</div></div></div><div className="opponent-badges"><h3>Badges <span>{selectedBadgeResults.length}/100</span></h3>{selectedBadgeResults.length ? <div className="opponent-badge-list">{selectedBadgeResults.slice(0,12).map(b=><span className={`mini-achievement rarity-${b.rarity}`} key={b.id} title={`${b.name} — ${b.description}`}><i>{b.icon}</i><small>{b.name}</small></span>)}</div> : <p className="muted">Deze speler heeft nog geen badges verdiend.</p>}</div><h3>Bezit</h3>{selectedHoldings.length ? <div className="holdings-list modal-holdings">{selectedHoldings.map(h => <div className="track-row" key={h.holdingId || h.rank}><span className="track-rank">{h.droppedFromEdition ? '—' : String(h.rank).padStart(4,'0')}</span><Artwork title={h.title} artist={h.artist}/><span className="track-name"><strong>{h.title}</strong><small>{h.artist}{h.droppedFromEdition ? ' · Niet in nieuwe lijst' : ''}</small></span><span className="track-price">{money(h.price)}</span></div>)}</div> : <p className="muted">Deze speler heeft nog geen nummers gekocht.</p>}<p className="chart-disclaimer">Waarden zijn gebaseerd op aankoopprijzen. Rendement wordt zichtbaar na de jaarlijkse uitslag.</p></section></div>}
      <footer className="app-footer"><span>TOP<span className="brand-accent">2000</span> PLATENBEURS</span><span className="app-contact">Vragen, suggesties of werkt iets niet? <a href="mailto:roykienhuis@hotmail.com">roykienhuis@hotmail.com</a></span><a className="creator-credit" href="https://www.linkedin.com/in/roy-kienhuis-58a550224/" target="_blank" rel="noreferrer" onClick={countLinkedinClick}><img src="/roy-2025.jpg" alt="Roy Kienhuis"/><span><small>GEMAAKT DOOR</small><strong>Roy Kienhuis</strong><small>Bekijk LinkedIn-profiel ↗</small></span></a></footer>
      {user && db && <CommunityChat db={db} uid={user.uid} displayName={profile?.displayName || 'Speler'} isAdmin={isAdmin}/> }
      {user && quizEnabled && activeTab !== 'market' && <><button className="quiz-fab" onClick={()=>setQuizOpen(true)} aria-label="Open Top 2000 Quiz"><img src="/top2000-logo.png" alt="Top 2000"/><span>QUIZ</span></button>{quizOpen && <QuizPanel uid={user.uid} initialAward={quizCheckinAwarded} initialProfile={quizInitialProfile} onClose={()=>{setQuizOpen(false);setQuizCheckinAwarded(0)}}/>}</>}
    </main>}
  </div>
}

function rankHistoryLabel(history?:Record<string,number|null>, liveRank?:number) {
  const allYears = Object.keys(history ?? {}).filter(y=>/^20\d{2}$/.test(y)).sort((a,b)=>Number(a)-Number(b))
  const liveYear = allYears[allYears.length-1]
  const years = allYears.filter(y=>y!==liveYear).slice(-2)
  if (!years.length && !liveRank) return null
  return <small className="rank-history-line">{years.map(y=>history?.[y] ? `${y}: #${history[y]}` : `${y} - nieuw in de lijst`).join('  ·  ')}{liveRank ? `${years.length ? '  ·  ' : ''}Dit jaar #${liveRank}` : ''}</small>
}

function Artwork({title,artist}:{title:string;artist:string}) {
  const [url,setUrl]=useState(''); const ref=useRef<HTMLSpanElement>(null)
  useEffect(()=>{
    const node=ref.current; if(!node) return
    let active=true
    const norm=(v:string)=>v.toLocaleLowerCase('nl-NL').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,'and').replace(/[^a-z0-9]/g,'')
    const titleKey=norm(title), artistKey=norm(artist)
    const legacyKey=`top2000-art-${title}-${artist}`
    const cacheKey=`top2000-art-v4-${title}-${artist}`
    const matchScore=(candidateTitle:string,candidateArtist:string)=>{
      const t=norm(candidateTitle), a=norm(candidateArtist)
      if(!t||!a) return 0
      const titleExact=t===titleKey, artistExact=a===artistKey
      const titleNear=t.includes(titleKey)||titleKey.includes(t)
      const artistNear=a.includes(artistKey)||artistKey.includes(a)
      if(titleExact&&artistExact) return 100
      if(titleNear&&artistNear) return 75+(titleExact?12:0)+(artistExact?13:0)
      const titleTokens=titleKey.match(/[a-z0-9]{2,}/g)||[]
      const artistTokens=artistKey.match(/[a-z0-9]{2,}/g)||[]
      const titleCoverage=titleTokens.length?titleTokens.filter(x=>t.includes(x)).length/titleTokens.length:0
      const artistCoverage=artistTokens.length?artistTokens.filter(x=>a.includes(x)).length/artistTokens.length:0
      return Math.round(titleCoverage*35+artistCoverage*45)
    }
    const load=async()=>{
      // Een centrale, vooraf verzamelde hoesindex heeft voorrang. Zo hoeft niet
      // iedere browser opnieuw naar dezelfde afbeelding te zoeken.
      const knownCover=await findCachedAlbumCover(title,artist)
      if(knownCover.known && knownCover.imageUrl){if(active)setUrl(knownCover.imageUrl);return}
      // Hergebruik daarna de bewezen covers uit eerdere versies, ook bij een centrale negatieve match.
      const old=window.localStorage.getItem(legacyKey)
      if(old){if(active){setUrl(old);window.localStorage.setItem(cacheKey,old)}return}
      const cached=window.localStorage.getItem(cacheKey)
      if(cached!==null){if(active)setUrl(cached);return}
      // Een centrale negatieve match voorkomt nieuwe zoekacties bij elk bezoek.
      // A central negative result only means the earlier providers failed; still try the new Wikipedia fallback.
      let art=''
      try {
        const response=await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(`${title} ${artist}`)}&entity=song&limit=18`)
        if(response.ok){
          const data=await response.json()
          const ranked=(data.results??[]).map((r:any)=>({r,score:matchScore(r.trackName||'',r.artistName||'')})).sort((a:any,b:any)=>b.score-a.score)
          const hit=ranked.find((x:any)=>x.score>=70)?.r
          art=hit?.artworkUrl100?.replace(/\d+x\d+bb/,'600x600bb')||''
        }
      } catch { /* probeer Deezer */ }
      if(!art) {
        try {
          const response=await fetch(`https://api.deezer.com/search/track?q=${encodeURIComponent(`${title} ${artist}`)}&limit=18`)
          if(response.ok){
            const data=await response.json()
            const ranked=(data.data??[]).map((r:any)=>({r,score:matchScore(r.title||'',r.artist?.name||'')})).sort((a:any,b:any)=>b.score-a.score)
            const hit=ranked.find((x:any)=>x.score>=70)?.r
            art=hit?.album?.cover_xl||hit?.album?.cover_big||hit?.album?.cover_medium||''
          }
        } catch { /* geen hoes beschikbaar */ }
      }
      if(!art) {
        try {
          const response=await fetch(`https://musicbrainz.org/ws/2/recording/?query=${encodeURIComponent(`recording:"${title}" AND artist:"${artist}"`)}&fmt=json&limit=8`,{headers:{Accept:'application/json'}})
          if(response.ok){
            const data=await response.json()
            const ranked=(data.recordings??[]).map((r:any)=>({r,score:matchScore(r.title||'',(r['artist-credit']??[]).map((a:any)=>a.name||a.artist?.name||'').join(' '))})).sort((a:any,b:any)=>b.score-a.score)
            const release=ranked.find((x:any)=>x.score>=70)?.r?.releases?.[0]?.id
            if(release){const cover=await fetch(`https://coverartarchive.org/release/${release}`);if(cover.ok){const coverData=await cover.json();art=coverData.images?.find((x:any)=>x.front)?.thumbnails?.large||coverData.images?.[0]?.thumbnails?.large||''}}
          }
        } catch { /* optionele derde bron */ }
      }
      // Wikipedia is the final fallback, and only an explicit cover/image field
      // from a song, single or album infobox is accepted (never a generic artist photo).
      if(!art) {
        try {
          const response=await fetch(`/api/wikipedia-cover?title=${encodeURIComponent(title)}&artist=${encodeURIComponent(artist)}`)
          if(response.ok){const data=await response.json();art=typeof data.imageUrl==='string'?data.imageUrl:''}
        } catch { /* geen hoes beschikbaar; placeholder blijft staan */ }
      }
      window.localStorage.setItem(cacheKey,art)
      if(active)setUrl(art)
    }
    if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){void load();observer.disconnect()}},{rootMargin:'220px'});observer.observe(node);return()=>{active=false;observer.disconnect()}}
    void load(); return()=>{active=false}
  },[title,artist])
  const handleImageError=()=>{
    // Een URL kan in de index of browsercache staan maar later onbereikbaar blijken.
    // Verwijder die kandidaat en toon direct dezelfde nette placeholder als bij een ontbrekende hoes.
    setUrl('')
    try {
      window.localStorage.removeItem(`top2000-art-${title}-${artist}`)
      window.localStorage.setItem(`top2000-art-v4-${title}-${artist}`,'')
    } catch { /* opslag kan door browserinstellingen geblokkeerd zijn */ }
  }
  return <span className="track-artwork" ref={ref}>{url?<img src={url} alt="" aria-hidden="true" loading="lazy" decoding="async" onError={handleImageError}/>:<span className="art-placeholder"><Music2 size={15}/><strong>{title}</strong><small>{artist}</small></span>}</span>
}

function playerTone(uid:string) { const tones=['#6f9d98','#8d79a8','#b18a62','#7189ad','#9b7882','#8b9b70']; let hash=0; for(let i=0;i<uid.length;i++) hash=(hash*31+uid.charCodeAt(i))|0; return tones[Math.abs(hash)%tones.length] }

function AvatarStack({people,compact=false}:{people:Array<{uid:string;displayName:string;photoData?:string|null}>;compact?:boolean}) {
  const [expanded,setExpanded]=useState(false)
  const holdTimer=useRef<ReturnType<typeof setTimeout>|null>(null)
  const clearHold=()=>{if(holdTimer.current){clearTimeout(holdTimer.current);holdTimer.current=null}}
  const visible=people.slice(0,3)
  return <span className={`avatar-stack-wrap ${compact?'is-compact':''} ${expanded?'is-expanded':''}`} onPointerDown={e=>{if(e.pointerType==='touch'){clearHold();holdTimer.current=setTimeout(()=>setExpanded(true),360)}}} onPointerUp={()=>{clearHold();if(expanded)setExpanded(false)}} onPointerCancel={()=>{clearHold();setExpanded(false)}} onContextMenu={e=>e.preventDefault()} onPointerLeave={()=>{clearHold();setExpanded(false)}} aria-label={`${people.length} ${people.length===1?'koper':'kopers'}: ${people.map(p=>p.displayName).join(', ')}`}>
    <span className="avatar-stack">{visible.map(person=><span className="owner-avatar" key={person.uid} style={{'--player-tone':playerTone(person.uid)} as React.CSSProperties}><Avatar profile={{displayName:person.displayName,email:null,photoData:person.photoData}}/></span>)}{people.length>3 && <span className="avatar-stack-more">+{people.length-3}</span>}</span>
    <small className="avatar-stack-count">{people.length}× in bezit</small><span className="avatar-stack-names">{people.map(p=><span key={p.uid}>{p.displayName}</span>)}</span>
  </span>
}

function Avatar({ profile }: { profile: PlayerProfile | null }) {
  if (profile?.photoData) return <img className="avatar avatar-image" src={profile.photoData} alt="Profielfoto" />
  return <span className="avatar">{(profile?.displayName ?? 'S').slice(0,1).toUpperCase()}</span>
}

function readJsonCache<T>(key: string, maxAgeMs: number): T | null {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { savedAt:number; value:T }
    if (!parsed || Date.now()-parsed.savedAt > maxAgeMs) return null
    return parsed.value
  } catch { return null }
}
function writeJsonCache<T>(key: string, value: T) {
  try { window.localStorage.setItem(key, JSON.stringify({ savedAt:Date.now(), value })) } catch { /* opslag kan vol zijn; app blijft werken zonder cache */ }
}

function errorMessage(error: unknown) {
  const code = typeof error === 'object' && error && 'code' in error ? String((error as {code?:unknown}).code) : ''
  if (code === 'permission-denied') return 'Firestore weigert deze actie. Publiceer de firestore.rules uit deze versie in Firebase Console → Firestore Database → Rules en controleer daarna of je met het juiste account bent ingelogd.'
  if (code === 'auth/email-already-in-use') return 'Dit e-mailadres heeft al een account. Log in of gebruik eerst de bestaande e-maillink; maak geen tweede account aan.'
  if (code === 'auth/requires-recent-login') return 'Om veiligheidsredenen moet je eerst opnieuw inloggen. Log uit en gebruik een verse inloglink; stel daarna je wachtwoord in.'
  if (code === 'auth/weak-password') return 'Dit wachtwoord is te eenvoudig. Gebruik minimaal 6 tekens.'
  if (code === 'auth/operation-not-allowed') return 'E-mail/wachtwoord staat nog niet aan in Firebase Authentication → Sign-in method.'
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') return 'E-mailadres of wachtwoord klopt niet. Probeer opnieuw of gebruik Wachtwoord vergeten.'
  if (code === 'auth/too-many-requests') return 'Firebase heeft tijdelijk te veel inlogpogingen gezien. Wacht even en probeer het later opnieuw.'
  if (error instanceof Error) {
    if (error.message.includes('Missing or insufficient permissions')) return 'Firestore weigert deze actie. Publiceer de firestore.rules uit deze versie in Firebase Console → Firestore Database → Rules en controleer daarna of je met het juiste account bent ingelogd.'
    if (error.message.toLowerCase().includes('insufficient funds')) return 'Onvoldoende vrij saldo voor deze aankoop.'
    return error.message
  }
  return 'Er ging iets mis. Probeer het opnieuw.'
}

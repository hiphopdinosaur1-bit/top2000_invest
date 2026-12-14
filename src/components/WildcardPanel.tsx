import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { doc, onSnapshot, setDoc, type Firestore } from 'firebase/firestore'
import { Sparkles, Check, Lock, AlertTriangle } from 'lucide-react'
import type { Track } from '../types'

type WildcardRecord = {
  playerId: string
  targetYear: string
  title: string
  artist: string
  predictedRank: number
  createdAt: number
  updatedAt: number
}

type Props = {
  db: Firestore | null
  playerId: string
  activeEdition: string
  targetYear: string
  tracks: Track[]
  referenceReady: boolean
  submissionsOpen: boolean
}

const normalizeSongPart = (value: string) => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('nl-NL')
  .replace(/&/g, 'and')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim()
  .replace(/\s+/g, ' ')

export default function WildcardPanel({ db, playerId, activeEdition, targetYear, tracks, referenceReady, submissionsOpen }: Props) {
  const wildcardRef = useMemo(() => db && playerId ? doc(db, 'players', playerId, 'wildcards', targetYear) : null, [db, playerId, targetYear])
  const [existing, setExisting] = useState<WildcardRecord | null>(null)
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [predictedRank, setPredictedRank] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!wildcardRef) {
      setExisting(null)
      return
    }
    return onSnapshot(wildcardRef, snapshot => {
      const record = snapshot.exists() ? snapshot.data() as WildcardRecord : null
      setExisting(record)
      if (record) {
        setTitle(record.title || '')
        setArtist(record.artist || '')
        setPredictedRank(String(record.predictedRank || ''))
      } else {
        setTitle('')
        setArtist('')
        setPredictedRank('')
      }
    }, snapshotError => setError(snapshotError.message || 'Je wildcard kon niet worden geladen.'))
  }, [wildcardRef])

  const matchesCurrentList = useMemo(() => {
    const titleKey = normalizeSongPart(title)
    const artistKey = normalizeSongPart(artist)
    if (!titleKey || !artistKey) return false
    return tracks.some(track => normalizeSongPart(track.title) === titleKey && normalizeSongPart(track.artist) === artistKey)
  }, [title, artist, tracks])

  async function saveWildcard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    const cleanTitle = title.trim()
    const cleanArtist = artist.trim()
    const rank = Number(predictedRank)
    if (!db || !wildcardRef || !playerId) {
      setError('Je moet ingelogd zijn om een wildcard op te slaan.')
      return
    }
    if (!submissionsOpen) {
      setError('De wildcardinzendingen voor deze editie zijn gesloten.')
      return
    }
    if (!cleanTitle || cleanTitle.length > 120 || !cleanArtist || cleanArtist.length > 120) {
      setError('Vul een titel en artiest in van maximaal 120 tekens.')
      return
    }
    if (!Number.isInteger(rank) || rank < 1 || rank > 2000) {
      setError('Kies een verwachte positie tussen 1 en 2000.')
      return
    }
    if (matchesCurrentList) {
      setError('Dit nummer staat al in de huidige Top 2000-lijst. Een wildcard moet een mogelijke nieuwkomer zijn.')
      return
    }

    setBusy(true)
    try {
      const now = Date.now()
      await setDoc(wildcardRef, {
        playerId,
        targetYear,
        title: cleanTitle,
        artist: cleanArtist,
        predictedRank: rank,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      })
      setMessage(`Je wildcard voor de Top 2000 van ${targetYear} is opgeslagen.`)
    } catch (saveError) {
      const code = (saveError as { code?: string }).code
      setError(code === 'permission-denied'
        ? 'Opslaan geweigerd. De inzendingen zijn mogelijk gesloten of je account heeft geen toegang.'
        : (saveError as Error).message || 'Je wildcard kon niet worden opgeslagen.')
    } finally {
      setBusy(false)
    }
  }

  const locked = !submissionsOpen || !referenceReady

  return (
    <section className="panel wildcard-panel">
      <div className="panel-heading">
        <div>
          <div className="eyebrow"><Sparkles size={14}/> WILDCARD · TOEKOMSTVOORSPELLING</div>
          <h2>Welke plaat komt erin?</h2>
          <p className="muted">Voorspel één nummer dat volgens jou in de Top 2000 van {targetYear} terechtkomt, maar nog niet in de lijst van {activeEdition.replace(/^Top 2000\s*[–-]?\s*/i, '')} staat.</p>
        </div>
        <span className={locked ? 'neutral-tag wildcard-status-closed' : 'neutral-tag'}>{!referenceReady ? 'LIJST LADEN…' : locked ? <><Lock size={13}/> GESLOTEN</> : 'INZENDING OPEN'}</span>
      </div>

      <div className="wildcard-rules">
        <div><strong>1 wildcard per speler</strong><small>Je kunt je keuze aanpassen zolang beheer de inzendingen open houdt.</small></div>
        <div><strong>Geen puntenkosten</strong><small>De wildcard is een voorspelling, geen aankoop en geen portfolio-positie.</small></div>
        <div><strong>Verwachte notering</strong><small>Geef ook aan op welke positie je het nummer verwacht.</small></div>
        <div><strong>Beloning tot 500 pt</strong><small>50 pt voor een nieuwkomer; extra beloning bij een nauwkeurige positie, tot 500 pt exact.</small></div>
      </div>

      {existing && (
        <div className="wildcard-existing">
          <div className="wildcard-existing-icon"><Check size={18}/></div>
          <div><strong>Je huidige wildcard voor {targetYear}</strong><p>{existing.title} · {existing.artist}</p><small>Verwachte positie: #{existing.predictedRank} · laatst aangepast {new Date(existing.updatedAt).toLocaleString('nl-NL')}</small></div>
        </div>
      )}

      {locked ? (
        <div className="notice import-notice">{!referenceReady ? 'De lijst van ' + activeEdition.replace(/^Top 2000\s*[–-]?\s*/i, '') + ' wordt nog ingeladen. Je kunt je wildcard zo meteen insturen.' : <><Lock size={15}/> De inzendingen voor {targetYear} zijn gesloten. {existing ? 'Je opgeslagen wildcard blijft zichtbaar, maar kan niet meer worden gewijzigd.' : 'Je hebt voor deze editie geen wildcard ingestuurd.'}</>}</div>
      ) : (
        <form className="wildcard-form" onSubmit={saveWildcard}>
          <div className="wildcard-form-grid">
            <label><span>Nummer</span><input value={title} onChange={event => setTitle(event.target.value)} maxLength={120} placeholder="Bijvoorbeeld: nieuwe single" required/></label>
            <label><span>Artiest</span><input value={artist} onChange={event => setArtist(event.target.value)} maxLength={120} placeholder="Artiest of band" required/></label>
            <label className="wildcard-rank-field"><span>Verwachte positie</span><input type="number" min="1" max="2000" step="1" value={predictedRank} onChange={event => setPredictedRank(event.target.value)} placeholder="1–2000" required/></label>
          </div>
          {matchesCurrentList && <div className="notice error"><AlertTriangle size={14}/> Dit nummer staat al in de huidige lijst en kan daarom niet als wildcard worden gebruikt.</div>}
          {error && <div className="notice error">{error}</div>}
          {message && <div className="notice success"><Check size={14}/>{message}</div>}
          <div className="wildcard-form-footer"><small>{existing ? 'Je kunt je wildcard nog wijzigen zolang de inzending openstaat.' : 'Je kunt je wildcard na opslaan nog wijzigen zolang de inzending openstaat.'}</small><button className="buy-button" type="submit" disabled={busy || matchesCurrentList || !title.trim() || !artist.trim() || !predictedRank}>{busy ? 'Opslaan…' : existing ? 'Wildcard bijwerken' : 'Wildcard insturen'}</button></div>
        </form>
      )}
      <p className="chart-disclaimer">Je wildcard is niet zichtbaar voor andere spelers; beheer heeft toegang voor controle. De inzending verandert niets aan je saldo, je portfolio-capaciteit of je bestaande aankopen.</p>
    </section>
  )
}

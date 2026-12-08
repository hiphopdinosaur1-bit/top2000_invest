import { useEffect, useMemo, useState } from 'react'
import { collection, collectionGroup, doc, getDocs, query, runTransaction, serverTimestamp, where, type Firestore } from 'firebase/firestore'
import { Check, Search, ShieldCheck, X } from 'lucide-react'
import type { Track } from '../types'
import { wildcardReward } from '../lib/wildcards'

type WildcardSubmission = {
  id: string
  playerId: string
  targetYear: string
  title: string
  artist: string
  predictedRank: number
  createdAt: number
}

type Props = { db: Firestore | null; editionId: string; editionName: string; year: string; onPendingChange?: (pending: number) => void }

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('nl-NL').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ')

export default function WildcardReviewAdmin({ db, editionId, editionName, year, onPendingChange }: Props) {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [tracks, setTracks] = useState<Track[]>([])
  const [submissions, setSubmissions] = useState<WildcardSubmission[]>([])
  const [players, setPlayers] = useState<Record<string, string>>({})
  const [reviews, setReviews] = useState<Record<string, { matchedRank: number | null; score: number }>>({})
  const [queries, setQueries] = useState<Record<string, string>>({})
  const [selected, setSelected] = useState<Record<string, number | null>>({})

  useEffect(() => {
    if (!db || !editionId) return
    let cancelled = false
    setLoading(true)
    setError('')
    void (async () => {
      try {
        const [chunks, wildcardSnap, playerSnap] = await Promise.all([
          getDocs(collection(db, 'editions', editionId, 'trackChunks')),
          getDocs(query(collectionGroup(db, 'wildcards'), where('targetYear', '==', year))),
          getDocs(collection(db, 'players')),
        ])
        if (cancelled) return
        let list = chunks.docs.flatMap(chunk => (chunk.data().items ?? []) as Track[])
        if (!chunks.empty) list = list.sort((a,b) => a.rank-b.rank)
        else { const legacy = await getDocs(collection(db, 'editions', editionId, 'tracks')); list = legacy.docs.map(track => track.data() as Track).sort((a,b)=>a.rank-b.rank) }
        setTracks(list)
        setSubmissions(wildcardSnap.docs.map(s => ({ id:s.id, ...(s.data() as Omit<WildcardSubmission,'id'>) })).filter(x => x.targetYear === year).sort((a,b)=>a.predictedRank-b.predictedRank))
        setPlayers(Object.fromEntries(playerSnap.docs.map(p => [p.id, String(p.data().displayName || 'Onbekende speler')])))
        const resultSnap = await getDocs(query(collection(db, 'wildcardResults'), where('targetYear', '==', year)))
        if (cancelled) return
        const next: Record<string, { matchedRank:number|null; score:number }> = {}
        resultSnap.docs.forEach(result => { const data=result.data(); next[String(data.playerId)]={matchedRank:typeof data.matchedRank==='number'?data.matchedRank:null,score:Number(data.score||0)} })
        setReviews(next)
      } catch (e) {
        if (!cancelled) setError((e as Error).message || 'Wildcardinzendingen konden niet worden geladen.')
      } finally { if (!cancelled) setLoading(false) }
    })()
    return () => { cancelled = true }
  }, [db, editionId, year])

  const rankedTracks = useMemo(() => tracks.filter(t => Number.isInteger(t.rank) && t.rank >= 1 && t.rank <= 2000), [tracks])

  useEffect(() => { if (!loading && !error) onPendingChange?.(Math.max(0, submissions.length - Object.keys(reviews).length)) }, [loading, error, submissions.length, reviews, onPendingChange])

  function suggestedTracks(item: WildcardSubmission) {
    const defaultQuery = `${item.title} ${item.artist}`
    const rawQuery = queries[item.playerId] ?? defaultQuery
    const q = normalize(rawQuery)
    if (!q) return []
    if (rawQuery === defaultQuery) {
      const title = normalize(item.title), artist = normalize(item.artist)
      const exact = rankedTracks.filter(t => normalize(t.title) === title && normalize(t.artist) === artist)
      if (exact.length) return exact.slice(0, 8)
      const titleMatches = rankedTracks.filter(t => normalize(t.title) === title)
      if (titleMatches.length) return titleMatches.slice(0, 8)
    }
    return rankedTracks.filter(t => normalize(`${t.title} ${t.artist}`).includes(q) || q.split(' ').every(part => normalize(`${t.title} ${t.artist}`).includes(part))).slice(0, 10)
  }

  async function approve(item: WildcardSubmission, rank: number | null) {
    if (!db || saving) return
    setSaving(item.playerId)
    setError('')
    try {
      const resultRef = doc(db, 'wildcardResults', `${year}_${item.playerId}`)
      const portfolioRef = doc(db, 'portfolios', item.playerId)
      const actual = rank === null ? null : rankedTracks.find(t => t.rank === rank) ?? null
      const score = wildcardReward(item.predictedRank, actual?.rank ?? null)
      await runTransaction(db, async tx => {
        const prior = await tx.get(resultRef)
        if (prior.exists()) throw new Error('Deze wildcard is al definitief beoordeeld. Een beloning kan niet dubbel worden uitgekeerd.')
        const portfolio = await tx.get(portfolioRef)
        if (score > 0) {
          if (!portfolio.exists()) throw new Error('De speler heeft nog geen portfolio. Er kan geen beloning worden uitgekeerd.')
          const cash = Number(portfolio.data().cash || 0)
          tx.update(portfolioRef, { cash: cash + score, updatedAt: serverTimestamp() })
        }
        tx.set(resultRef, {
          playerId:item.playerId, targetYear:year, submissionId:item.id,
          submittedTitle:item.title, submittedArtist:item.artist, predictedRank:item.predictedRank,
          matchedRank:actual?.rank ?? null, officialTitle:actual?.title ?? '', officialArtist:actual?.artist ?? '',
          score, status:'approved', approvedAt:Date.now(), editionId, editionName,
        })
      })
      setReviews(current => ({...current, [item.playerId]:{matchedRank:actual?.rank ?? null,score}}))
    } catch (e) { setError((e as Error).message || 'De wildcard kon niet worden verwerkt.') }
    finally { setSaving(null) }
  }

  if (!db) return null
  return <section className="panel-subsection wildcard-review-admin">
    <div className="panel-heading"><div><div className="eyebrow"><ShieldCheck size={14}/> WILDCARDCONTROLE · {year}</div><h3>Controleer wildcardvoorspellingen</h3><p className="muted">De automatische suggestie is alleen een voorstel. Jij bevestigt de officiële overeenkomst; daarna wordt de beloning eenmalig aan het saldo toegevoegd.</p></div><span className="track-count">{submissions.length} inzendingen</span></div>
    <div className="wildcard-score-rules"><strong>Beloning</strong><span>Nummer gevonden: 50</span><span>≤ 50 plaatsen: 100</span><span>≤ 25: 150</span><span>≤ 10: 250</span><span>Exact: 500</span><span>Niet in lijst: 0</span></div>
    {error && <div className="notice error import-notice">{error}</div>}
    {loading ? <div className="chart-empty">Wildcardinzendingen en de nieuwe lijst laden…</div> : submissions.length === 0 ? <div className="chart-empty">Geen wildcardinzendingen gevonden voor {year}.</div> : <div className="wildcard-review-list">{submissions.map(item => {
      const done = reviews[item.playerId]
      const matches = suggestedTracks(item)
      const chosenRank = selected[item.playerId] ?? (matches.length === 1 ? matches[0].rank : null)
      const chosen = rankedTracks.find(t => t.rank === chosenRank)
      return <article className="wildcard-review-row" key={item.playerId}>
        <div className="wildcard-review-submission"><strong>{item.title}</strong><small>{item.artist} · voorspeld #{item.predictedRank}</small><small>Speler: {players[item.playerId] || item.playerId}</small></div>
        {done ? <div className="wildcard-review-done"><Check size={15}/><span>{done.matchedRank===null?'Niet in de lijst':`Gekoppeld aan #${done.matchedRank}`} · {done.score} punten toegekend</span></div> : <div className="wildcard-review-match">
          <label><span>Zoek / controleer officiële vermelding</span><div className="search-box"><Search size={14}/><input value={queries[item.playerId] ?? `${item.title} ${item.artist}`} onChange={e=>setQueries(v=>({...v,[item.playerId]:e.target.value}))} placeholder="Zoek titel of artiest…"/></div></label>
          <div className="wildcard-review-options">{matches.map(t=><button type="button" key={t.rank} className={chosenRank===t.rank?'wildcard-match-option selected':'wildcard-match-option'} onClick={()=>setSelected(v=>({...v,[item.playerId]:t.rank}))}>#{t.rank} · {t.title} – {t.artist}</button>)}{matches.length===0 && <small className="muted">Geen automatische suggestie. Zoek handmatig of keur af als niet aanwezig.</small>}</div>
          {chosen && <div className="wildcard-review-selected">Geselecteerd: <strong>#{chosen.rank} · {chosen.title} – {chosen.artist}</strong> · beloning {wildcardReward(item.predictedRank,chosen.rank)}</div>}
          <div className="wildcard-review-actions"><button className="buy-button" disabled={saving!==null || !chosen} onClick={()=>void approve(item,chosenRank)}>{saving===item.playerId?'Verwerken…':'Goedkeuren & belonen'}</button><button className="sell-button" disabled={saving!==null} onClick={()=>void approve(item,null)}><X size={13}/> Niet in de lijst</button></div>
        </div>}
      </article>
    })}</div>}
    <p className="chart-disclaimer">Een goedgekeurde wildcard wordt vastgelegd in het wildcardresultaat en kan niet opnieuw worden uitbetaald. Controleer de selectie zorgvuldig voordat je bevestigt.</p>
  </section>
}

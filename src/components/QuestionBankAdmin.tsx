import { useEffect, useMemo, useRef, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp, updateDoc, writeBatch, type Firestore } from 'firebase/firestore'
import { BookOpen, ExternalLink, Plus, Search, Trash2, ArrowLeft, ArrowRight, Undo2, Sparkles } from 'lucide-react'
import { expandedQuestionSeeds } from '../data/question-bank-seed'
import { evergreenQuestionSeeds } from '../data/evergreen-question-seed'

type QuestionStatus = 'draft' | 'approved' | 'archived'
type Question = {
  id: string
  intro?: string
  question: string
  options: string[]
  correctAnswer: string
  explanation: string
  category: 'Top 2000' | 'Artiesten' | 'Nummers' | 'Muziekgeschiedenis'
  difficulty: 'Makkelijk' | 'Gemiddeld' | 'Moeilijk'
  sourceTitle: string
  sourceUrl: string
  status: QuestionStatus
  editionScope: string
  editionYear?: number | null
  listFingerprint?: string | null
  generatedKey?: string | null
  createdAt?: unknown
}

const NPO_FAQ = 'https://www.nporadio2.nl/veelgestelde-vragen-over-de-top-2000'
const NPO_STATS = 'https://www.nporadio2.nl/top2000/statistieken'
const NPO_PRESS = 'https://www.nporadio2.nl/nieuws/top2000/28966656-d601-494a-8d9b-c6a8a1dec434/suzan-freek-ontvangen-npo-radio-2-top-2000-award'
const NPO_HOF = 'https://www.nporadio2.nl/top2000/nieuws/57448158-7e3f-4bcf-a9c9-7fd358920fd8/deze-artiesten-zijn-hofleverancier-van-de-npo-radio-top-2000-2025'

const starterQuestions: Omit<Question, 'id' | 'createdAt'>[] = [
  { question: 'In welk jaar werd de eerste NPO Radio 2 Top 2000 uitgezonden?', options: ['1985', '1994', '1999', '2010'], correctAnswer: '1999', explanation: 'De eerste editie van de Top 2000 was in 1999.', category: 'Top 2000', difficulty: 'Makkelijk', sourceTitle: 'NPO Radio 2 – Veelgestelde vragen', sourceUrl: NPO_FAQ, status: 'draft', editionScope: 'Permanent' },
  { question: 'Welke tune klinkt aan het begin van ieder uur tijdens de Top 2000?', options: ['Tommy Overture', 'Baba O’Riley', 'Won’t Get Fooled Again', 'Pinball Wizard'], correctAnswer: 'Tommy Overture', explanation: 'De tune is Tommy Overture van The Who.', category: 'Nummers', difficulty: 'Gemiddeld', sourceTitle: 'NPO Radio 2 – Veelgestelde vragen', sourceUrl: NPO_FAQ, status: 'draft', editionScope: 'Permanent' },
  { question: 'Welke band maakte de oorspronkelijke versie van Tommy Overture?', options: ['The Beatles', 'The Who', 'The Kinks', 'The Rolling Stones'], correctAnswer: 'The Who', explanation: 'Tommy Overture is van The Who.', category: 'Artiesten', difficulty: 'Gemiddeld', sourceTitle: 'NPO Radio 2 – Veelgestelde vragen', sourceUrl: NPO_FAQ, status: 'draft', editionScope: 'Permanent' },
  { question: 'Onder wiens leiding werd de Top 2000-tune in 1999 opnieuw opgenomen met het Metropole Orkest?', options: ['Dick Bakker', 'Ton Koopman', 'Henk Meutgeert', 'Johan de Meij'], correctAnswer: 'Dick Bakker', explanation: 'De nieuwe opname werd gemaakt door het Metropole Orkest onder leiding van Dick Bakker.', category: 'Artiesten', difficulty: 'Moeilijk', sourceTitle: 'NPO Radio 2 – Veelgestelde vragen', sourceUrl: NPO_FAQ, status: 'draft', editionScope: 'Permanent' },
  { question: 'Waarom wordt de Top 2000 zonder onderbreking uitgezonden?', options: ['Vanwege internationale radioregels', 'Omdat luisteraars de spanning van een ononderbroken lijst waardeerden', 'Omdat er maar één presentator is', 'Omdat de lijst precies zeven dagen duurt'], correctAnswer: 'Omdat luisteraars de spanning van een ononderbroken lijst waardeerden', explanation: 'NPO Radio 2 verwijst naar onderzoek waaruit bleek dat luisteraars geen onderbreking charmant vonden.', category: 'Top 2000', difficulty: 'Gemiddeld', sourceTitle: 'NPO Radio 2 – Veelgestelde vragen', sourceUrl: NPO_FAQ, status: 'draft', editionScope: 'Permanent' },
  { question: 'Welke artiest staat achter Bohemian Rhapsody?', options: ['The Beatles', 'Queen', 'David Bowie', 'Electric Light Orchestra'], correctAnswer: 'Queen', explanation: 'Bohemian Rhapsody is een nummer van Queen.', category: 'Artiesten', difficulty: 'Makkelijk', sourceTitle: 'NPO Radio 2 – Historie 27e Top 2000', sourceUrl: NPO_PRESS, status: 'draft', editionScope: 'Permanent' },
  { question: 'Welk nummer van Boudewijn de Groot werd in 2005 de nummer 1 van de Top 2000?', options: ['Testament', 'Jimmy', 'Avond', 'Het Land van Maas en Waal'], correctAnswer: 'Avond', explanation: 'Avond was de nummer 1 in 2005.', category: 'Nummers', difficulty: 'Gemiddeld', sourceTitle: 'NPO Radio 2 – Historie 27e Top 2000', sourceUrl: NPO_PRESS, status: 'draft', editionScope: 'Editiehistorie' },
  { question: 'Welk nummer stond in 2015 bovenaan de Top 2000?', options: ['Imagine', 'Yesterday', 'Let It Be', 'Hey Jude'], correctAnswer: 'Imagine', explanation: 'Imagine van John Lennon was de nummer 1 in 2015.', category: 'Nummers', difficulty: 'Gemiddeld', sourceTitle: 'NPO Radio 2 – Historie 27e Top 2000', sourceUrl: NPO_PRESS, status: 'draft', editionScope: 'Editiehistorie' },
  { question: 'Welk nummer stond zowel in 2010 als in 2014 op nummer 1?', options: ['Stairway to Heaven', 'Hotel California', 'Wish You Were Here', 'Nothing Else Matters'], correctAnswer: 'Hotel California', explanation: 'Hotel California van Eagles was in 2010 en 2014 de lijstaanvoerder.', category: 'Nummers', difficulty: 'Gemiddeld', sourceTitle: 'NPO Radio 2 – Historie 27e Top 2000', sourceUrl: NPO_PRESS, status: 'draft', editionScope: 'Editiehistorie' },
  { question: 'Welk nummer van Danny Vera bereikte in 2020 de eerste plaats?', options: ['The Weight', 'Roller Coaster', 'Pressure Makes Diamonds', 'Hold On To Let Go'], correctAnswer: 'Roller Coaster', explanation: 'Roller Coaster was in 2020 de nummer 1.', category: 'Nummers', difficulty: 'Makkelijk', sourceTitle: 'NPO Radio 2 – Historie 27e Top 2000', sourceUrl: NPO_PRESS, status: 'draft', editionScope: 'Editiehistorie' },
  { question: 'Hoeveel nummers stonden volgens NPO in iedere editie van 1999 tot en met 2025?', options: ['231', '365', '531', '700'], correctAnswer: '531', explanation: 'NPO noemt 531 nummers die in alle edities van 1999 tot en met 2025 vertegenwoordigd waren.', category: 'Top 2000', difficulty: 'Moeilijk', sourceTitle: 'NPO Radio 2 – Historie 27e Top 2000', sourceUrl: NPO_PRESS, status: 'draft', editionScope: 'T/m 2025' },
  { question: 'Welke artiestenstatistiek kun je op de officiële Top 2000-statistiekenpagina bekijken?', options: ['Alleen maandelijkse albumverkopen', 'Hoeveel noteringen artiesten op hun naam hebben', 'Concertkaartverkoop wereldwijd', 'Aantal streams per platform'], correctAnswer: 'Hoeveel noteringen artiesten op hun naam hebben', explanation: 'De officiële statistiekenpagina bevat een overzicht van populaire artiesten en hun aantal noteringen.', category: 'Artiesten', difficulty: 'Makkelijk', sourceTitle: 'NPO Radio 2 – Top 2000 in statistieken', sourceUrl: NPO_STATS, status: 'draft', editionScope: 'Permanent' },
  ...expandedQuestionSeeds,
  ...evergreenQuestionSeeds,
]

export default function QuestionBankAdmin({ db, activeEdition = 'Top 2000 2025', tracks = [] }: { db: Firestore | null; activeEdition?: string; tracks?: Array<{ rank: number; title: string; artist: string; previousRank?: number | null }> }) {
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [revealedAnswers, setRevealedAnswers] = useState<Set<string>>(() => new Set())
  const [statusFilter, setStatusFilter] = useState<'all' | QuestionStatus>('all')
  const [scopeFilter, setScopeFilter] = useState<'all' | 'always' | 'edition'>('all')
  const [yearFilter, setYearFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [reviewMode, setReviewMode] = useState(true)
  const [undoItem, setUndoItem] = useState<{ id: string; status: QuestionStatus } | null>(null)
  const pointerStart = useRef<number | null>(null)
  const activeYear = Number(activeEdition.match(/20\d{2}/g)?.at(-1) || new Date().getFullYear())
  const listFingerprint = useMemo(() => { let hash = 2166136261; const value = tracks.map(t => `${t.rank}|${t.title}|${t.artist}`).join('\n'); for (let i=0;i<value.length;i++) { hash ^= value.charCodeAt(i); hash = Math.imul(hash,16777619) }; return (hash >>> 0).toString(16) }, [tracks])
  const [draft, setDraft] = useState({ intro: '', question: '', options: ['', '', '', ''], correctAnswer: '', explanation: '', category: 'Artiesten' as Question['category'], difficulty: 'Gemiddeld' as Question['difficulty'], sourceTitle: '', sourceUrl: '', editionScope: 'Altijd' })

  async function loadQuestions() {
    if (!db) { setLoading(false); return }
    setLoading(true)
    try {
      const snap = await getDocs(query(collection(db, 'questionBank'), orderBy('question')))
      setQuestions(snap.docs.map(d => ({ id: d.id, ...d.data() } as Question)))
      setError('')
    } catch (e) { setError(e instanceof Error ? e.message : 'De vragenbank kon niet worden geladen.') }
    finally { setLoading(false) }
  }
  useEffect(() => { void loadQuestions() }, [db])

  async function addStarterSet() {
    if (!db || busy) return
    setBusy(true); setError(''); setMessage('')
    try {
      const existing = new Map(questions.map(q => [q.question.trim().toLocaleLowerCase('nl-NL'), q]))
      const missing: typeof starterQuestions = []
      const updates: Array<{id:string;question:typeof starterQuestions[number]}> = []
      const retiredQuestions = new Set([
        'Welk nummer van Herman Brood & His Wild Romance staat in de Top 2000 van 2025 op positie 246?',
        'Hoe heette het eerste liedje dat Harm Agteresch in 1975 schreef?',
        'In welk jaar werd de Rijssense Revue volgens het eigen historieoverzicht opnieuw gestart?',
        'Uit welke plaats kwam pianist Hans Miel, die de eerste Rijssense Revue begeleidde?',
        'In welk jaar werd het Rijssens Mannenkoor opgericht?'
      ])
      const retire = questions.filter(q => retiredQuestions.has(q.question.trim()) && q.status !== 'archived')
      for (const seed of starterQuestions) {
        const key = seed.question.trim().toLocaleLowerCase('nl-NL')
        const found = existing.get(key)
        if (!found) { missing.push(seed); existing.set(key, { ...seed, id: `seed-${missing.length}` } as Question); continue }
        // Refresh old concept drafts with improved distractors and story leads.
        // Approved or archived questions are left untouched.
        if (found.status === 'draft' && (JSON.stringify(found.options) !== JSON.stringify(seed.options) || found.correctAnswer !== seed.correctAnswer || found.intro !== seed.intro || found.explanation !== seed.explanation || found.sourceTitle !== seed.sourceTitle || found.sourceUrl !== seed.sourceUrl)) {
          updates.push({id:found.id,question:seed})
        }
      }
      if (missing.length || updates.length || retire.length) {
        const batch = writeBatch(db)
        for (const q of missing) batch.set(doc(collection(db, 'questionBank')), { ...q, createdAt: serverTimestamp(), updatedAt: serverTimestamp(), schemaVersion: 2 })
        for (const item of updates) batch.update(doc(db, 'questionBank', item.id), { ...item.question, updatedAt: serverTimestamp(), schemaVersion: 2 })
        for (const item of retire) batch.update(doc(db, 'questionBank', item.id), { status: 'archived', updatedAt: serverTimestamp() })
        await batch.commit()
      }
      await loadQuestions()
      setMessage(`${missing.length} nieuwe vragen toegevoegd, ${updates.length} conceptvragen bijgewerkt en ${retire.length} niet-relevante regiovragen gearchiveerd. Nieuwe vragen blijven concept totdat je ze goedkeurt.`)
    } catch (e) { setError(e instanceof Error ? e.message : 'De startset kon niet worden toegevoegd of bijgewerkt.') }
    finally { setBusy(false) }
  }
  function getQuestionYear(q: Question): number | null {
    const fromField = Number(q.editionYear)
    if (Number.isInteger(fromField) && fromField >= 1999 && fromField <= 2100) return fromField
    const match = `${q.editionScope || ''} ${q.sourceTitle || ''}`.match(/(?:Top 2000|Editie|edition)\s*(20\d{2})/i)
    return match ? Number(match[1]) : null
  }
  async function archiveEditionQuestions(year: number) {
    if (!db || busy) return
    const targets = questions.filter(q => getQuestionYear(q) === year && q.status !== 'archived')
    if (!targets.length) { setMessage(`Geen actieve vragen gevonden die specifiek aan ${year} gekoppeld zijn.`); return }
    if (!window.confirm(`Weet je zeker dat je ${targets.length} vraag/vragen voor de editie ${year} wilt archiveren? Ze verdwijnen uit toekomstige quizselecties, maar blijven bewaard in het archief.`)) return
    setBusy(true); setError(''); setMessage('')
    try {
      for (let offset = 0; offset < targets.length; offset += 450) {
        const batch = writeBatch(db)
        targets.slice(offset, offset + 450).forEach(q => batch.update(doc(db, 'questionBank', q.id), { status: 'archived', archivedAt: serverTimestamp(), updatedAt: serverTimestamp() }))
        await batch.commit()
      }
      await loadQuestions()
      setMessage(`${targets.length} editievragen van ${year} gearchiveerd. Algemene vragen en vragen over andere edities zijn ongemoeid gelaten.`)
    } catch (e) { setError(e instanceof Error ? e.message : `Vragen voor ${year} konden niet worden gearchiveerd.`) }
    finally { setBusy(false) }
  }

  async function addQuestion() {
    if (!db || busy) return
    const options = draft.options.map(x => x.trim()).filter(Boolean)
    if (!draft.question.trim() || options.length < 2 || !draft.correctAnswer.trim() || !options.includes(draft.correctAnswer.trim()) || !draft.sourceTitle.trim() || !/^https:\/\//.test(draft.sourceUrl.trim())) {
      setError('Vul de vraag, minimaal twee antwoordopties, het juiste antwoord en een geldige HTTPS-bron in.'); return
    }
    setBusy(true); setError(''); setMessage('')
    try {
      await addDoc(collection(db, 'questionBank'), { ...draft, question: draft.question.trim(), options, correctAnswer: draft.correctAnswer.trim(), explanation: draft.explanation.trim(), sourceTitle: draft.sourceTitle.trim(), sourceUrl: draft.sourceUrl.trim(), status: 'draft', editionYear: Number(draft.editionScope.match(/20\d{2}/)?.[0]) || null, listFingerprint: Number(draft.editionScope.match(/20\d{2}/)?.[0]) === activeYear ? listFingerprint : null, createdAt: serverTimestamp(), updatedAt: serverTimestamp(), schemaVersion: 1 })
      setDraft({ intro: '', question: '', options: ['', '', '', ''], correctAnswer: '', explanation: '', category: 'Artiesten', difficulty: 'Gemiddeld', sourceTitle: '', sourceUrl: '', editionScope: 'Altijd' })
      setShowForm(false); await loadQuestions(); setMessage('Vraag opgeslagen als concept.');
    } catch (e) { setError(e instanceof Error ? e.message : 'De vraag kon niet worden opgeslagen.') }
    finally { setBusy(false) }
  }
  async function changeStatus(q: Question, status: QuestionStatus) {
    if (!db || busy) return
    setBusy(true); setError('')
    try { await updateDoc(doc(db, 'questionBank', q.id), { status, updatedAt: serverTimestamp() }); await loadQuestions() }
    catch (e) { setError(e instanceof Error ? e.message : 'Status kon niet worden gewijzigd.') }
    finally { setBusy(false) }
  }
  async function reviewQuestion(q: Question, status: 'approved' | 'archived') {
    setUndoItem({ id: q.id, status: q.status })
    await changeStatus(q, status)
  }
  async function undoReview() {
    if (!undoItem || !db || busy) return
    const q = questions.find(item => item.id === undoItem.id)
    if (!q) return
    await changeStatus(q, undoItem.status)
    setUndoItem(null)
  }
  async function generateEditionQuestions() {
    if (!db || busy || tracks.length < 10) { setError('De actieve Top 2000-lijst is niet beschikbaar of bevat te weinig nummers.'); return }
    setBusy(true); setError(''); setMessage('')
    try {
      const year = activeYear
      const targetRanks = [19, 73, 137, 246, 311, 418, 527, 673, 748, 891, 966, 1041, 1128, 1276, 1389, 1488, 1561, 1643, 1718, 1794, 1886, 1941, 1977, 1994]
      const targets = targetRanks.map(rank => tracks.find(track => track.rank === rank)).filter((track): track is typeof tracks[number] => Boolean(track))
      const existingKeys = new Set(questions.filter(q => q.editionYear === year && q.listFingerprint === listFingerprint).map(q => q.generatedKey).filter(Boolean))
      const generated = targets.map((target, index) => {
        const pool = tracks.filter(track => track.rank !== target.rank && Math.abs(track.rank-target.rank) > 80)
        const distractors: string[] = []
        while (distractors.length < 3 && pool.length) {
          const candidateIndex = Math.floor(Math.random() * pool.length)
          const candidate = pool.splice(candidateIndex, 1)[0]
          const label = `${candidate.title} – ${candidate.artist}`
          if (label !== `${target.title} – ${target.artist}` && !distractors.includes(label)) distractors.push(label)
        }
        const correct = `${target.title} – ${target.artist}`
        const options = [correct, ...distractors].sort(() => Math.random() - 0.5)
        return { intro: `Stel: je hoort dit nummer tijdens de Top 2000 en wilt weten hoe diep het in de lijst staat. De editie ${year} bevat 2.000 noteringen; niet alleen de usual suspects tellen mee.`, question: `Welk nummer staat in de Top 2000 van ${year} op positie #${target.rank}?`, options, correctAnswer: correct, explanation: `Volgens de door de beheerder geüploade Top 2000-lijst van ${year} staat ${correct} op positie #${target.rank}.`, category: 'Top 2000' as const, difficulty: index < 3 ? 'Moeilijk' as const : 'Gemiddeld' as const, sourceTitle: `Geüploade Top 2000-lijst ${year}`, sourceUrl: 'https://www.nporadio2.nl/top2000', status: 'draft' as const, editionScope: `Editie ${year}`, editionYear: year, listFingerprint, generatedKey: `rank-${target.rank}` }
      }).filter(q => !existingKeys.has(q.generatedKey))
      if (generated.length) {
        const batch = writeBatch(db)
        generated.forEach(q => batch.set(doc(collection(db, 'questionBank')), { ...q, createdAt: serverTimestamp(), updatedAt: serverTimestamp(), schemaVersion: 2 }))
        await batch.commit()
      }
      await loadQuestions()
      setMessage(`${generated.length} nieuwe conceptvragen gemaakt voor de Top 2000 van ${year}. Ze zijn gekoppeld aan deze exacte lijstversie en moeten eerst worden beoordeeld.`)
    } catch (e) { setError(e instanceof Error ? e.message : 'De editievragen konden niet worden gegenereerd.') }
    finally { setBusy(false) }
  }
  async function removeQuestion(q: Question) {
    if (!db || busy || !window.confirm(`Vraag definitief verwijderen?\n\n${q.question}`)) return
    setBusy(true); setError('')
    try { await deleteDoc(doc(db, 'questionBank', q.id)); await loadQuestions(); setMessage('Vraag verwijderd.') }
    catch (e) { setError(e instanceof Error ? e.message : 'Vraag kon niet worden verwijderd.') }
    finally { setBusy(false) }
  }

  const filtered = useMemo(() => questions.filter(q => (statusFilter === 'all' || q.status === statusFilter) && (scopeFilter === 'all' || (scopeFilter === 'always' ? ['Permanent','Altijd','Editiehistorie'].includes(q.editionScope) : !['Permanent','Altijd','Editiehistorie'].includes(q.editionScope))) && (yearFilter === 'all' || String(getQuestionYear(q) || '') === yearFilter) && `${q.question} ${q.category} ${q.sourceTitle}`.toLocaleLowerCase('nl-NL').includes(search.toLocaleLowerCase('nl-NL'))), [questions, statusFilter, scopeFilter, yearFilter, search])
  const reviewQueue = filtered.filter(q => q.status === 'draft')
  const reviewCard = reviewQueue[0] ?? null
  const swipe = (delta: number) => { if (!reviewCard || busy || Math.abs(delta) < 70) return; void reviewQuestion(reviewCard, delta > 0 ? 'approved' : 'archived') }
  const count = (status: QuestionStatus) => questions.filter(q => q.status === status).length

  return <div className="question-bank-admin">
    <div className="question-bank-intro"><div><div className="eyebrow"><BookOpen size={14}/> CONTENTLAB · ALLEEN BEHEER</div><h3>Vragenbank – contentvoorraad</h3><p className="muted">Verzamel en controleer vragen over de Top 2000, nummers en artiesten. De importset bevat {starterQuestions.length} startvragen. Beoordeel concepten met een swipe: rechts goedkeuren, links afwijzen. Afgewezen vragen blijven bewaard in het archief.</p></div><span className="neutral-tag">BEHEER PRIVÉ</span></div>
    <div className="question-bank-stats"><div><strong>{questions.length}</strong><small>Totaal</small></div><div><strong>{count('draft')}</strong><small>Concept</small></div><div><strong>{count('approved')}</strong><small>Goedgekeurd</small></div><div><strong>{count('archived')}</strong><small>Gearchiveerd</small></div></div>
    <div className="question-bank-sources"><strong>Bronnenbeleid</strong><p><b>NPO Radio 2</b> is de primaire bron voor Top 2000-regels, de officiële editiehistorie en gepubliceerde artiestenstatistieken. Vragen over posities en eerste verschijningen zijn afgeleid van het meegeleverde historische projectoverzicht (1999–2025); de uitleg benoemt dat expliciet, zodat dit niet wordt verward met releasejaren. Voor aanvullende artiestenmetadata blijven <b>MusicBrainz</b> en <b>Wikidata</b> mogelijke controlebronnen. Iedere vraag heeft een bronlink en toelichting. De vragen zijn zelf geformuleerd en geen overgenomen quizvragen. Let op: het projectbestand bevat 4.925 unieke rijen, terwijl een NPO-artikel voor 2025 4.927 nummers noemt; daarom gebruiken we geen vragen over het totale aantal unieke nummers totdat die twee ontbrekende records zijn uitgezocht.</p><div className="question-source-links"><a href={NPO_STATS} target="_blank" rel="noreferrer">NPO Top 2000-statistieken <ExternalLink size={12}/></a><a href={NPO_FAQ} target="_blank" rel="noreferrer">NPO veelgestelde vragen <ExternalLink size={12}/></a><a href={NPO_HOF} target="_blank" rel="noreferrer">NPO hofleveranciers 2025 <ExternalLink size={12}/></a><a href="https://musicbrainz.org/doc/MusicBrainz_API" target="_blank" rel="noreferrer">MusicBrainz API <ExternalLink size={12}/></a><a href="https://www.wikidata.org/wiki/Wikidata:SPARQL_query_service" target="_blank" rel="noreferrer">Wikidata SPARQL <ExternalLink size={12}/></a></div></div>
    <div className="question-bank-toolbar"><label className="search-box"><Search size={15}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Zoek vragen of bron…"/></label><select value={statusFilter} onChange={e => setStatusFilter(e.target.value as typeof statusFilter)}><option value="all">Alle statussen</option><option value="draft">Concept</option><option value="approved">Goedgekeurd</option><option value="archived">Gearchiveerd</option></select><select value={scopeFilter} onChange={e => setScopeFilter(e.target.value as typeof scopeFilter)}><option value="all">Alle geldigheid</option><option value="always">Algemene / historische vragen</option><option value="edition">Editievragen</option></select><select value={yearFilter} onChange={e => setYearFilter(e.target.value)}><option value="all">Alle jaargangen</option>{Array.from(new Set(questions.map(getQuestionYear).filter((year): year is number => year !== null))).sort((a,b)=>b-a).map(year=><option key={year} value={String(year)}>Editie {year}</option>)}</select><button className="sell-button" disabled={busy || !questions.some(q => getQuestionYear(q) === Number(yearFilter === 'all' ? activeYear : yearFilter) && q.status !== 'archived')} onClick={() => void archiveEditionQuestions(Number(yearFilter === 'all' ? activeYear : yearFilter))}>Archiveer vragen {yearFilter === 'all' ? activeYear : yearFilter}</button><button className="sell-button" onClick={() => setShowForm(v => !v)}><Plus size={14}/> Eigen vraag</button><button className="sell-button" disabled={busy || tracks.length < 10} onClick={() => void generateEditionQuestions()}><Sparkles size={14}/> Genereer vragen voor {activeYear}</button><button className="buy-button" disabled={busy} onClick={() => void addStarterSet()}>Importeer / actualiseer {starterQuestions.length} conceptvragen</button></div>
    {message && <div className="notice success import-notice">{message}</div>}{error && <div className="notice error import-notice">{error}</div>}
    <section className="question-swipe-review"><div className="question-swipe-head"><div><span className="eyebrow">SNEL BEOORDELEN</span><strong>Concepten op volgorde</strong><small>{reviewQueue.length ? `1 van ${reviewQueue.length} in deze stap · ${reviewQueue.length} te beoordelen` : 'Geen conceptvragen in deze selectie'}</small></div><button className="text-action" onClick={() => setReviewMode(value => !value)}>{reviewMode ? 'Verberg beoordeling' : 'Toon beoordeling'}</button></div>
      {reviewMode && reviewCard && <article className="question-swipe-card" tabIndex={0} role="group" aria-label="Beoordeel vraag; pijltje links wijst af, pijltje rechts keurt goed" onKeyDown={event => { if (event.key === 'ArrowLeft') { event.preventDefault(); void reviewQuestion(reviewCard, 'archived') } else if (event.key === 'ArrowRight') { event.preventDefault(); void reviewQuestion(reviewCard, 'approved') } }} onPointerDown={event => { pointerStart.current = event.clientX; event.currentTarget.setPointerCapture(event.pointerId) }} onPointerUp={event => { if (pointerStart.current !== null) swipe(event.clientX - pointerStart.current); pointerStart.current = null }} onPointerCancel={() => { pointerStart.current = null }}>
        <div className="question-meta">{reviewCard.category} · {reviewCard.difficulty} · {reviewCard.editionScope === 'Permanent' ? 'Altijd' : reviewCard.editionScope}</div>{reviewCard.intro&&<p className="quiz-story-intro">{reviewCard.intro}</p>}<h4>{reviewCard.question}</h4><ol type="A">{reviewCard.options.map((option, index) => <li key={`${reviewCard.id}-${index}`} className={revealedAnswers.has(reviewCard.id) && option === reviewCard.correctAnswer ? 'is-correct' : ''}>{option}{revealedAnswers.has(reviewCard.id) && option === reviewCard.correctAnswer ? ' ✓' : ''}</li>)}</ol>
        {revealedAnswers.has(reviewCard.id) ? <><p className="muted question-explanation">**Antwoord:** {reviewCard.correctAnswer}{reviewCard.explanation ? ` · ${reviewCard.explanation}` : ''}</p><button className="text-action" onClick={() => setRevealedAnswers(current => { const next = new Set(current); next.delete(reviewCard.id); return next })}>Verberg antwoord en uitleg</button></> : <button className="sell-button" onClick={() => setRevealedAnswers(current => new Set(current).add(reviewCard.id))}>Toon antwoord en uitleg</button>}
        <div className="question-swipe-actions"><button className="question-reject" disabled={busy} onClick={() => void reviewQuestion(reviewCard, 'archived')}><ArrowLeft size={17}/> Afwijzen</button><button className="question-approve" disabled={busy} onClick={() => void reviewQuestion(reviewCard, 'approved')}>Goedkeuren <ArrowRight size={17}/></button></div><small className="chart-disclaimer">Sleep naar links om af te wijzen of naar rechts om goed te keuren. Pijltje links/rechts en de knoppen werken ook.</small>
      </article>}
      {reviewMode && !reviewCard && <div className="chart-empty">Alle conceptvragen in deze selectie zijn beoordeeld.</div>}
      {undoItem && <button className="text-action question-undo" disabled={busy} onClick={() => void undoReview()}><Undo2 size={14}/> Laatste beoordeling ongedaan maken</button>}
    </section>
    {showForm && <div className="question-editor"><h4>Nieuwe vraag toevoegen</h4><label>Verhaal vooraf (optioneel)<textarea value={draft.intro} onChange={e => setDraft(d => ({...d,intro:e.target.value}))} rows={3} placeholder="Een korte introductie die naar de vraag leidt…"/></label><label>Vraag<input value={draft.question} onChange={e => setDraft(d => ({...d, question:e.target.value}))} placeholder="Bijvoorbeeld: Welke band bracht…?"/></label><div className="question-option-grid">{draft.options.map((option,i)=><label key={i}>Antwoord {i+1}<input value={option} onChange={e => setDraft(d => ({...d, options:d.options.map((v,j)=>j===i?e.target.value:v)}))}/></label>)}</div><label>Juiste antwoord<select value={draft.correctAnswer} onChange={e => setDraft(d => ({...d,correctAnswer:e.target.value}))}><option value="">Kies het juiste antwoord…</option>{draft.options.filter(x=>x.trim()).map(x=><option key={x} value={x.trim()}>{x}</option>)}</select></label><label>Toelichting<textarea value={draft.explanation} onChange={e => setDraft(d => ({...d,explanation:e.target.value}))} rows={2}/></label><div className="question-option-grid"><label>Categorie<select value={draft.category} onChange={e => setDraft(d => ({...d,category:e.target.value as Question['category']}))}><option>Artiesten</option><option>Top 2000</option><option>Nummers</option><option>Muziekgeschiedenis</option></select></label><label>Moeilijkheid<select value={draft.difficulty} onChange={e => setDraft(d => ({...d,difficulty:e.target.value as Question['difficulty']}))}><option>Makkelijk</option><option>Gemiddeld</option><option>Moeilijk</option></select></label><label>Geldigheid<select value={draft.editionScope} onChange={e => setDraft(d => ({...d,editionScope:e.target.value}))}><option>Altijd</option><option>Editiehistorie</option>{[activeYear - 1, activeYear, activeYear + 1].map(year => <option key={year}>Editie {year}</option>)}</select></label></div><div className="question-option-grid"><label>Bronnaam<input value={draft.sourceTitle} onChange={e => setDraft(d => ({...d,sourceTitle:e.target.value}))} placeholder="Naam van de bron"/></label><label>Bron-URL (https)<input value={draft.sourceUrl} onChange={e => setDraft(d => ({...d,sourceUrl:e.target.value}))} placeholder="https://…"/></label></div><div className="question-editor-actions"><button className="sell-button" onClick={() => setShowForm(false)}>Annuleren</button><button className="buy-button" disabled={busy} onClick={() => void addQuestion()}>Opslaan als concept</button></div></div>}
    {loading ? <div className="chart-empty">Vragenbank laden…</div> : filtered.length ? <div className="question-list">{filtered.map(q => <article className="question-card" key={q.id}><div className="question-card-top"><div><span className="question-meta">{q.category} · {q.difficulty} · {q.editionScope === 'Permanent' ? 'Altijd' : q.editionScope}</span>{q.intro&&<p className="quiz-story-intro">{q.intro}</p>}<h4>{q.question}</h4></div><select aria-label={`Status van ${q.question}`} value={q.status} disabled={busy} onChange={e => void changeStatus(q,e.target.value as QuestionStatus)}><option value="draft">Concept</option><option value="approved">Goedgekeurd</option><option value="archived">Gearchiveerd</option></select></div><ol type="A">{q.options.map((o,i)=><li className={revealedAnswers.has(q.id) && o===q.correctAnswer?'is-correct':''} key={`${q.id}-${i}`}>{o}{revealedAnswers.has(q.id) && o===q.correctAnswer?' ✓':''}</li>)}</ol>{revealedAnswers.has(q.id) ? <>{q.explanation && <p className="muted question-explanation">{q.explanation}</p>}<button className="text-action question-answer-toggle" type="button" onClick={() => setRevealedAnswers(current => { const next = new Set(current); next.delete(q.id); return next })}>Verberg antwoord en uitleg</button></> : <button className="sell-button question-answer-toggle" type="button" onClick={() => setRevealedAnswers(current => new Set(current).add(q.id))}>Toon antwoord en uitleg</button>}<div className="question-card-foot"><a href={q.sourceUrl} target="_blank" rel="noreferrer">{q.sourceTitle} <ExternalLink size={12}/></a><button className="text-action" disabled={busy} onClick={() => void removeQuestion(q)}><Trash2 size={13}/> Verwijderen</button></div></article>)}</div> : <div className="chart-empty">{questions.length ? 'Geen vragen gevonden met deze filters.' : 'De vragenbank is nog leeg. Importeer de conceptvragen om te beginnen.'}</div>}
    <p className="chart-disclaimer">Goedgekeurde algemene vragen (Altijd/Permanent/Editiehistorie) kunnen in de wekelijkse spelersquiz verschijnen. Editiegebonden vragen blijven gekoppeld aan hun eigen jaargang.</p>
  </div>
}

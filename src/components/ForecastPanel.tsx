import { useEffect, useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Search, TrendingUp, Radio, Activity, ShieldCheck, Music2 } from 'lucide-react'
import { doc, onSnapshot } from 'firebase/firestore'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Holding, Track } from '../types'
import { db } from '../lib/firebase'
import { forecastTrack, formatTrendDirection, getEditionYear, getForecastBacktest, hasHistoricalMatch, trendColor } from '../lib/forecast'

type TrendSource = { name: string; available: boolean; chartCount: number; matchedTracks: number; error: string | null; stale?: boolean }
type TrendRow = { rank: number; title: string; artist: string; appleRank: number | null; deezerRank: number | null; googleTrend: boolean; googleTerms: string[]; googleTraffic: string | null; score: number | null; sourceCount: number; previousScore?: number | null; deltaScore?: number | null }
type TrendSnapshot = { editionId: string; generatedAt: number; model: string; availableSources: number; sources: { apple: TrendSource; deezer: TrendSource; google: TrendSource }; rows: TrendRow[]; previousGeneratedAt?: number | null }
type Props = { holdings: Holding[]; tracks: Track[]; activeEdition: string; activeEditionId: string }
type ForecastChartPoint = { year: string; actual: number | undefined; allTime: number | undefined; recent: number | undefined }
const number = (value: number | null) => value === null ? '—' : `#${Math.round(value).toLocaleString('nl-NL')}`
const editionKey = (id: string, label: string) => (id || label.toLocaleLowerCase('nl-NL').replace(/[^a-z0-9_-]+/g, '-').replace(/^-|-$/g, '') || 'current').slice(0, 120)

export default function ForecastPanel({ holdings, tracks, activeEdition, activeEditionId }: Props) {
  const [selectedRank, setSelectedRank] = useState<number>(holdings[0]?.rank ?? tracks[0]?.rank ?? 1)
  const [search, setSearch] = useState('')
  const [trendSnapshot, setTrendSnapshot] = useState<TrendSnapshot | null>(null)
  const [section, setSection] = useState<'forecast' | 'momentum' | 'validation'>('forecast')
  const [trendError, setTrendError] = useState('')
  const backtest = useMemo(() => getForecastBacktest(), [])
  const currentEditionKey = editionKey(activeEditionId, activeEdition)
  const selectedTrack = tracks.find(track => track.rank === selectedRank) ?? holdings.find(track => track.rank === selectedRank) ?? null
  const selectedForecast = useMemo(() => selectedTrack ? forecastTrack(selectedTrack, activeEdition) : null, [selectedTrack, activeEdition])
  const portfolioForecasts = useMemo(() => holdings.map(holding => ({ holding, forecast: forecastTrack(holding, activeEdition) })), [holdings, activeEdition])
  const suggestions = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('nl-NL')
    if (!term) return []
    return tracks.filter(track => `${track.title} ${track.artist} ${track.rank}`.toLocaleLowerCase('nl-NL').includes(term)).slice(0, 8)
  }, [search, tracks])
  const chartData = useMemo(() => {
    if (!selectedForecast) return []
    const points = selectedForecast.points
    const latest = points[points.length - 1]
    const startYear = Math.max(points[0]?.year ?? selectedForecast.currentYear, selectedForecast.currentYear - 14)
    const visible = points.filter(point => point.year >= startYear)
    const data: ForecastChartPoint[] = visible.map(point => ({ year: String(point.year), actual: point.rank, allTime: undefined, recent: undefined }))
    if (latest && data.length) {
      data[data.length - 1].allTime = latest.rank
      data[data.length - 1].recent = latest.rank
      if (selectedForecast.allTime.rank !== null || selectedForecast.recent.rank !== null) {
        data.push({ year: String(selectedForecast.targetYear), actual: undefined, allTime: selectedForecast.allTime.rank ?? undefined, recent: selectedForecast.recent.rank ?? undefined })
      }
    }
    return data
  }, [selectedForecast])
  const allTimeAvailable = portfolioForecasts.filter(row => row.forecast.matchedHistoricalData && row.forecast.allTime.observations >= 2 && row.forecast.allTime.rank !== null)
  const exactHistoricalMatches = portfolioForecasts.filter(row => row.forecast.matchedHistoricalData).length
  const historicalCoverage = useMemo(() => tracks.filter(hasHistoricalMatch).length, [tracks])
  const recentAvailable = portfolioForecasts.filter(row => row.forecast.recent.observations >= 2 && row.forecast.recent.rank !== null)
  const average = (values: Array<{ forecast: ReturnType<typeof forecastTrack> }>, key: 'allTime' | 'recent') => values.length ? Math.round(values.reduce((sum, row) => sum + (row.forecast[key].rank ?? 0), 0) / values.length) : null
  const averageAll = average(allTimeAvailable, 'allTime')
  const averageRecent = average(recentAvailable, 'recent')
  const trendByRank = useMemo(() => new Map((trendSnapshot?.rows ?? []).map(row => [row.rank, row])), [trendSnapshot])
  const selectedTrend = selectedTrack ? trendByRank.get(selectedTrack.rank) ?? null : null
  const trendMatchedCount = trendSnapshot?.rows.filter(row => row.appleRank !== null || row.deezerRank !== null).length ?? 0
  const googleContextCount = trendSnapshot?.rows.filter(row => row.googleTrend).length ?? 0
  const isNewTrendModel = trendSnapshot?.model === 'cross-source-chart-presence-v2'
  const backtestCards = [
    { key: 'baseline', label: 'Laatste bekende positie', description: 'Vasthouden aan de meest recente notering', metric: backtest.baseline },
    { key: 'recent', label: 'Lineaire trend · 5 jaar', description: 'Regressie op de laatste vijf kalenderjaren', metric: backtest.recent },
    { key: 'allTime', label: 'Lineaire trend · volledig', description: 'Regressie op alle eerdere noteringen', metric: backtest.allTime }
  ]

  useEffect(() => {
    if (!db || !currentEditionKey) return
    return onSnapshot(doc(db, 'musicTrendSnapshots', currentEditionKey), snapshot => {
      setTrendSnapshot(snapshot.exists() ? snapshot.data() as TrendSnapshot : null)
      setTrendError('')
    }, () => setTrendError('Trendgegevens konden niet live uit de database worden geladen.'))
  }, [currentEditionKey])

  const trendLabel = (row: TrendRow | null) => {
    if (trendSnapshot && !isNewTrendModel) return 'Oudere scoreformule · niet vergelijkbaar'
    if (!row || row.score === null) return 'Niet gevonden in de beschikbare muziekcharts'
    if (row.deltaScore !== null && row.deltaScore !== undefined) return row.deltaScore > 4 ? 'Momentum neemt toe' : row.deltaScore < -4 ? 'Momentum neemt af' : 'Vrij stabiel sinds vorige meting'
    if (row.sourceCount > 0) return 'Aanwezig in actuele muziekcharts'
    return 'Niet gevonden in actuele muziekcharts'
  }

  return <section className="panel forecast-panel">
    <div className="panel-heading">
      <div><div className="eyebrow"><TrendingUp size={14}/> TOP 2000 ANALYSE</div><h2>Prognose van je platen.</h2><p className="muted">Historische verwachtingen, actuele muziektrends en controle van het voorspelmodel.</p></div>
      <span className="track-count">Doeljaar {portfolioForecasts[0]?.forecast.targetYear ?? getEditionYear(activeEdition) + 1}</span>
    </div>

    <div className="forecast-disclaimer"><strong>Modelindicatie, geen uitslagvoorspelling.</strong><span>De historische prognose gebruikt Top 2000-noteringen. Een nummer dat een jaar niet voorkomt, wordt als afwezig behandeld en niet als positie 2001. Nieuwe nummers en grote trendbreuken blijven onzeker.</span><small>Historische dekking van deze lijst: {historicalCoverage.toLocaleString('nl-NL')} / {tracks.length.toLocaleString('nl-NL')} nummers exact gekoppeld op titel én artiest.</small></div>

    <div className="forecast-section-tabs" role="tablist" aria-label="Onderdelen prognose">
      <button type="button" role="tab" aria-selected={section === 'forecast'} className={section === 'forecast' ? 'active' : ''} onClick={() => setSection('forecast')}><TrendingUp size={14}/> Prognose</button>
      <button type="button" role="tab" aria-selected={section === 'momentum'} className={section === 'momentum' ? 'active' : ''} onClick={() => setSection('momentum')}><Music2 size={14}/> Muziekmomentum</button>
      <button type="button" role="tab" aria-selected={section === 'validation'} className={section === 'validation' ? 'active' : ''} onClick={() => setSection('validation')}><ShieldCheck size={14}/> Modelcontrole</button>
    </div>

    {section === 'validation' && <section className="forecast-backtest" aria-label="Historische modeltest">
      <div className="forecast-backtest-heading"><div><div className="eyebrow">MODELCONTROLE · WALK-FORWARD BACKTEST</div><strong>Hoe nauwkeurig waren deze methodes achteraf?</strong><small>Testjaren {backtest.startYear}–{backtest.endYear}. Per testjaar is uitsluitend informatie uit eerdere jaren gebruikt.</small></div><span className="track-count">{backtest.targetPresentTrackYears.toLocaleString('nl-NL')} testgevallen</span></div>
      <div className="forecast-backtest-grid">{backtestCards.map(card => <article className="forecast-backtest-card" key={card.key}><strong>{card.label}</strong><small>{card.description}</small><div className="forecast-backtest-values"><span><b>{card.metric.meanAbsoluteError === null ? '—' : card.metric.meanAbsoluteError.toLocaleString('nl-NL')}</b><em>gem. afwijking</em></span><span><b>{card.metric.medianAbsoluteError === null ? '—' : card.metric.medianAbsoluteError.toLocaleString('nl-NL')}</b><em>mediane fout</em></span><span><b>{card.metric.within250 === null ? '—' : `${card.metric.within250}%`}</b><em>binnen 250 plaatsen</em></span></div><small>{card.metric.samples.toLocaleString('nl-NL')} voorspellingen · dekking {card.metric.coveragePercent}%</small></article>)}</div>
      <small className="chart-disclaimer">De fout is het absolute verschil in rangplaatsen; lager is beter. Alleen nummers die daadwerkelijk in het doeljaar voorkwamen tellen mee. De test voorspelt nog niet of een nummer volledig uit de Top 2000 verdwijnt of nieuw binnenkomt.</small>
    </section>}

    {section === 'momentum' && <div className="forecast-trends-panel">
      <div className="forecast-trends-heading"><div><div className="eyebrow"><Activity size={13}/> ACTUELE MUZIEKTRENDS</div><strong>Wat gebeurt er buiten de Top 2000?</strong><small>Automatisch bijgewerkt om 06:15, 13:15 en 20:15 (Europe/Vienna). Chartscore: Apple Music NL 50% en Deezer Global 50%. Google Trends is alleen context.</small></div></div>
      {trendSnapshot ? <>
        {!isNewTrendModel && <div className="forecast-trend-legacy">Deze meting gebruikt de oudere scoreformule. De volgende automatische meting start de nieuwe chartscore.</div>}
        <div className="forecast-trend-sources">{Object.entries(trendSnapshot.sources).map(([key, source]) => <div className={`forecast-trend-source ${source.available ? 'available' : 'unavailable'}`} key={key}><span className="source-status-dot"/><div><strong>{source.name}</strong><small>{source.stale ? `Vorige meting gebruikt · ${source.error || 'bron tijdelijk niet bereikbaar'}` : source.available ? `${source.matchedTracks} matches · ${source.chartCount} resultaten` : source.error || 'Niet beschikbaar'}</small></div></div>)}</div>
        <div className="forecast-trends-meta"><span><Radio size={12}/> {trendMatchedCount} / {tracks.length} nummers in Apple Music of Deezer</span><span>Google Trends-contextmatches: {googleContextCount}</span><span>Laatst bijgewerkt: {new Date(trendSnapshot.generatedAt).toLocaleString('nl-NL')}</span>{trendSnapshot.previousGeneratedAt ? <span>Vorige vergelijkbare meting: {new Date(trendSnapshot.previousGeneratedAt).toLocaleString('nl-NL')}</span> : <span>{isNewTrendModel ? 'Eerste meting met deze formule' : 'Nieuwe formule wordt bij automatische meting toegepast'}</span>}</div>
      </> : <div className="forecast-trends-empty">Er is nog geen automatische trendmeting opgeslagen. De eerste geplande meting vult dit overzicht.</div>}
      {trendError && <div className="forecast-trend-error">{trendError}</div>}
      {selectedTrack && <div className="forecast-momentum-selected"><div><span className="eyebrow">GESELECTEERD NUMMER</span><strong>#{selectedTrack.rank} · {selectedTrack.title}</strong><small>{selectedTrack.artist}</small></div><div className="forecast-momentum-score"><small>Chartscore</small><strong>{!isNewTrendModel || selectedTrend?.score == null ? '—' : `${selectedTrend.score}/100`}</strong><span>{trendLabel(selectedTrend)}</span></div><div className="forecast-momentum-breakdown"><span>{selectedTrend?.appleRank ? `Apple Music #${selectedTrend.appleRank}` : 'Apple Music: geen match'}</span><span>{selectedTrend?.deezerRank ? `Deezer #${selectedTrend.deezerRank}` : 'Deezer: geen match'}</span><span>{selectedTrend?.googleTrend ? `Google Trends: ${selectedTrend.googleTraffic || 'actueel'}` : 'Google Trends: geen contextmatch'}</span></div></div>}
      <small className="chart-disclaimer">Bronnen: Apple Music Top Songs Nederland, Deezer Global Top Tracks en Google Trends in vijf landen. Google Trends Trending Now bevat pieken in nieuws- en zoekopdrachten, geen doorlopende populariteitsmeting per track; daarom telt het alleen als context. Niet gevonden betekent uitsluitend dat een nummer niet in deze beperkte actuele lijsten stond.</small>
    </div>}

    {section === 'forecast' && <>
    <div className="forecast-portfolio-summary">
      <article className="forecast-summary-card"><small>Gemiddelde langetermijnprognose</small><strong>{number(averageAll)}</strong><span>{allTimeAvailable.length} van {holdings.length} posities met minimaal twee historische noteringen</span></article>
      <article className="forecast-summary-card"><small>Gemiddelde recente prognose</small><strong>{number(averageRecent)}</strong><span>Gebaseerd op de laatste vijf kalenderjaren</span></article>
      <article className="forecast-summary-card"><small>Exacte historische match</small><strong>{exactHistoricalMatches}/{holdings.length}</strong><span>Teruggevonden op titel én artiest in de database 1999–2025</span></article>
    </div>

    <div className="forecast-track-picker">
      <label htmlFor="forecast-search"><Search size={16}/> Onderzoek een nummer uit de actieve lijst</label>
      <input id="forecast-search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Zoek op titel, artiest of notering…" />
      {suggestions.length > 0 && <div className="forecast-suggestions">{suggestions.map(track => <button type="button" key={track.rank} onClick={() => { setSelectedRank(track.rank); setSearch('') }}><span>#{track.rank}</span><strong>{track.title}</strong><small>{track.artist}</small></button>)}</div>}
      {selectedTrack && <div className="forecast-selected"><span>Geselecteerd</span><strong>#{selectedTrack.rank} · {selectedTrack.title}</strong><small>{selectedTrack.artist}</small></div>}
    </div>

    {selectedTrack && selectedForecast ? <>
      <div className="forecast-detail-grid">
        <article className="forecast-detail-card"><div className="eyebrow">VOLLEDIGE GESCHIEDENIS</div><strong>{number(selectedForecast.allTime.rank)}</strong><span>{formatTrendDirection(selectedForecast.allTime.direction)}</span><small>{selectedForecast.allTime.observations} noteringen · betrouwbaarheid: {selectedForecast.allTime.confidence}</small>{selectedForecast.allTime.lower !== null && <small>Indicatieve bandbreedte: {number(selectedForecast.allTime.lower)} – {number(selectedForecast.allTime.upper)}</small>}</article>
        <article className="forecast-detail-card"><div className="eyebrow">RECENTE TREND · 5 JAAR</div><strong>{number(selectedForecast.recent.rank)}</strong><span>{formatTrendDirection(selectedForecast.recent.direction)}</span><small>{selectedForecast.recent.observations} noteringen · betrouwbaarheid: {selectedForecast.recent.confidence}</small>{selectedForecast.recent.lower !== null && <small>Indicatieve bandbreedte: {number(selectedForecast.recent.lower)} – {number(selectedForecast.recent.upper)}</small>}</article>
        <article className="forecast-detail-card"><div className="eyebrow">HISTORISCHE PIEK</div><strong>{number(selectedForecast.peakRank)}</strong><span>Beste notering ooit in de brondata</span><small>Actuele positie: {number(selectedForecast.currentRank)} · doeljaar {selectedForecast.targetYear}</small><small>{selectedForecast.matchedHistoricalData ? 'Exact teruggevonden in de database 1999–2025' : 'Geen exacte combinatie gevonden; gebruikt de ranghistorie van de actieve editie'}</small><small>Recent aanwezig: {Math.round(selectedForecast.recentPresence * 100)}% van de laatste vijf jaren</small></article>

      </div>
      <div className="forecast-chart-panel">
        <div><strong>{selectedTrack.title}</strong><small>{selectedTrack.artist} · lagere notering = beter</small></div>
        {chartData.length >= 2 ? <div className="forecast-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartData} margin={{top:8,right:18,left:2,bottom:3}}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.08)"/><XAxis dataKey="year" tick={{fill:'#aaa5b1',fontSize:10}}/><YAxis reversed domain={[1,2000]} tick={{fill:'#aaa5b1',fontSize:10}} width={42}/><Tooltip formatter={(value) => typeof value === 'number' ? `#${Math.round(value)}` : '—'} labelFormatter={label => `Jaar ${String(label)}`}/><Legend/><Line name="Werkelijke positie" type="monotone" dataKey="actual" stroke="#e7e0e9" strokeWidth={2} dot={{r:2}} connectNulls={false}/><Line name="Langetermijnprognose" type="monotone" dataKey="allTime" stroke="#e65c68" strokeWidth={2} strokeDasharray="5 4" dot={{r:4}} connectNulls={false}/><Line name="Recente prognose" type="monotone" dataKey="recent" stroke="#75c6a6" strokeWidth={2} strokeDasharray="3 4" dot={{r:4}} connectNulls={false}/></LineChart></ResponsiveContainer></div> : <div className="chart-empty">Er zijn nog onvoldoende historische noteringen om een trendgrafiek te tonen.</div>}
        <small className="chart-disclaimer">Bron: {selectedForecast.source}. Prognoses gebruiken alleen noteringen tot en met {selectedForecast.currentYear}. Een exacte match vereist zowel dezelfde artiest als dezelfde titel.</small>
      </div>
    </> : <div className="chart-empty">Selecteer een nummer om de historische koers te bekijken.</div>}

    <div className="forecast-holdings-table">
      <div className="panel-heading"><div><div className="eyebrow">JOUW PORTFOLIO</div><h3>Prognose per positie</h3></div><span className="track-count">{holdings.length} / 25</span></div>
      {portfolioForecasts.length ? <div className="forecast-table-wrap"><table><thead><tr><th>Nummer</th><th>Huidig</th><th>Langetermijn</th><th>Recent</th><th>Trend</th><th>Chartscore</th></tr></thead><tbody>{portfolioForecasts.map(({holding,forecast})=>{
        const direction = forecast.recent.direction !== 'onvoldoende' ? forecast.recent.direction : forecast.allTime.direction
        const tone = trendColor(direction)
        const trend = trendByRank.get(holding.rank)
        return <tr key={holding.rank} className={selectedRank===holding.rank?'selected':''} onClick={()=>setSelectedRank(holding.rank)}><td><strong>{holding.title}</strong><small>{holding.artist}</small></td><td>{number(holding.rank)}</td><td>{number(forecast.allTime.rank)}</td><td>{number(forecast.recent.rank)}</td><td><span className={`forecast-trend ${tone}`}>{direction==='stijgend'?<ArrowUpRight size={13}/>:direction==='dalend'?<ArrowDownRight size={13}/>:null}{formatTrendDirection(direction)}</span></td><td>{!isNewTrendModel || trend?.score === null || trend?.score === undefined ? '—' : <span className={`forecast-trend ${trend.deltaScore !== null && trend.deltaScore !== undefined && trend.deltaScore > 4 ? 'positive' : trend.deltaScore !== null && trend.deltaScore !== undefined && trend.deltaScore < -4 ? 'negative' : 'neutral'}`}>{trend.score}/100</span>}</td></tr>
      })}</tbody></table></div> : <div className="chart-empty">Je portfolio is nog leeg. Je kunt bovenaan wel nummers uit de actieve lijst onderzoeken.</div>}
    </div>
    </>}
  </section>
}

import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Search, TrendingUp } from 'lucide-react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Holding, Track } from '../types'
import { forecastTrack, formatTrendDirection, getEditionYear, hasHistoricalMatch, trendColor } from '../lib/forecast'

type Props = { holdings: Holding[]; tracks: Track[]; activeEdition: string }
type ForecastChartPoint = { year: string; actual: number | undefined; allTime: number | undefined; recent: number | undefined }
const number = (value: number | null) => value === null ? '—' : `#${Math.round(value).toLocaleString('nl-NL')}`

export default function ForecastPanel({ holdings, tracks, activeEdition }: Props) {
  const [selectedRank, setSelectedRank] = useState<number>(holdings[0]?.rank ?? tracks[0]?.rank ?? 1)
  const [search, setSearch] = useState('')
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

  return <section className="panel forecast-panel">
    <div className="panel-heading">
      <div><div className="eyebrow"><TrendingUp size={14}/> HISTORISCHE KOERSANALYSE</div><h2>Prognose van je platen.</h2><p className="muted">Vergelijk de ontwikkeling over de volledige geschiedenis met de trend van de laatste vijf jaar.</p></div>
      <span className="track-count">Doeljaar {portfolioForecasts[0]?.forecast.targetYear ?? getEditionYear(activeEdition) + 1}</span>
    </div>

    <div className="forecast-disclaimer"><strong>Modelindicatie, geen uitslagvoorspelling.</strong><span>De analyse gebruikt historische Top 2000-noteringen. Een nummer dat een jaar niet voorkomt, wordt als afwezig behandeld en niet als positie 2001. Nieuwe nummers en grote trendbreuken blijven onzeker.</span><small>Historische dekking van deze lijst: {historicalCoverage.toLocaleString('nl-NL')} / {tracks.length.toLocaleString('nl-NL')} nummers exact gekoppeld op titel én artiest.</small></div>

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
      {portfolioForecasts.length ? <div className="forecast-table-wrap"><table><thead><tr><th>Nummer</th><th>Huidig</th><th>Langetermijn</th><th>Recent</th><th>Trend</th></tr></thead><tbody>{portfolioForecasts.map(({holding,forecast})=>{
        const direction = forecast.recent.direction !== 'onvoldoende' ? forecast.recent.direction : forecast.allTime.direction
        const tone = trendColor(direction)
        return <tr key={holding.rank} className={selectedRank===holding.rank?'selected':''} onClick={()=>setSelectedRank(holding.rank)}><td><strong>{holding.title}</strong><small>{holding.artist}</small></td><td>{number(holding.rank)}</td><td>{number(forecast.allTime.rank)}</td><td>{number(forecast.recent.rank)}</td><td><span className={`forecast-trend ${tone}`}>{direction==='stijgend'?<ArrowUpRight size={13}/>:direction==='dalend'?<ArrowDownRight size={13}/>:null}{formatTrendDirection(direction)}</span></td></tr>
      })}</tbody></table></div> : <div className="chart-empty">Je portfolio is nog leeg. Je kunt bovenaan wel nummers uit de actieve lijst onderzoeken.</div>}
    </div>
  </section>
}

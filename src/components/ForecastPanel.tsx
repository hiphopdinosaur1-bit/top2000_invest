import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Search, TrendingUp, ShieldCheck, Info } from 'lucide-react'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Holding, Track } from '../types'
import { forecastTrack, formatTrendDirection, getEditionYear, getForecastBacktest, hasHistoricalMatch, trendColor } from '../lib/forecast'

type Props = { holdings: Holding[]; tracks: Track[]; activeEdition: string; activeEditionId: string; cash?: number }
type ForecastChartPoint = { year: string; actual?: number; allTime?: number; recent?: number }
const number = (value: number | null) => value === null ? '—' : `#${Math.round(value).toLocaleString('nl-NL')}`
const points = (value: number) => `${Math.round(value).toLocaleString('nl-NL')} pt`

export default function ForecastPanel({ holdings, tracks, activeEdition, cash = 0 }: Props) {
  const [selectedRank, setSelectedRank] = useState<number>(holdings[0]?.rank ?? tracks[0]?.rank ?? 1)
  const [search, setSearch] = useState('')
  const [showMethod, setShowMethod] = useState(false)
  const backtest = useMemo(() => getForecastBacktest(), [])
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
    const visible = selectedForecast.points.filter(point => point.year >= selectedForecast.currentYear - 14)
    const data: ForecastChartPoint[] = visible.map(point => ({ year: String(point.year), actual: point.rank }))
    const latest = data[data.length - 1]
    if (latest) { latest.allTime = latest.actual; latest.recent = latest.actual }
    if (selectedForecast.allTime.rank !== null || selectedForecast.recent.rank !== null) data.push({ year: String(selectedForecast.targetYear), allTime: selectedForecast.allTime.rank ?? undefined, recent: selectedForecast.recent.rank ?? undefined })
    return data
  }, [selectedForecast])
  const historicalCoverage = useMemo(() => tracks.filter(hasHistoricalMatch).length, [tracks])
  const projectedPositions = portfolioForecasts.map(({ holding, forecast }) => {
    const rank = forecast.recent.rank ?? forecast.allTime.rank
    const lowerRank = forecast.recent.lower ?? forecast.allTime.lower
    const upperRank = forecast.recent.upper ?? forecast.allTime.upper
    return { holding, forecast, rank, projectedValue: rank === null ? null : Math.max(0, 2001 - rank), lowerValue: upperRank === null ? null : Math.max(0, 2001 - upperRank), upperValue: lowerRank === null ? null : Math.max(0, 2001 - lowerRank) }
  })
  const currentInvested = holdings.reduce((sum, holding) => sum + holding.price, 0)
  const projectedInvested = projectedPositions.reduce((sum, row) => sum + (row.projectedValue ?? row.holding.price), 0)
  const projectedPortfolio = cash + projectedInvested
  const currentPortfolio = cash + currentInvested
  const lowerPortfolio = cash + projectedPositions.reduce((sum, row) => sum + (row.lowerValue ?? row.holding.price), 0)
  const upperPortfolio = cash + projectedPositions.reduce((sum, row) => sum + (row.upperValue ?? row.holding.price), 0)
  const change = projectedPortfolio - currentPortfolio
  const backtestCards = [
    { key: 'baseline', label: 'Laatste bekende positie', metric: backtest.baseline },
    { key: 'recent', label: 'Lineaire trend · 5 jaar', metric: backtest.recent },
    { key: 'allTime', label: 'Lineaire trend · volledig', metric: backtest.allTime }
  ]
  return <section className="panel forecast-panel">
    <div className="panel-heading"><div><div className="eyebrow"><TrendingUp size={14}/> TOP 2000 ANALYSE</div><h2>Waar gaat je portfolio naartoe?</h2><p className="muted">Bekijk eerst de verwachte ontwikkeling van je nummers en je totale portefeuille.</p></div><span className="track-count">Doeljaar {portfolioForecasts[0]?.forecast.targetYear ?? getEditionYear(activeEdition) + 1}</span></div>
    <div className="forecast-disclaimer"><strong>Modelindicatie, geen uitslagvoorspelling.</strong><span>De prognose gebruikt historische Top 2000-noteringen. Een nummer dat een jaar niet voorkomt, wordt niet behandeld als positie 2001. Nieuwe nummers en grote trendbreuken blijven onzeker.</span><small>Historische dekking: {historicalCoverage.toLocaleString('nl-NL')} / {tracks.length.toLocaleString('nl-NL')} nummers exact gekoppeld op titel én artiest.</small></div>

    <section className="forecast-portfolio-total"><div className="forecast-portfolio-total-head"><div><span className="eyebrow">TOTALE PORTFOLIOPROGNOSE</span><strong>Verwacht vermogen in {portfolioForecasts[0]?.forecast.targetYear ?? getEditionYear(activeEdition) + 1}</strong></div><span className={`forecast-change ${change >= 0 ? 'positive' : 'negative'}`}>{change >= 0 ? '+' : '−'}{points(Math.abs(change))}</span></div><div className="forecast-portfolio-total-value">{points(projectedPortfolio)}</div><div className="forecast-portfolio-total-meta"><span>Nu: {points(currentPortfolio)}</span><span>Verwachte bandbreedte: {points(lowerPortfolio)} – {points(upperPortfolio)}</span><span>{holdings.length} posities · {points(cash)} vrij saldo</span></div><div className="forecast-portfolio-bar"><span style={{ width: `${currentPortfolio > 0 ? Math.max(0, Math.min(100, projectedPortfolio / Math.max(currentPortfolio, projectedPortfolio, 1) * 100)) : 0}%` }}/></div><small>De berekening telt je vrije saldo op bij de verwachte waarde van je posities. Posities zonder bruikbare prognose behouden voor deze totaalschatting hun huidige aankoopwaarde.</small></section>

    <div className="forecast-track-picker"><label htmlFor="forecast-search"><Search size={16}/> Bekijk de ontwikkeling van een nummer</label><input id="forecast-search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Zoek op titel, artiest of notering…"/>{suggestions.length > 0 && <div className="forecast-suggestions">{suggestions.map(track => <button type="button" key={track.rank} onClick={() => { setSelectedRank(track.rank); setSearch('') }}><span>#{track.rank}</span><strong>{track.title}</strong><small>{track.artist}</small></button>)}</div>}{selectedTrack && <div className="forecast-selected"><span>Geselecteerd</span><strong>#{selectedTrack.rank} · {selectedTrack.title}</strong><small>{selectedTrack.artist}</small></div>}</div>

    {selectedTrack && selectedForecast ? <>
      <div className="forecast-chart-panel forecast-chart-primary"><div className="forecast-chart-title"><div><span className="eyebrow">NUMMERONTWIKKELING</span><strong>{selectedTrack.title}</strong><small>{selectedTrack.artist} · lagere notering = beter</small></div><div className="forecast-chart-current"><small>Prognose {selectedForecast.targetYear}</small><strong>{number(selectedForecast.recent.rank ?? selectedForecast.allTime.rank)}</strong></div></div>
        {chartData.length >= 2 ? <div className="forecast-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartData} margin={{top:8,right:18,left:2,bottom:3}}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.08)"/><XAxis dataKey="year" tick={{fill:'#aaa5b1',fontSize:10}}/><YAxis reversed domain={[1,2000]} tick={{fill:'#aaa5b1',fontSize:10}} width={42}/><Tooltip formatter={(value) => typeof value === 'number' ? `#${Math.round(value)}` : '—'} labelFormatter={label => `Jaar ${String(label)}`}/><Legend/><Line name="Werkelijke positie" type="monotone" dataKey="actual" stroke="#e7e0e9" strokeWidth={2} dot={{r:2}} connectNulls={false}/><Line name="Langetermijntrend" type="monotone" dataKey="allTime" stroke="#e65c68" strokeWidth={2} strokeDasharray="5 4" dot={{r:4}} connectNulls={false}/><Line name="Recente trend" type="monotone" dataKey="recent" stroke="#75c6a6" strokeWidth={2} strokeDasharray="3 4" dot={{r:4}} connectNulls={false}/></LineChart></ResponsiveContainer></div> : <div className="chart-empty">Er zijn nog onvoldoende historische noteringen om een trendgrafiek te tonen.</div>}
        <div className="forecast-chart-insights"><article><small>Langetermijnverwachting</small><strong>{number(selectedForecast.allTime.rank)}</strong><span>{formatTrendDirection(selectedForecast.allTime.direction)} · {selectedForecast.allTime.observations} noteringen</span></article><article><small>Recente verwachting</small><strong>{number(selectedForecast.recent.rank)}</strong><span>{formatTrendDirection(selectedForecast.recent.direction)} · {selectedForecast.recent.observations} noteringen</span></article><article><small>Historische piek</small><strong>{number(selectedForecast.peakRank)}</strong><span>{Math.round(selectedForecast.recentPresence * 100)}% aanwezig in de laatste vijf jaren</span></article></div>
        <small className="chart-disclaimer">Bron historische lijn: {selectedForecast.source} (1999–2025). De prognose gebruikt uitsluitend Top 2000-noteringen tot en met {selectedForecast.currentYear}. Controleer de officiële lijst via <a href="https://www.nporadio2.nl/top2000/statistieken" target="_blank" rel="noreferrer">NPO Radio 2 – Top 2000-statistieken</a>.</small>
      </div>
    </> : <div className="chart-empty">Selecteer een nummer om de historische koers te bekijken.</div>}

    <div className="forecast-holdings-table"><div className="panel-heading"><div><div className="eyebrow">JOUW PORTFOLIO</div><h3>Verwachting per positie</h3></div><span className="track-count">{holdings.length} posities</span></div>{portfolioForecasts.length ? <div className="forecast-table-wrap"><table><thead><tr><th>Nummer</th><th>Huidige waarde</th><th>Verwachte notering</th><th>Verwachte waarde</th><th>Trend</th></tr></thead><tbody>{projectedPositions.map(({holding,forecast,rank,projectedValue})=>{const direction=forecast.recent.direction!=='onvoldoende'?forecast.recent.direction:forecast.allTime.direction;const tone=trendColor(direction);return <tr key={holding.rank} className={selectedRank===holding.rank?'selected':''} onClick={()=>setSelectedRank(holding.rank)}><td><strong>{holding.title}</strong><small>{holding.artist}</small></td><td>{points(holding.price)}</td><td>{number(rank)}</td><td>{projectedValue===null?'—':points(projectedValue)}</td><td><span className={`forecast-trend ${tone}`}>{direction==='stijgend'?<ArrowUpRight size={13}/>:direction==='dalend'?<ArrowDownRight size={13}/>:null}{formatTrendDirection(direction)}</span></td></tr>})}</tbody></table></div>:<div className="chart-empty">Je portfolio is nog leeg. Je kunt bovenaan wel nummers uit de actieve lijst onderzoeken.</div>}</div>

    <details className="forecast-method-details" open={showMethod} onToggle={event => setShowMethod((event.currentTarget as HTMLDetailsElement).open)}><summary><Info size={14}/> Hoe wordt deze prognose gemaakt?</summary><p>De positieprognose combineert de lineaire trend over alle beschikbare Top 2000-noteringen met de recente trend over vijf jaar. Voor de portefeuillewaarde wordt een verwachte notering omgerekend naar de spelkoers (2.001 min de positie). Het vrije saldo blijft ongewijzigd. Als een positie onvoldoende historische gegevens heeft, valt de berekening terug op de beschikbare methode of behoudt de portefeuilletotaalschatting de huidige aankoopwaarde.</p><p>De prognose gebruikt alleen historische Top 2000-posities. Er worden geen nieuwsberichten, streamingcharts of actuele populariteitsscores gebruikt om de voorspelde positie te beïnvloeden.</p><p>Historische dataset: <strong>251225-top-2000-database-2025.xlsx · Totaaloverzicht</strong> (1999–2025). Voor officiële lijstinformatie: <a href="https://www.nporadio2.nl/top2000/statistieken" target="_blank" rel="noreferrer">NPO Radio 2-statistieken</a>.</p></details>
    <details className="forecast-method-details"><summary><ShieldCheck size={14}/> Historische modelcontrole</summary><div className="forecast-backtest"><div className="forecast-backtest-heading"><div><strong>Hoe nauwkeurig waren deze methodes achteraf?</strong><small>Testjaren {backtest.startYear}–{backtest.endYear}. Per testjaar is uitsluitend informatie uit eerdere jaren gebruikt.</small></div><span className="track-count">{backtest.targetPresentTrackYears.toLocaleString('nl-NL')} testgevallen</span></div><div className="forecast-backtest-grid">{backtestCards.map(card=><article className="forecast-backtest-card" key={card.key}><strong>{card.label}</strong><div className="forecast-backtest-values"><span><b>{card.metric.meanAbsoluteError===null?'—':card.metric.meanAbsoluteError.toLocaleString('nl-NL')}</b><em>gem. afwijking</em></span><span><b>{card.metric.medianAbsoluteError===null?'—':card.metric.medianAbsoluteError.toLocaleString('nl-NL')}</b><em>mediane fout</em></span><span><b>{card.metric.within250===null?'—':`${card.metric.within250}%`}</b><em>binnen 250 plaatsen</em></span></div><small>{card.metric.samples.toLocaleString('nl-NL')} voorspellingen · dekking {card.metric.coveragePercent}%</small></article>)}</div><small className="chart-disclaimer">De test telt alleen nummers die daadwerkelijk in het doeljaar voorkwamen. Het model voorspelt nog niet de kans dat een nummer verdwijnt of nieuw binnenkomt.</small></div></details>
  </section>
}

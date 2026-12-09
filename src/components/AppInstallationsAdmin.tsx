import { useEffect, useMemo, useState } from 'react'
import { collection, onSnapshot, type Firestore } from 'firebase/firestore'

type Installation = {
  id: string
  uid: string
  displayName?: string
  email?: string
  deviceLabel?: string
  platform?: string
  browser?: string
  firstSeenAt?: number
  installConfirmedAt?: number | null
  lastSeenAt?: number
  standalone?: boolean
}

function dateLabel(value?: number | null) {
  return value ? new Date(value).toLocaleString('nl-NL', { dateStyle: 'medium', timeStyle: 'short' }) : 'Niet vastgesteld'
}

export default function AppInstallationsAdmin({ db }: { db: Firestore | null }) {
  const [rows, setRows] = useState<Installation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!db) { setRows([]); setLoading(false); return }
    const unsubscribe = onSnapshot(collection(db, 'appInstallations'), snapshot => {
      setRows(snapshot.docs.map(item => ({ id: item.id, ...item.data() } as Installation)).sort((a, b) => (b.lastSeenAt || 0) - (a.lastSeenAt || 0)))
      setLoading(false)
      setError('')
    }, () => { setError('Installatiegegevens konden niet worden geladen. Controleer of de nieuwste Firestore-regels zijn gepubliceerd.'); setLoading(false) })
    return unsubscribe
  }, [db])

  const uniquePlayers = useMemo(() => new Set(rows.map(row => row.uid)).size, [rows])
  const confirmed = rows.filter(row => !!row.installConfirmedAt).length

  return <div className="admin-settings">
    <section className="admin-settings-group">
      <div className="admin-settings-heading"><strong>App-installaties</strong><small>Geregistreerde apparaten en laatste gebruik</small></div>
      <div className="admin-setting-card"><div><strong>{loading ? 'Laden…' : `${rows.length} apparaten bij ${uniquePlayers} ${uniquePlayers === 1 ? 'speler' : 'spelers'}`}</strong><p className="muted">{confirmed} installaties rechtstreeks bevestigd door de browser. Andere registraties zijn vastgesteld doordat iemand de app-weergave heeft geopend.</p></div><span className="neutral-tag">LIVE</span></div>
      <p className="muted">Een installatie verschijnt zodra een ingelogde speler de geïnstalleerde app opent. Browsers geven geen centrale lijst van alle installaties; daarom kunnen installaties die nooit geopend zijn niet worden getoond.</p>
      {error && <div className="notice error">{error}</div>}
      {loading ? <div className="chart-empty">Installaties laden…</div> : rows.length ? <div className="admin-player-list">{rows.map(row => <article className="admin-player-item" key={row.id}><div className="admin-player-row"><div><strong>{row.displayName || 'Onbekende speler'}</strong><small>{row.email || row.uid}</small><small>{row.deviceLabel || row.platform || 'Onbekend apparaat'} · {row.browser || 'Browser onbekend'}</small></div><span className={row.installConfirmedAt ? 'status-active' : 'status-blocked'}>{row.installConfirmedAt ? 'Installatie bevestigd' : 'Eerste app-gebruik'}</span></div><div className="admin-tx-list"><div className="admin-tx-row"><span>{row.installConfirmedAt ? 'Installatiedatum' : 'Eerste waarneming'}</span><strong>{dateLabel(row.installConfirmedAt || row.firstSeenAt)}</strong></div><div className="admin-tx-row"><span>Laatst actief</span><strong>{dateLabel(row.lastSeenAt)}</strong></div></div></article>)}</div> : <div className="chart-empty">Nog geen app-installaties geregistreerd. De lijst vult zich zodra spelers hun geïnstalleerde app openen.</div>}
    </section>
  </div>
}

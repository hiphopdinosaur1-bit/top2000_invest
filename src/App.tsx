import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { ArrowDownRight, ArrowUpRight, Disc3, Headphones, LogOut, Music2, RadioTower, Search, ShieldCheck, Sparkles, TrendingUp, Wallet } from 'lucide-react'
import { auth, db, firebaseConfigured, keepSessionOnDevice } from './lib/firebase'
import { completeLogin, ensurePlayerProfile, isEmailLink, logout, savePlayerName, sendLoginLink } from './lib/auth'
import tracks2025 from './data/top2000-2025.json'
import type { PlayerProfile, Track } from './types'

const tracks = tracks2025 as Track[]

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<PlayerProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [needsName, setNeedsName] = useState(false)

  useEffect(() => {
    if (!auth || !db) { setLoading(false); return }
    void keepSessionOnDevice()
    let profileUnsubscribe: (() => void) | undefined
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      profileUnsubscribe?.()
      profileUnsubscribe = undefined
      setUser(currentUser)
      setProfile(null)
      setNeedsName(false)
      if (currentUser && db) {
        profileUnsubscribe = onSnapshot(doc(db, 'players', currentUser.uid), (snap) => {
          if (snap.exists()) { setProfile(snap.data() as PlayerProfile); setNeedsName(false) }
          else { setProfile(null); setNeedsName(true) }
          setLoading(false)
        }, (e) => { setError(errorMessage(e)); setLoading(false) })
      } else {
        setLoading(false)
      }
    })
    return () => { unsubscribe(); profileUnsubscribe?.() }
  }, [])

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

  const preview = useMemo(() => tracks.slice(0, 5), [])

  async function handleSendLink(e: FormEvent) {
    e.preventDefault(); setError(''); setNotice(''); setBusy(true)
    try { await sendLoginLink(email); setNotice(`Inloglink verzonden naar ${email.trim()}. Open de link in deze browser of voer daar hetzelfde e-mailadres in.`) }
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
    try { await savePlayerName(user, name); await ensurePlayerProfile(user, name); setProfile({ displayName: name.trim(), email: user.email }) ; setNeedsName(false) }
    catch (e) { setError(errorMessage(e)) }
    finally { setBusy(false) }
  }

  if (loading || busy && !user) return <div className="screen-center"><div className="loader"/><span>Even afstemmen op de Top 2000…</span></div>

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="/" aria-label="Top 2000 startpagina"><span className="brand-mark"><RadioTower size={21}/></span><span>TOP<span className="brand-accent">2000</span><small>BELEGGINGSSPEL</small></span></a>
      <div className="topbar-right"><span className="season-pill"><span className="live-dot"/> SEIZOEN 2025 / 2026</span>{user && <button className="icon-button" onClick={() => void logout()} title="Uitloggen"><LogOut size={17}/></button>}</div>
    </header>

    {!firebaseConfigured ? <main className="setup-wrap"><div className="setup-card"><div className="eyebrow"><ShieldCheck size={15}/> TECHNISCHE INSTELLING</div><h1>De basis staat.<br/><em>Firebase moet nog worden gekoppeld.</em></h1><p>De applicatie is klaar om met je Firebase-project te verbinden. Vul de zes Firebase-waarden in bij de omgevingsvariabelen van Vercel. Je vindt ze in Firebase onder Projectinstellingen → Algemeen → Je apps → SDK-configuratie.</p><div className="code-note">VITE_FIREBASE_API_KEY<br/>VITE_FIREBASE_AUTH_DOMAIN<br/>VITE_FIREBASE_PROJECT_ID<br/>VITE_FIREBASE_STORAGE_BUCKET<br/>VITE_FIREBASE_MESSAGING_SENDER_ID<br/>VITE_FIREBASE_APP_ID</div><p className="muted">Gebruik de waarden uit de Firebase Web SDK-configuratie. Geen service-accountbestand of private key.</p></div></main>
    : !user ? <main className="login-layout">
      <section className="hero-panel"><div className="hero-glow"/><div className="hero-content"><div className="eyebrow"><Sparkles size={14}/> HET MUZIEKJAAR ALS BELEGGING</div><h1>Jouw smaak.<br/><em>Jouw portfolio.</em><br/>Jouw Top 2000.</h1><p>Koop de klassiekers, volg hun koers en ontdek wie van je vrienden de beste muzikale belegger is.</p><div className="hero-bottom"><div className="sound-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><span>2.000 nummers · Eén gezamenlijke ranglijst</span></div></div><div className="hero-vertical">NPO RADIO 2 · TOP 2000</div></section>
      <section className="login-panel"><div className="login-card"><div className="eyebrow">WELKOM TERUG</div><h2>Speel mee.</h2><p className="muted">Log in met je e-mailadres. Je hebt geen wachtwoord nodig.</p>
        <form onSubmit={isEmailLink() ? handleFinishLogin : handleSendLink} className="login-form"><label htmlFor="email">E-mailadres</label><input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="jij@voorbeeld.nl" autoComplete="email" required/><button className="primary-button" type="submit" disabled={busy}>{busy ? 'Even geduld…' : isEmailLink() ? 'Inloggen afronden' : 'Stuur mij een inloglink'} <ArrowUpRight size={17}/></button></form>
        {notice && <div className="notice success">{notice}</div>}{error && <div className="notice error">{error}</div>}
        <div className="login-foot"><ShieldCheck size={15}/><span>Geen wachtwoorden. Je account en portfolio blijven beschikbaar op al je apparaten.</span></div>
      </div><div className="login-legal">ALLEEN VOOR DE VRIENDENGROEP <span>•</span> GEEN ECHT GELD</div></section>
    </main>
    : needsName ? <main className="setup-wrap"><div className="setup-card"><div className="eyebrow"><Music2 size={15}/> BIJNA KLAAR</div><h1>Hoe mogen we<br/><em>je noemen?</em></h1><p>Deze naam wordt zichtbaar voor de andere spelers op de ranglijst. Je e-mailadres blijft privé.</p><form className="login-form" onSubmit={handleName}><label htmlFor="playername">Spelersnaam</label><input id="playername" value={name} onChange={e => setName(e.target.value)} placeholder="Bijvoorbeeld: VinylViking" minLength={2} maxLength={24} required/><button className="primary-button" disabled={busy}>Account aanmaken <ArrowUpRight size={17}/></button></form>{error && <div className="notice error">{error}</div>}</div></main>
    : <main className="dashboard"><section className="welcome-row"><div><div className="eyebrow">PERSOONLIJK OVERZICHT</div><h1>Welkom, <em>{profile?.displayName ?? 'speler'}.</em></h1><p className="muted">De muziek staat klaar. Tijd om je portfolio op te bouwen.</p></div><div className="account-chip"><span className="avatar">{(profile?.displayName ?? 'S').slice(0,1).toUpperCase()}</span><span>{profile?.displayName}<small>Spelersaccount</small></span></div></section>
      <section className="stats-grid"><div className="stat-card main-stat"><div className="stat-label"><Wallet size={16}/> TOTAAL VERMOGEN</div><div className="stat-value">10.000 <small>pt</small></div><div className="stat-foot"><span className="neutral-tag">STARTKAPITAAL</span><span>Seizoen 2025 / 2026</span></div></div><div className="stat-card"><div className="stat-label"><TrendingUp size={16}/> RENDEMENT</div><div className="stat-value">—</div><div className="stat-foot">Wordt berekend na de uitslag</div></div><div className="stat-card"><div className="stat-label"><Disc3 size={16}/> POSITIES</div><div className="stat-value">0 <small>nummers</small></div><div className="stat-foot">Je portfolio is nog leeg</div></div></section>
      <section className="content-grid"><div className="panel chart-panel"><div className="panel-heading"><div><div className="eyebrow">VERMOGEN DOOR DE JAREN</div><h3>Jouw ontwikkeling</h3></div><span className="period-label">2025 — 2026</span></div><div className="empty-chart"><div className="chart-lines"><i/><i/><i/><i/></div><div className="chart-empty-icon"><TrendingUp size={24}/></div><strong>Hier begint jouw verhaal.</strong><span>Je vermogensgrafiek verschijnt zodra je eerste Top 2000-ronde is verwerkt.</span></div></div><div className="panel others-panel"><div className="eyebrow">DE VRIENDENGROEP</div><h3>Hoe gaat het met anderen?</h3><div className="others-placeholder"><div className="avatar-stack"><span>?</span><span>?</span><span>?</span></div><p>De ranglijst verschijnt zodra de spelers zich hebben aangemeld.</p></div><div className="group-foot"><span>PRIVÉ SPEL</span><span>ALLEEN GENODIGDEN</span></div></div></section>
      <section className="panel tracks-panel"><div className="panel-heading"><div><div className="eyebrow">DE BASIS VAN HET SPEL</div><h3>De Top 2000 van 2025</h3></div><span className="track-count"><Headphones size={15}/> {tracks.length.toLocaleString('nl-NL')} nummers ingelezen</span></div><div className="track-preview">{preview.map(track => <div className="track-row" key={track.rank}><span className="track-rank">{String(track.rank).padStart(4,'0')}</span><span className="track-disc"><Music2 size={15}/></span><span className="track-name"><strong>{track.title}</strong><small>{track.artist} · {track.year}</small></span><span className="track-price">{track.price.toLocaleString('nl-NL')} <small>pt</small></span></div>)}</div><div className="dataset-note"><span><Search size={14}/> Alle 2.000 nummers zijn opgenomen in de dataset.</span><span>Markt en aankopen volgen in milestone 2.</span></div></section>
      <footer className="app-footer"><span>TOP<span className="brand-accent">2000</span> BELEGGINGSSPEL</span><span>GEEN ECHT GELD · WEL SERIEUZE MUZIEKSMAAK</span></footer>
    </main>}
  </div>
}

function errorMessage(error: unknown) {
  if (error instanceof Error) return error.message
  return 'Er ging iets mis. Probeer het opnieuw.'
}

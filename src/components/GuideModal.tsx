import { ArrowLeft, ArrowRight, CircleHelp, X, Disc3, TrendingUp, CalendarDays, Activity, Music2 } from 'lucide-react'
import { createPortal } from 'react-dom'

type Props = {
  step: number
  preview?: boolean
  onClose: () => void
  onBack: () => void
  onNext: () => void
  onFinish: () => void
}

const pages = [
  {
    eyebrow: 'JAARGANG 1 · WELKOM',
    visual: 'portfolio',
    title: 'Jouw smaak. Jouw portfolio.',
    intro: 'Dit is de eerste jaargang van het vernieuwde Top 2000 Beleggingsspel. Je belegt met punten, niet met echt geld. De basis werkt; extra spelonderdelen worden in volgende releases toegevoegd.',
    bullets: ['Begin met 10.000 punten.', 'Vergelijk je keuzes met de andere deelnemers.', 'Je kunt de website ook gewoon als muziekspeler gebruiken, zonder actief mee te beleggen.']
  },
  {
    eyebrow: 'JE PORTFOLIO',
    visual: 'collection',
    title: 'Bouw je platenkast.',
    intro: 'Je begint met ruimte voor 25 verschillende nummers. Met Quizpunten kun je permanent extra plekken vrijspelen. Ieder nummer kan maar één keer in je portfolio staan.',
    bullets: ['De basisprijs is 2.001 min de notering. Nummer #1 kost dus 2.000 punten; nummer #2.000 kost 1 punt.', 'Tijdens de opstartfase betaalt iedereen 100% van de basisprijs. Daarna kan per seizoen een hoger aankooppercentage gelden.', 'De markt blijft het hele jaar open zolang het spel actief is. Je begint met 25 plekken; vrijgespeelde Quizplekken komen daar bovenop.']
  },
  {
    eyebrow: 'WAARDERING & VERKOOP',
    visual: 'value',
    title: 'Je portfolio groeit mee.',
    intro: 'Bij de jaarovergang blijven je saldo en alle gekochte nummers behouden. De nieuwe Top 2000-notering bepaalt de actuele waarde van iedere positie.',
    bullets: ['Je bestaande cashsaldo blijft behouden; er wordt geen nieuw startkapitaal uitgekeerd.', 'Een nummer stijgt of daalt mee met zijn nieuwe notering. Staat het niet meer in de lijst, dan is het €0 waard.', 'In december en januari kun je zonder transactiekosten kopen en verkopen; bij verkoop ontvang je de volledige actuele waarde.']
  },
  {
    eyebrow: 'HET HANDELSSEIZOEN',
    visual: 'season',
    title: 'De prijs verandert met het seizoen.',
    intro: 'De automatische kalender bepaalt na de opstartfase welk aankooppercentage geldt. De beheerder kan de prijsperiode overrulen en de percentages aanpassen.',
    bullets: ['Opstartfase: alle aankopen kosten 100% van de basisprijs, zonder toeslag.', 'December en januari: kosteloos handelen. Februari: laatste handelsmaand.', 'Maart tot en met november: buiten seizoen. De markt blijft in alle drie de perioden open zolang het spel actief is.', 'Buiten december en januari gelden de ingestelde kooppercentages en de bestaande verkoopregeling. In december en januari ontvang je bij verkoop de volledige actuele waarde.']
  },
  {
    eyebrow: 'PROGNOSE & WAT VOLGT',
    visual: 'forecast',
    title: 'Kijk verder dan de laatste notering.',
    intro: 'De prognosetool vergelijkt de volledige historische ontwikkeling met de recente trend over vijf jaar. Het blijft een statistische indicatie, geen garantie voor de volgende lijst.',
    bullets: ['Gebruik de prognose om nummers in je portfolio te vergelijken.', 'Beantwoord iedere week een muziekquiz, bouw je streak op en wissel Quizpunten in voor extra portfolio-plekken.', 'Ideeën of opmerkingen? Mail naar roykienhuis@hotmail.com.']
  }
]

export default function GuideModal({ step, preview = false, onClose, onBack, onNext, onFinish }: Props) {
  const page = pages[Math.max(0, Math.min(pages.length - 1, step))]
  const finalPage = step >= pages.length - 1
  return createPortal(<div className="modal-backdrop guide-backdrop" role="presentation" onClick={onClose}>
    <section className="player-modal guide-modal panel guide-multi-modal" role="dialog" aria-modal="true" aria-label="Introductie van het spel" onClick={event => event.stopPropagation()}>
      <button className="modal-close icon-button" onClick={onClose} aria-label="Sluiten"><X size={18}/></button>
      <div className="eyebrow"><CircleHelp size={14}/> {page.eyebrow}</div>
      <div className="guide-progress"><span style={{ width: `${((step + 1) / pages.length) * 100}%` }}/></div>
      <div className="guide-page-count">{step + 1} / {pages.length}{preview ? ' · preview voor beheerder' : ''}</div>
      <div className={`guide-visual guide-visual-${page.visual}`} aria-hidden="true">
        {page.visual === 'portfolio' && <><div className="guide-visual-disc"><Disc3 size={52}/><Music2 size={22}/></div><div className="guide-visual-stat"><span>STARTKAPITAAL</span><strong>10.000 pt</strong><small>Jouw eerste portfolio</small></div></>}
        {page.visual === 'collection' && <><div className="guide-record-stack"><Disc3/><Disc3/><Disc3/></div><div className="guide-visual-stat"><span>PLATENKAST</span><strong>0 / 25+</strong><small>Kies je favoriete nummers</small></div></>}
        {page.visual === 'value' && <><div className="guide-visual-chart"><i/><i/><i/><i/><i/><TrendingUp size={28}/></div><div className="guide-visual-stat"><span>JAAROVERGANG</span><strong>Nieuwe koers</strong><small>De nieuwe lijst bepaalt de waarde</small></div></>}
        {page.visual === 'season' && <><div className="guide-calendar"><CalendarDays size={42}/><b>DEC · JAN</b><span>HANDELSSEIZOEN</span></div><div className="guide-visual-stat"><span>MARKTSTATUS</span><strong>Seizoensregeling</strong><small>Kooppercentages veranderen</small></div></>}
        {page.visual === 'forecast' && <><div className="guide-visual-chart guide-visual-forecast"><i/><i/><i/><i/><i/><Activity size={28}/></div><div className="guide-visual-stat"><span>VOORUITKIJKEN</span><strong>Historie + momentum</strong><small>Een indicatie, geen garantie</small></div></>}
      </div>
      <h2>{page.title}</h2>
      <p className="muted guide-intro">{page.intro}</p>
      <div className="guide-steps">{page.bullets.map((bullet, index) => <div key={`${step}-${index}`}><b>{String(index + 1).padStart(2, '0')}</b><span><strong>{bullet}</strong></span></div>)}</div>
      <div className="guide-footer">
        <button className="sell-button" onClick={onBack} disabled={step === 0}><ArrowLeft size={15}/> Vorige</button>
        {finalPage
          ? <button className="primary-button guide-start" onClick={onFinish}>{preview ? 'Preview sluiten' : 'Begrepen'} <ArrowRight size={16}/></button>
          : <button className="primary-button guide-start" onClick={onNext}>Verder <ArrowRight size={16}/></button>}
      </div>
    </section>
  </div>, document.body)
}

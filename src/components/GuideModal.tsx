import { useEffect } from 'react'
import { ArrowLeft, ArrowRight, CircleHelp, MoveVertical, X } from 'lucide-react'
import { useRef } from 'react'
import { createPortal } from 'react-dom'

export type GuideTab = 'overview' | 'market' | 'collection' | 'forecast' | 'wildcard' | 'badges' | 'players' | 'history' | 'app' | 'final'

type Props = {
  step: number
  preview?: boolean
  onClose: () => void
  onBack: () => void
  onNext: () => void
  onFinish: () => void
}

const pages: Array<{
  tab: GuideTab; eyebrow: string; visual: string; title: string; intro: string;
  bullets: string[]; tryTitle: string; tryText: string; rule?: string
}> = [
  {
    tab: 'overview', eyebrow: 'SCHERM 1 VAN 8 · OVERZICHT', visual: 'portfolio', title: 'Dit is jouw startpunt.',
    intro: 'Op Overzicht zie je in één oogopslag hoe je ervoor staat. Je speelt met punten. Er wordt geen echt geld ingezet en je kunt geen geld opnemen.',
    bullets: ['Een nieuw account begint met 10.000 punten. Bij een nieuwe jaargang krijg je niet opnieuw 10.000 punten.', 'Totaal vermogen = je vrije saldo + de actuele waarde van al je posities.', 'Vrij saldo is het aantal punten dat je nog kunt gebruiken om nummers te kopen.', 'Posities zijn de nummers die je bezit. Je begint met maximaal 25 verschillende nummers.'],
    tryTitle: 'Bekijk je eigen cijfers', tryText: 'Ga naar Overzicht en vergelijk je totaal vermogen, vrije saldo en aantal posities.'
  },
  {
    tab: 'market', eyebrow: 'SCHERM 2 VAN 8 · NUMMER KOPEN', visual: 'market', title: 'Zoek, luister en koop.',
    intro: 'De markt bevat de nummers uit de actieve Top 2000-lijst. Je kunt zoeken, sorteren en een nummer beluisteren voordat je beslist.',
    bullets: ['De basisprijs is 2.001 min de notering. Voorbeeld: #1 kost 2.000 punten en #2.000 kost 1 punt.', 'De uiteindelijke koopprijs kan door de ingestelde seizoensregeling hoger zijn. Tijdens de opstartfase én in december en januari geldt 100% van de basisprijs.', 'Het actuele kooppercentage staat bovenaan in de website. De beheerder kan de seizoensinstelling aanpassen.', 'Een aankoop verlaagt je vrije saldo en neemt één plek in je portfolio in. Je kunt hetzelfde nummer niet dubbel kopen.', 'Je basislimiet is 25 verschillende nummers. Extra plekken tellen alleen mee als ze daadwerkelijk zijn vrijgespeeld. De markt blijft open zolang de beheerder het spel actief heeft.'],
    tryTitle: 'Probeer de muziekmarkt', tryText: 'Zoek een nummer dat je kent, speel het af en gebruik het + / wachtrij-icoon om een luisterlijst op te bouwen terwijl je verder bladert. Kopen is optioneel: dat is een echte transactie en geen oefenaankoop.',
    rule: 'Koop alleen als je genoeg vrij saldo én een vrije plek hebt. Een aankoop is een echte speltransactie, geen vrijblijvende reservering.'
  },
  {
    tab: 'collection', eyebrow: 'SCHERM 3 VAN 8 · MIJN PLATENKAST', visual: 'collection', title: 'Hier staan jouw gekochte nummers.',
    intro: 'Mijn platenkast is je eigen verzameling. Je ziet welke nummers je bezit en wat iedere positie op dit moment waard is.',
    bullets: ['De actuele positiewaarde telt mee in je totaal vermogen, maar is geen vrij besteedbaar saldo zolang je niet verkoopt.', 'Bij verkoop buiten december en januari ontvang je 90% van de oorspronkelijke aankoopprijs.', 'In december en januari ontvang je bij verkoop de volledige actuele waarde. Er zijn dan geen transactiekosten.', 'Bij de jaarovergang blijven je gekochte nummers en je vrije saldo behouden. Er komt geen nieuw startkapitaal bij.', 'De nieuwe notering bepaalt de nieuwe positiewaarde: stijgt het nummer, dan stijgt de waarde; daalt het, dan daalt de waarde. Staat het niet meer in de lijst, dan wordt het €0 waard.'],
    tryTitle: 'Bekijk een positie', tryText: 'Open een nummer in je platenkast en bekijk de waarde en verkoopinformatie. Je hoeft de verkoop niet te bevestigen.',
    rule: 'Verkopen haalt het nummer uit je platenkast. De uitbetaling wordt aan je vrije saldo toegevoegd.'
  },
  {
    tab: 'forecast', eyebrow: 'SCHERM 4 VAN 8 · PROGNOSE', visual: 'forecast', title: 'Gebruik historie als hulpmiddel.',
    intro: 'De prognose laat zien hoe een nummer zich in eerdere Top 2000-edities heeft ontwikkeld. Het is een hulpmiddel om te vergelijken, geen voorspelling met zekerheid.',
    bullets: ['De lange trendlijn gebruikt de beschikbare historische jaren.', 'De recente trend legt meer nadruk op de laatste jaren.', 'Een nummer kan alsnog sterk stijgen, dalen of uit de lijst verdwijnen.', 'De prognose verandert je saldo of portfolio niet.'],
    tryTitle: 'Vergelijk twee nummers', tryText: 'Bekijk de lange en recente trend en bedenk welk nummer volgens jou meer risico heeft.'
  },
  {
    tab: 'wildcard', eyebrow: 'SCHERM 5 VAN 8 · WILDCARD', visual: 'wildcard', title: 'Voorspel een verrassende notering.',
    intro: 'Met een wildcard voorspel je een nummer dat volgens jou in de volgende Top 2000-lijst thuishoort. De beheerder bepaalt wanneer inzenden openstaat.',
    bullets: ['Controleer eerst welk doeljaar bij de inzending hoort.', 'Kies een nummer en geef je voorspelde notering op.', 'Je inzending telt pas mee als deze succesvol is opgeslagen.', 'Je kunt één wildcard per jaargang insturen en aanpassen zolang de inzending openstaat. Er zijn geen puntenkosten.', 'Komt het nummer in de nieuwe lijst, dan levert een nieuwkomer minimaal 50 punten op. Hoe dichter je voorspelde notering bij de echte positie ligt, hoe hoger de beloning: exact 500, binnen 10 plaatsen 250, binnen 25 plaatsen 150, binnen 50 plaatsen 100 en anders 50 punten. Staat het nummer niet in de lijst, dan is de beloning 0.'],
    tryTitle: 'Bekijk de wildcardpagina', tryText: 'Controleer of inzenden openstaat en lees de voorwaarden. Als de inzending gesloten is, kun je alleen de beschikbare informatie bekijken.'
  },
  {
    tab: 'badges', eyebrow: 'SCHERM 6 VAN 8 · BADGES', visual: 'badges', title: 'Verdien badges door te spelen.',
    intro: 'Badges zijn prestaties voor je muzikale keuzes en activiteiten. Ze zijn bedoeld als extra uitdaging en veranderen je saldo niet.',
    bullets: ['Bekijk per badge wat de voorwaarde is.', 'Sommige badges zijn direct te verdienen; andere hangen af van je collectie of activiteit.', 'Een badge is een onderscheiding, geen extra punten of gegarandeerd voordeel.'],
    tryTitle: 'Kies een doel', tryText: 'Open een badge die nog vergrendeld is en lees wat je moet doen om die te verdienen.'
  },
  {
    tab: 'players', eyebrow: 'SCHERM 7 VAN 8 · DEELNEMERS', visual: 'players', title: 'Vergelijk je met de groep.',
    intro: 'Bij Deelnemers zie je de ranglijst en de andere spelers. Je kunt een portfolio openen om te bekijken hoe iemand zijn verzameling heeft opgebouwd.',
    bullets: ['De ranglijst vergelijkt het actuele totale vermogen: vrij saldo plus actuele positiewaarden.', 'Een hogere plek betekent op dat moment een hoger totaal vermogen.', 'Testaccounts kunnen door de beheerder buiten de openbare ranglijst worden gehouden.'],
    tryTitle: 'Bekijk de ranglijst', tryText: 'Open een andere speler en vergelijk het aantal posities en het vrije saldo.'
  },
  {
    tab: 'history', eyebrow: 'SCHERM 8 VAN 8 · MIJN TRANSACTIES', visual: 'history', title: 'Controleer wat je hebt gedaan.',
    intro: 'Mijn transacties is je persoonlijke logboek. Hier vind je aankopen en verkopen met datum, nummer en het aantal verwerkte punten.',
    bullets: ['Een koop verlaagt je vrije saldo; een verkoop verhoogt het.', 'Controleer hier of een transactie is verwerkt en welk bedrag is geboekt.', 'Bij een vraag of foutmelding kan de beheerder dit overzicht gebruiken om mee te kijken.'],
    tryTitle: 'Bekijk je logboek', tryText: 'Open Mijn transacties en controleer of je eerdere aankopen en verkopen herkenbaar zijn.'
  }  ,
  {
    tab: 'app', eyebrow: 'EXTRA · SPELEN ALS APP', visual: 'app', title: 'Zet het spel op je beginscherm.',
    intro: 'Je kunt het Top 2000 Beleggingsspel installeren als app. Daarna open je het rechtstreeks vanaf het beginscherm van je telefoon. Je account en spelgegevens blijven hetzelfde.',
    bullets: ['Android: open de website in Chrome. Gebruik de installatieknop als die verschijnt, of open het browsermenu en kies ‘App installeren’ of ‘Toevoegen aan startscherm’.', 'iPhone en iPad: open de website in Safari, tik op Delen en kies ‘Zet op beginscherm’. Bevestig met ‘Voeg toe’.', 'De installatie moet je zelf bevestigen. Een website kan niet ongemerkt een app-icoon op je telefoon plaatsen.', 'Je kunt de website ook gewoon in je browser blijven gebruiken. Installeren is optioneel.'],
    tryTitle: 'Waar vind je de installatie-uitleg terug?', tryText: 'Open het hamburgermenu rechtsboven en kies ‘App installeren’. Daar staan de stappen voor Android en iPhone/iPad.'
  },
  {
    tab: 'final', eyebrow: 'DIT WAS DE RONDLEIDING', visual: 'quiz', title: 'Blijf erbij: er komt meer aan.',
    intro: 'Je kent nu de belangrijkste onderdelen van het spel. Je kunt vanaf hier zelfstandig verder.',
    bullets: [], tryTitle: '', tryText: ''
  }
]

const focusSelectors: Record<GuideTab, string> = {
  overview: '.stats-grid',
  market: '.market-panel',
  collection: '.collection-panel',
  forecast: '.forecast-panel',
  wildcard: '.wildcard-panel',
  badges: '.badges-panel',
  players: '.players-panel',
  history: '.players-panel',
  app: '',
  final: ''
}

export default function GuideModal({ step, preview = false, onClose, onBack, onNext, onFinish }: Props) {
  const page = pages[Math.max(0, Math.min(pages.length - 1, step))]
  const contentRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [step])
  const finalPage = step >= pages.length - 1

  useEffect(() => {
    let target: Element | null = null
    let frame = 0
    const focus = () => {
      if (!focusSelectors[page.tab]) return
      target = document.querySelector(focusSelectors[page.tab])
      if (!target) return
      target.classList.add('guide-focus-target')
      const rect = target.getBoundingClientRect()
      if (rect.top < 90 || rect.bottom > window.innerHeight - 170) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }
    frame = window.requestAnimationFrame(focus)
    return () => {
      window.cancelAnimationFrame(frame)
      target?.classList.remove('guide-focus-target')
    }
  }, [page.tab, step])

  return createPortal(<div className="guide-tour-layer" role="region" aria-label="Interactieve rondleiding">
    <section className="guide-tour-card panel" role="dialog" aria-modal="false" aria-live="polite" aria-label={`Rondleiding: ${page.title}`}>
      <div className="guide-tour-topline">
        <span className="eyebrow"><CircleHelp size={14}/> {page.eyebrow}</span>
        <button className="icon-button" onClick={onClose} aria-label="Rondleiding stoppen"><X size={17}/></button>
      </div>
      <div className="guide-progress"><span style={{ width: `${((step + 1) / pages.length) * 100}%` }}/></div>
      <div className="guide-page-count">Onderdeel {step + 1} van {pages.length}{preview ? ' · beheerderstest' : ''}</div>
      <div className="guide-scroll-hint" aria-hidden="true"><MoveVertical size={13}/> Veeg om verder te lezen</div>
      <div className="guide-tour-content" ref={contentRef}>
        <h2>{page.title}</h2>
        <p className="muted guide-intro">{page.intro}</p>
        {page.tab !== 'final' && <div className="guide-steps">{page.bullets.map((bullet, index) => <div key={`${step}-${index}`}><b>{String(index + 1).padStart(2, '0')}</b><span><strong>{bullet}</strong></span></div>)}</div>}
        {page.rule && <div className="guide-example"><strong>Onthoud dit</strong><span>{page.rule}</span></div>}
        {page.tab !== 'final' && <div className="guide-example guide-practice"><strong>{page.tryTitle}</strong><span>{page.tryText}</span><small>Je bevindt je nu op dit scherm. Kijk rond en probeer functies gerust uit; de rondleiding blijft open.</small></div>}
        {page.tab === 'final' && <div className="guide-quiz-end"><img src="/top2000-logo.png" alt="Top 2000 Beleggingsspel"/><div className="guide-quiz-end-copy"><strong>Vanaf week 1: wekelijkse quizopdrachten</strong><p>In de toekomst kun je met wekelijkse Top 2000-quizopdrachten extra spelkapitaal verdienen. De precieze regels en beloningen maken we later bekend.</p><p>De quiz haalt vragen uit een grote vragenbank. We verdelen die zo slim mogelijk, zodat de kans klein is dat jij dezelfde vragen krijgt als andere spelers.</p><strong>Kom dus regelmatig terug.</strong></div></div>}
        {page.tab === 'final' && <div className="guide-example guide-chat-help"><strong>Praat mee in het Top 2000 Café</strong><span>Linksonder op de website vind je de interne groepschat. Stel vragen, deel opmerkingen en lees mee met andere spelers. Berichten en belangrijke mededelingen zijn zichtbaar voor iedereen die meespeelt.</span><div className="guide-chat-signals"><span><i className="guide-chat-dot guide-chat-dot-normal"/> Blauw pulserend bolletje: de chat is beschikbaar.</span><span><i className="guide-chat-dot guide-chat-dot-important"/> Oranje pulserend bolletje: de nieuwste chatboodschap is door de beheerder als belangrijke mededeling gemarkeerd.</span><span><i className="guide-chat-dot guide-chat-dot-unread"/> Rood bolletje: er staat een ongelezen chatbericht voor je klaar.</span></div></div>}
        {finalPage && <div className="guide-example guide-finish-help"><strong>Later nog eens uitleg nodig?</strong><span>Na afloop kun je de rondleiding altijd opnieuw openen via het vraagteken (?) rechtsboven.</span></div>}
        {page.tab === 'final' && <div className="guide-example guide-contact-help"><strong>Vragen, ideeën of iets gevonden dat niet goed werkt?</strong><span>Laat het weten via <a href="mailto:roykienhuis@hotmail.com">roykienhuis@hotmail.com</a>. Ook verzoeken om nummers, functies of andere onderdelen toe te voegen zijn welkom.</span></div>}
      </div>
      <div className="guide-footer">
        <button className="sell-button" onClick={onBack} disabled={step === 0}><ArrowLeft size={15}/> Vorige</button>
        {finalPage
          ? <button className="primary-button guide-start" onClick={onFinish}>{preview ? 'Test afronden' : 'Rondleiding afronden'} <ArrowRight size={16}/></button>
          : <button className="primary-button guide-start" onClick={onNext}>Volgende onderdeel <ArrowRight size={16}/></button>}
      </div>
    </section>
  </div>, document.body)
}

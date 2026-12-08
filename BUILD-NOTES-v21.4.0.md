# Top 2000 Beleggingsspel v21.4.0

## Beheerdersdashboard opgeschoond
- Beheeronderdelen gegroepeerd in deelnemers, spelbeheer, muziekdata en systeem.
- Nieuwe zelfstandige sectie **Wildcards**: inzendingen per doeljaar zijn zichtbaar zonder eerst een nieuwe Excel-lijst te importeren.
- Wildcard open/dicht-instelling staat bij de inzendingen. Definitieve beoordeling wordt beschikbaar zodra de officiële editie van het doeljaar is geïmporteerd.
- De wildcardcontrole is uit de Excel-importstap gehaald; de jaarovergang verwijst naar de zelfstandige wildcardcontrole.
- LinkedIn-klikken verplaatst naar Onderhoud.

## Jaarovergang en persoonlijke historie
- De oude jaarovergang herwaardeerde en verplaatste bestaande posities naar de nieuwe lijst. Dit is vervangen.
- Bij een nieuwe editie wordt per speler de huidige platenkast, het saldo en het transactietotaal gearchiveerd. De handelsfunctie wordt tijdens de rollover tijdelijk uitgeschakeld.
- Nieuwe archieven gebruiken een aparte versie-ID zodat ze niet botsen met oudere archieven die door de vorige rolloverlogica zijn aangemaakt. Oude archieven worden als zodanig gemarkeerd.
- De bijbehorende transacties worden naar een subcollectie van het editiearchief gekopieerd en uit het actieve transactielog verwijderd.
- Iedere speler start de nieuwe editie met 10.000 punten en een lege platenkast.
- Quizpunten en vrijgespeelde portfolio-plekken blijven behouden.
- Onder **Mijn platenkast** zijn de afgesloten platenkasten per editie te bekijken. Deze archieven tellen niet mee voor de huidige ranglijst.
- Noodresetacties zijn expliciet als handmatige reset aangeduid en onderscheiden van de normale jaarovergang.

## Wekelijkse Top 2000 Quiz
- Nieuw vast Quiz-logo/label onderin het scherm opent de quiz.
- Wekelijkse vraag wordt voor alle spelers gelijk geselecteerd uit goedgekeurde algemene vragen (Altijd/Permanent/Editiehistorie). De gekozen vraag en antwoordset worden voor de hele week vastgezet, ook als de vragenbank tussentijds wordt aangepast.
- Quizvragen tonen bronvermelding, juiste antwoord en toelichting na beantwoording.
- Dagelijkse terugkomststreak wordt bij het inloggen bijgewerkt en geeft Quizpunten; opeenvolgende goede weekantwoorden verhogen de antwoordstreak en beloning.
- 100 Quizpunten kunnen worden ingewisseld voor één extra portfolio-plek, met maximaal 10 extra plekken.
- Quizpunten en vrijgespeelde plekken zijn permanent en staan los van het gewone saldo.
- Quizprofielen, check-ins en antwoorden worden uitsluitend door de server bijgewerkt. De Firestore-regels blokkeren directe clientwijzigingen.
- De aankooplimiet wordt zowel in de client als in Firestore-regels verhoogd op basis van server-beheerde vrijgespeelde plekken.
- Vereist de bestaande server-omgeving `FIREBASE_SERVICE_ACCOUNT_JSON`, plus `VITE_FIREBASE_PROJECT_ID` en `VITE_FIREBASE_API_KEY` voor de API-authenticatie.

## Prognose en bronnen
- De prognose gebruikt uitsluitend historische Top 2000-noteringen.
- De zichtbare actuele artiestennieuwssectie (GDELT) is verwijderd; er wordt geen GDELT-nieuws meer opgehaald.
- De actuele Apple Music/Deezer/Google Trends-context is uit de prognose verwijderd. Die gegevens beïnvloeden de prognose niet.
- Historische datasetnaam en jaargang zijn zichtbaar; de officiële NPO Radio 2-statistiekenpagina is als controlelink opgenomen.
- De grafiek, langetermijntrend, recente vijfjaarstrend en historische backtest blijven behouden.

## Genres
- De aparte Wikipedia-actie uit v21.3.2 blijft behouden: alleen nummers zonder bruikbaar genre worden aangeboden en handmatige correcties blijven leidend.

## Testaccount
- Bestaande instelling voor verborgen testaccounts blijft behouden. Gemarkeerde testaccounts worden niet in de openbare ranglijst of online aanwezigheid getoond; in Spelers is de actie om de markering te verwijderen nu duidelijker benoemd.

## Configuratie en uitrol
- Publiceer de bijgewerkte `firestore.rules` in Firebase Console.
- Controleer in Vercel of `FIREBASE_SERVICE_ACCOUNT_JSON` bestaat en geldig is. De Quiz-API gebruikt dezelfde service-accountconfiguratie als de eerdere server-side Firestore-integratie.
- De wekelijkse quiz gebruikt uitsluitend goedgekeurde algemene vragen. Keur vragen in Beheer → Vragenbank goed en zet Geldigheid op Altijd/Permanent.
- Als er een externe Vercel Cron voor `/api/music-trends-cron` was ingesteld, verwijder die geplande taak; de endpoint is in deze release verwijderd.

## Validatie
- TypeScript-transpile/syntaxcontrole uitgevoerd voor alle 33 `.ts`/`.tsx` bronbestanden: geen syntaxdiagnostiek.
- Volledige `npm run build` is niet bevestigd. `npm install` liep vast op timeout en dependencies waren niet beschikbaar in deze omgeving.

# Top2000 Beleggingsspel — projectstatus

## In deze versie
- React + TypeScript + Vite frontend voor Vercel.
- Firebase Authentication met e-mailinloglink.
- Firestore playerprofielen en persoonlijke portfolio's.
- Optionele profielfoto: lokaal verkleind naar 256px JPEG en als kleine data-URL in het eigen Firestore-profiel opgeslagen.
- Markt met de volledige Top 2000-lijst van 2025 (2.000 nummers), zoekfunctie en scrollbare lijst.
- Aankopen met 10.000 punten startkapitaal, prijs `2001 - notering`, één aankoop per nummer per speler.
- Aankoopmutaties via Firestore-transactie.
- Firestore-regels voor portfolio's bijgewerkt: een aankoop verlaagt het saldo, voegt exact één positie toe en laat bestaande posities ongemoeid. De regels gebruiken geen indexering van een Firestore Set.
- Dashboardtekst verduidelijkt: vóór de jaarlijkse herwaardering is de getoonde portefeuillewaarde de oorspronkelijke aankoopwaarde, geen actuele koers.

## Belangrijk na installatie
1. Vervang de bestanden in de GitHub-repository door de inhoud van deze projectmap.
2. **Publiceer ook de nieuwe Firestore-regels.** Open Firebase Console → Firestore Database → Rules, vervang de volledige inhoud door `firestore.rules` uit deze versie en klik op Publish. Alleen de GitHub/Vercel-deployment vernieuwen is hiervoor niet genoeg.
3. Laat de zes bestaande `VITE_FIREBASE_*` environment variables in Vercel staan. Na de GitHub-commit volgt een nieuwe deployment.

## Nog te bouwen
- Beheerderstoegang en beheerderdashboard.
- Excel-upload van een nieuwe Top 2000, automatische matching en handmatige correcties.
- Markt openen/sluiten op ingestelde datums.
- Jaarlijkse herwaardering, uitgevallen nummers op nul zetten en doorschuiven van het vermogen naar het volgende seizoen.
- Historie, groepsranglijst en vergelijkingsgrafieken.
- Verkoop van posities (nog niet besloten/ontworpen).

## Datamodel
- `players/{uid}`: displayName, email, optional photoData.
- `portfolios/{uid}`: cash, holdings-map keyed by Top 2000 rank.
- `editions/{editionId}/tracks/{trackId}`: gereserveerd voor geïmporteerde edities.
- `settings/{settingId}`: gereserveerd voor marktstatus en actieve editie.

## Waardering in deze versie
`cash + aankoopwaarde` wordt getoond als startvermogen plus inleg. Dit is nog geen rendement of actuele marktwaarde. De herwaardering volgt pas wanneer de nieuwe Top 2000-lijst is verwerkt.

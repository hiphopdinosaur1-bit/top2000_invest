# Top2000 Beleggingsspel — projectstatus

## In deze versie (v5 multiplayer)
- React + TypeScript + Vite frontend voor Vercel.
- Firebase Authentication met e-mailinloglink.
- Firestore playerprofielen en persoonlijke portfolio's.
- Optionele profielfoto: lokaal verkleind naar 256px JPEG en als kleine data-URL in het eigen Firestore-profiel opgeslagen.
- Markt met de volledige Top 2000-lijst van 2025 (2.000 nummers), zoekfunctie en scrollbare lijst.
- Aankopen met 10.000 punten startkapitaal, prijs `2001 - notering`, één aankoop per nummer per speler.
- Aankopen via Firestore-transactie; de transactie schrijft expliciet `lastPurchase` zodat Firestore Rules de exacte nieuwe positie en prijs kunnen controleren zonder een Set te indexeren.
- Overzicht en markt zijn gescheiden in twee tabs: **Overzicht** en **Nummer kopen**.
- Overzicht toont saldo, totaal van cash plus aankoopwaarde en de eigen posities.
- Multiplayer deelnemersoverzicht met klikbare portfolio-detailweergave. Publieke profielen staan apart van privéspelersgegevens; e-mailadressen worden niet gedeeld.
- Groepslijst toont huidige portfolio's op basis van aankoopwaarde en aantal posities. Omdat de Top 2000-uitslag nog niet is geïmporteerd, is dit nadrukkelijk geen rendementranglijst.
- Portfolio-analyse toont de verdeling van huidige aankoopwaarde; historische koersgrafiek volgt na jaarlijkse herwaarderingen.

## Belangrijk na installatie
1. Vervang de bestanden in de GitHub-repository door de inhoud van deze projectmap.
2. **Publiceer ook de nieuwe Firestore-regels.** Open Firebase Console → Firestore Database → Rules, vervang de volledige inhoud door `firestore.rules` uit deze versie en klik op Publish. Alleen de GitHub/Vercel-deployment vernieuwen is hiervoor niet genoeg.
3. Laat Vercel opnieuw deployen na de GitHub-commit. De zes bestaande `VITE_FIREBASE_*` environment variables blijven staan.

## Nog te bouwen
- Beheerderstoegang en beheerderdashboard.
- Excel-upload van een nieuwe Top 2000, automatische matching en handmatige correcties.
- Markt openen/sluiten op ingestelde datums.
- Jaarlijkse herwaardering, uitgevallen nummers op nul zetten en doorschuiven van het vermogen naar het volgende seizoen.
- Jaarlijkse historische vermogensgrafiek, rendementranglijst en vergelijkingsgrafieken.
- Verkoop van posities (nog niet besloten/ontworpen).

## Datamodel
- `players/{uid}`: privé displayName, email, optional photoData.
- `publicProfiles/{uid}`: publieke displayName en profielfoto, zonder e-mailadres.
- `portfolios/{uid}`: cash, holdings-map keyed by Top 2000 rank, lastPurchase metadata for rule validation.
- `editions/{editionId}/tracks/{trackId}`: gereserveerd voor geïmporteerde edities.
- `settings/{settingId}`: gereserveerd voor marktstatus en actieve editie.

## Waardering in deze versie
`cash + aankoopwaarde` wordt getoond. Dit is nog geen rendement of actuele marktwaarde. De herwaardering volgt pas wanneer de nieuwe Top 2000-lijst is verwerkt.

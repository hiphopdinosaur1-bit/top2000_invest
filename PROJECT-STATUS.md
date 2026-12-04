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


## Versie 7 – verkoopcorrectie en fase 4 (Excel-import)

- Verkoopbevestiging is nu een dialoogvenster binnen de app; geen browserconfirm. Verkoopfouten en bevestigingen zijn ook zichtbaar in het portfolio.
- Verkoop verwijdert de positie expliciet uit de holdings-map en verhoogt het cashsaldo in dezelfde Firestore-transactie. De transactie wordt in `transactions` geregistreerd.
- Fase 4 ondersteunt `.xls` en `.xlsx` via SheetJS. De import zoekt de kolommen `Notering`, `Titel`, `Artiest` en optioneel `Jaartal`, verwacht precies 2.000 unieke noteringen, en matcht op genormaliseerde titel + artiest met de huidige Top 2000-2025 dataset.
- Exacte matches worden automatisch gekoppeld; afwijkende of nieuwe nummers komen in een correctielijst. De beheerder kan per regel een vorige notering kiezen of `Nieuw / geen match`.
- Opslaan schrijft een concepteditie naar `editions/{editionId}` met 2.000 trackdocumenten onder `tracks/`. Dit verandert de actieve markt en bestaande portefeuilles nog niet. Jaarlijkse herwaardering en activeren van de nieuwe editie zijn fase 5.
- Nieuwe dependency: `xlsx`. Na het vervangen van bestanden moet Vercel de dependency installeren via `package.json`.

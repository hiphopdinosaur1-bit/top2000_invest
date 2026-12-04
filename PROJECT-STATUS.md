# Top2000 Beleggingsspel — projectstatus

## In deze versie
- React + TypeScript + Vite frontend voor Vercel.
- Firebase Authentication met e-mailinloglink.
- Firestore playerprofielen en persoonlijke portfolio's.
- Optionele profielfoto: lokaal verkleind naar 256px JPEG en als kleine data-URL in het eigen Firestore-profiel opgeslagen. Firebase Storage is hiervoor niet nodig.
- Markt met de volledige Top 2000-lijst van 2025 (2.000 nummers), zoekfunctie en scrollbare lijst.
- Aankopen met 10.000 punten startkapitaal, prijs `2001 - notering`, één aankoop per nummer per speler.
- Firestore-regels controleren dat een speler alleen één nieuw nummer toevoegt, de juiste prijs betaalt en geen negatief saldo krijgt.

## Belangrijk bij installatie
1. Vervang de bestanden in de GitHub-repository door de inhoud van deze projectmap.
2. Zet de inhoud van `firestore.rules` in Firebase Console → Firestore Database → Rules en klik op Publish.
3. Vercel moet de zes bestaande `VITE_FIREBASE_*` environment variables blijven bevatten. Na een codewijziging volgt een nieuwe deployment.

## Nog niet in deze versie
- Beheerderdashboard en Excel-upload van een nieuwe Top 2000.
- Automatische matching en jaarlijkse herwaardering.
- Markt sluiten/openen op een ingestelde datum.
- Groepsranglijst en openbare vergelijkingsgrafieken.
- Verkoop van posities.
- Eigen mailprovider voor magic links. De huidige loginlink wordt door Firebase verstuurd.

## Datamodel
- `players/{uid}`: displayName, email, optional photoData.
- `portfolios/{uid}`: cash, holdings-map keyed by old Top 2000 rank.

De browser toont alleen de eigen portfolio. Firestore Security Rules bewaken de aankoopmutaties.

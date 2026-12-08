# Projectstatus – Top 2000 Beleggingsspel

Actuele bronrelease: **v21.4.2** (opgebouwd uit v21.4.1).

## v21.4.2 – rollover met behoud van posities en saldo

- De jaarlijkse editieovergang wist geen portfolio meer en keert geen nieuw startkapitaal uit. Het bestaande cashsaldo en alle gekochte nummers blijven behouden.
- Elke behouden track wordt gekoppeld via de vorige notering (inclusief handmatige importmatches) en opnieuw gewaardeerd op basis van de nieuwe notering: `2001 - nieuwe positie`.
- Een track die niet in de nieuwe lijst staat blijft zichtbaar in de platenkast met waarde €0; verkoop ervan levert altijd €0 op.
- Transactiehistorie blijft in de actieve ledger staan, zodat oorspronkelijke aankopen verifieerbaar blijven bij verkoop. Het oude portfolio wordt daarnaast als historisch snapshot opgeslagen.
- December en januari zijn fee-free: aankopen kosten 100% van de basisprijs en verkoop levert 100% van de actuele positiewaarde op. Buiten die maanden blijft de bestaande verkoopregel van 90% van de oorspronkelijke aankoopprijs gelden.
- Firestore-regels zijn aangepast om dezelfde prijs- en uitbetalingsregels server-side af te dwingen.
- De introductie is bijgewerkt en wordt opnieuw getoond bij v21.4.2.

## v21.4.1 – beheer, quiz, jaargangen en prognosebronnen

- Beheerdersdashboard opnieuw gegroepeerd: Deelnemers, Spelbeheer, Muziekdata en Systeem.
- Wildcardinzendingen hebben een zelfstandige beheerpagina met doeljaarfilter, inzendingsschakelaar, inzendingslijst en definitieve controle zodra de officiële lijst beschikbaar is.
- De oorspronkelijke v21.4.1-jaarovergang archiveerde de platenkast en reset het saldo; dit gedrag is in v21.4.2 vervangen door behoud en herwaardering.
- Afgesloten platenkasten zijn onder Mijn platenkast per editie terug te bekijken. Archieven uit de oudere rolloverlogica worden als zodanig gemarkeerd.
- Nieuwe wekelijkse Top 2000 Quiz met dagelijkse terugkomststreak, goede-antwoordenstreak, Quizpunten en permanente extra portfolio-plekken.
- Quizvraag, antwoordcontrole, beloningen en inwisselen lopen via de server-API. De client kan quizpunten of extra plekken niet zelf aanpassen.
- De prognose gebruikt uitsluitend historische Top 2000-noteringen. GDELT-nieuws en actuele streaming-/trendsignalen zijn uit de prognose verwijderd. De grafiek en bronvermelding blijven leidend.
- De aparte Wikipedia-genrecontrole en bestaande verborgen-testaccountinstelling blijven behouden.

### Verplichte stappen na deploy
1. Publiceer `firestore.rules` in Firebase Console.
2. Controleer in Vercel de variabelen `FIREBASE_SERVICE_ACCOUNT_JSON`, `VITE_FIREBASE_PROJECT_ID` en `VITE_FIREBASE_API_KEY`.
3. Keur in Beheer → Vragenbank algemene vragen goed met geldigheid Altijd, Permanent of Editiehistorie om wekelijkse quizvragen beschikbaar te maken.
4. Verwijder eventueel een oude externe GitHub/Vercel-planning die `/api/music-trends-cron` aanriep; die endpoint bestaat niet meer.
5. Controleer eerst de nieuwe wildcard-inbox en test de quiz met het verborgen testaccount voordat je het spel breder aankondigt.

### Validatie
- `npm run validate:release` controleert de historische dataset, bronvermelding, belangrijke functies, Firestore-beveiligingsregels en TypeScript-syntax.
- `npm run validate:release` slaagt voor v21.4.2 (29 TypeScript-bestanden syntactisch gecontroleerd). Een volledige `npm run build` is niet bevestigd: `npm install` liep vast op timeout en de projectafhankelijkheden waren niet beschikbaar.

## Eerdere releases

Zie de `BUILD-NOTES-v21.3.2.md` en oudere release-notities voor de ontwikkeling van de genre-index, Wikipedia-fallback, vragenbank, wildcardregels en prognose.

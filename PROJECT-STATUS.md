# Projectstatus – Top 2000 Beleggingsspel

Actuele bronrelease: **v21.4.1** (opgebouwd uit v21.3.2).

## v21.4.1 – beheer, quiz, jaargangen en prognosebronnen

- Beheerdersdashboard opnieuw gegroepeerd: Deelnemers, Spelbeheer, Muziekdata en Systeem.
- Wildcardinzendingen hebben een zelfstandige beheerpagina met doeljaarfilter, inzendingsschakelaar, inzendingslijst en definitieve controle zodra de officiële lijst beschikbaar is.
- De jaarovergang archiveert per speler de afgesloten platenkast, saldo en transacties. De nieuwe editie begint met 10.000 punten en een lege platenkast. Quizpunten en vrijgespeelde capaciteit blijven behouden.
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
- In deze omgeving zijn 29 TypeScript-bestanden syntactisch gecontroleerd; releasevalidatie slaagde.
- Een volledige `npm run build` is niet bevestigd: `npm install` liep vast op timeout en de projectafhankelijkheden waren niet beschikbaar.

## Eerdere releases

Zie de `BUILD-NOTES-v21.3.2.md` en oudere release-notities voor de ontwikkeling van de genre-index, Wikipedia-fallback, vragenbank, wildcardregels en prognose.

# Top 2000 Beleggingsspel

React + TypeScript + Vite-app voor het Top 2000 Beleggingsspel. De app wordt gehost op Vercel; Firebase verzorgt authenticatie en Firestore.

## Installatie en lokaal testen

```bash
npm install
npm run dev
```

Controleer voor een release:

```bash
npm run validate:release
npm run build
```

## Deployment

1. Push de projectbestanden naar de gekoppelde GitHub-repository of upload de projectmap volgens de bestaande werkwijze.
2. Laat Vercel de productiebuild uitvoeren.
3. Publiceer `firestore.rules` in Firebase Console wanneer deze release regels heeft gewijzigd.
4. Publiceer `firestore.indexes.json` met `firebase deploy --only firestore:indexes` wanneer deze release nieuwe Firestore-indexen bevat. Voor v21.6.1 is een collection-group-index voor `wildcards.targetYear` toegevoegd.
5. Controleer de Vercel-omgevingsvariabelen die voor ingeschakelde functies nodig zijn. De quiz staat standaard uit en is niet nodig voor de eerste praktijktest.

## Spelregels in het kort

- Nieuwe accounts beginnen met 10.000 punten; het spel gebruikt geen echt geld.
- De basisprijs van een nummer is `2.001 - notering`. Seizoensinstellingen kunnen de koopprijs aanpassen.
- Een speler kan maximaal 25 verschillende nummers bezitten, plus eventueel daadwerkelijk vrijgespeelde extra plekken.
- Een aankoop verlaagt het vrije saldo; de actuele waarde van posities telt mee in het totale vermogen.
- Buiten december en januari levert verkoop 90% van de oorspronkelijke aankoopprijs op. In december en januari levert verkoop de volledige actuele positiewaarde op, zonder transactiekosten.
- Bij de jaarovergang blijven saldo en gekochte nummers behouden. De nieuwe notering bepaalt de nieuwe waarde; een nummer dat uit de lijst verdwijnt wordt €0 waard. Er wordt geen nieuw startkapitaal uitgekeerd.

De interactieve contextuele spelrondleiding navigeert spelers stap voor stap door de echte schermen, markeert het onderdeel dat wordt uitgelegd en blijft open terwijl spelers functies uitproberen. Na afloop kunnen spelers zelfstandig verder.


## Release 21.6.3
- Added a future-quiz announcement to the final onboarding step: weekly assignments are planned from week one, with potential in-game capital rewards, detailed rules to follow, and a large question bank designed to minimize repeated questions between players.

## Release 21.7.6 — Top 2000 Café
- De openbare communitychat is beschikbaar voor ingelogde spelers via de popup linksonder.
- Berichten worden live bijgewerkt; de laatste 50 worden direct geladen en oudere berichten zijn per pagina terug te lezen.
- Profielfoto's worden uit bestaande openbare spelersprofielen opgehaald.
- Typ-indicatoren zijn actief zolang de chat geopend is.
- Alleen beheerders kunnen belangrijke mededelingen markeren en berichten verwijderen.
- Publiceer bij deze release ook de bijgewerkte `firestore.rules` met `firebase deploy --only firestore:rules`.

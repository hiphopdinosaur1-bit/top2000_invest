# Top2000 Beleggingsspel v16

## Nieuw
- Persoonlijke platenkast op het overzicht: albumhoezen van de eigen portfolio-nummers, als collectiepresentatie.
- In de marktlijst tonen kleine profielfoto's welke spelers een nummer in hun portfolio hebben, met een aantal bezitters.
- Live luisterstatus: als een speler een nummer via de ingebouwde YouTube-player start, verschijnt die speler bij 'Luistert momenteel' op het overzicht van andere deelnemers. De status wordt verwijderd bij stoppen/sluiten; achtergebleven status wordt na twee minuten als verouderd beschouwd.
- Firestore-regels toegevoegd voor de eigen `playerPresence/{uid}` status: ingelogde spelers kunnen deze lezen; alleen de eigenaar kan zijn eigen status schrijven of verwijderen.
- Player uitgebreid met Top 2000-logo en een draaitafelillustratie met draaiende plaat en albumhoes.

## Belangrijk
- `firestore.rules` moet ook in Firebase Console worden gepubliceerd. Anders worden live luisterstatussen door Firestore geweigerd.
- Live luisteren toont alleen nummers die via de speler in deze app zijn gestart. De app kan niet zien wat iemand buiten de app luistert.
- YouTube blijft de daadwerkelijke audio/video-bron. De iframe is zichtbaar gehouden en minimaal 200×200 pixels om binnen de YouTube-embedvereisten te blijven.
- Bestaande accounts, portfolio's, transacties en edities worden niet gemigreerd of verwijderd.

## Validatie
- ZIP-inhoud gecontroleerd.
- Volledige TypeScript/Vite-build kon niet lokaal worden uitgevoerd: `npm install` liep vast op timeout. Laat Vercel de build controleren.

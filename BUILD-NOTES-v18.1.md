# Top 2000 Beleggingsspel v18.1

## Basis
Gebaseerd op v17.2.2. De bestaande v17 Firestore-optimalisaties en functionaliteit zijn behouden.

## Wijzigingen
- Tussentijdse verkoop betaalt 90% van de oorspronkelijke aankoopprijs uit, afgerond naar beneden op hele punten.
- De oorspronkelijke aankoopprijs wordt bij aankoop opgeslagen en tijdens jaarlijkse herwaardering behouden.
- Beheerder kan de spelmodus centraal in- en uitschakelen. Als de spelmodus uit staat, zijn kopen en verkopen geblokkeerd in de app en via Firestore-regels.
- Beheerder kan één speler volledig resetten naar 10.000 punten. Portfolio, transacties, portfoliohistorie en luisterstatus worden verwijderd; account en profiel blijven bestaan. De speler wordt bij reset ook gedeblokkeerd.
- Bestaande testaccount-verberging, albumhoezen, YouTube-speler, deelnemers-/luisterstatus en compacte Firestore-edities blijven behouden.

## Belangrijk
- Playlistfunctionaliteit is bewust niet opgenomen; dat is een aparte vervolgstap.
- Publiceer de meegeleverde `firestore.rules` in Firebase wanneer je deze versie uitrolt. Zonder de bijgewerkte regels wordt de 90%-verkoop geweigerd.
- `firestore.indexes.json` is behouden uit v17.2.2.

## Controle
- TypeScript/TSX-transpilatie (syntaxcontrole) uitgevoerd voor `src/App.tsx`, `src/lib/game.ts` en `src/types.ts`: geen syntaxfouten.
- Volledige `npm run build` kon in deze omgeving niet worden uitgevoerd: npm kon de registry niet bereiken (DNS `EAI_AGAIN`), dus dependencies konden niet worden geïnstalleerd.
- Firestore-regels zijn bijgewerkt maar niet in een Firebase Emulator getest.
- Voor oudere posities zonder opgeslagen oorspronkelijke aankoopprijs probeert de verkoopfunctie deze eenmalig terug te vinden in de eigen aankooptransacties; alleen als daar geen match bestaat, valt zij terug op de huidige opgeslagen positieprijs.

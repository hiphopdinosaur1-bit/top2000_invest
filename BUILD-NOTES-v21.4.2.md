# Build-notes v21.4.2 – portfolio rollover en kosteloos handelen

## Jaarovergang
- Het oude gedrag uit v21.4.0/v21.4.1 (portfolio archiveren, cash resetten naar 10.000 en holdings wissen) is vervangen.
- Cash blijft exact behouden. Alle gekochte tracks blijven in het actieve portfolio.
- Tracks worden primair gekoppeld aan hun vorige notering (`previousRank`), zodat ook handmatige koppelingen uit de Excel-import correct worden verwerkt. Titel/artiest-normalisatie is de fallback.
- Nieuwe waarde = `2001 - nieuwe notering`. Een track die niet in de nieuwe lijst voorkomt blijft zichtbaar als positie met waarde €0.
- Posities worden opnieuw gesleuteld op de nieuwe notering. Uitvallers krijgen een aparte stabiele sleutel, zodat ze geen nieuwe marktpositie blokkeren.
- Het vorige portfolio wordt als snapshot bewaard. De oorspronkelijke transacties blijven in de actieve ledger staan, zodat verkoop de oorspronkelijke aankoop kan blijven verifiëren.

## Handelsregels
- December en januari: aankopen tegen 100% van de basisprijs; verkopen tegen 100% van de actuele positiewaarde. Geen transactiekosten.
- Buiten december en januari blijft de bestaande verkoopregel van 90% van de oorspronkelijke aankoopprijs actief.
- Een track die uit de nieuwe lijst is gevallen blijft altijd €0 waard, ook bij verkoop buiten december/januari.
- Firestore-regels dwingen dezelfde berekening af als de client. Publiceer `firestore.rules` bij deployment.

## UI en onboarding
- Verkoopbevestiging toont de verwachte uitbetaling op basis van de actuele regel.
- De platenkast markeert nummers die uit de nieuwe lijst zijn gevallen.
- Portfolio-overzicht spreekt over actuele positiewaarde in plaats van aankoopwaarde.
- De introductie is aangepast en wordt opnieuw getoond bij v21.4.2.

## Validatie
- `npm run validate:release` slaagt; 29 TypeScript-bestanden zijn syntactisch gecontroleerd.
- Een volledige `npm run build` kon niet worden uitgevoerd: de installatie van projectafhankelijkheden liep vast op timeout.

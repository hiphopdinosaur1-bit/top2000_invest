# Fallback en vragenbankbeleid

## Bevroren fallback

- Fallbackrelease: `Top2000-Beleggingsspel-v21.6.6.zip`
- Bevroren kopie: `fallback-freeze/Top2000-Beleggingsspel-v21.6.6-FROZEN.zip`
- SHA-256: `a62ae77c677088f7f7fdbdba36cf12d83e159086eb5b107f6e667c5ee5839ebd`
- Deze release is de terugvalversie en wordt niet aangepast. Nieuwe ontwikkeling gebeurt in een hogere versiereeks.

## Vragenbank

- `Altijd` / `Permanent` zijn algemene vragen en blijven bruikbaar bij nieuwe edities.
- `Editiehistorie` is bedoeld voor algemene historische feiten die niet uitsluitend over één actuele lijsteditie gaan.
- `Editie YYYY` en `Top 2000 YYYY` zijn gekoppeld aan één jaargang. Deze vragen kunnen in het beheer op jaargang worden gefilterd en in bulk worden gearchiveerd.
- Archiveren verwijdert vragen niet definitief. Het wijzigt alleen de status, zodat ze niet meer in toekomstige quizselecties verschijnen en later nog terug te vinden zijn.
- Bij het vervangen van een jaargang archiveert de beheerder de oude jaargang en importeert/geneert daarna de nieuwe editievragen.
- De wekelijkse spelersquiz selecteert uitsluitend goedgekeurde algemene vragen (`Altijd`, `Permanent`, `Algemeen`, `Editiehistorie` of legacy zonder scope). Editiegebonden vragen worden niet automatisch in de wekelijkse quiz gemengd.
- Een reeds toegewezen weekvraag blijft als historische assignment bestaan; archiveren verandert geen reeds opgeslagen antwoorden of resultaten.

## Nieuwe algemene vragen

`src/data/evergreen-question-seed.ts` bevat de aparte, jaarloze startset. Deze staat los van de lijstgebonden vragen in `question-bank-seed.ts`.

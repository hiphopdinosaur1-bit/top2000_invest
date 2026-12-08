# Release 21.7.0 — fallback vastzetten en vragenbank opschonen

- v21.6.6 blijft de ongewijzigde fallback; de exacte ZIP en SHA-256 staan in `FALLBACK-AND-QUESTION-BANK.md`.
- Vragenbankbeheer heeft nu een filter op jaargang.
- Editiegebonden vragen kunnen per geselecteerd jaar in één actie worden gearchiveerd; ze worden niet definitief verwijderd.
- De algemene wekelijkse quiz accepteert ook de scope `Algemeen`; jaargangscopes blijven buiten de automatische wekelijkse selectie.
- Er is een aparte jaarloze startset toegevoegd in `src/data/evergreen-question-seed.ts`.
- Bestaande import-/markt-/jaarovergangslogica is niet aangepast.

Validatie: ZIP-integriteit gecontroleerd. Volledige TypeScript/Vite-build niet uitgevoerd: dependencies konden niet worden geïnstalleerd (geen package-lock.json; `npm install` liep vast op timeout).

# v20.2.1 – Buildfix vragenbank

## Opgelost
- Verwijderd: de ongebruikte `NPO_HISTORY`-constante uit `QuestionBankAdmin.tsx`.
- Dit lost TypeScript-fout `TS6133` op die Vercel in de build van v20.2.0 rapporteerde.
- Versienummer en releasevalidatie bijgewerkt naar 20.2.1.

## Ongewijzigd
- De privévragenbank en alle 154 conceptvragen blijven behouden.
- Firestore-regels, importgedrag, vraagstatussen, prognose, seizoenslogica en externe databronnen zijn inhoudelijk niet gewijzigd.
- Er zijn geen betaalde API's, abonnementen of nieuwe verplichte omgevingsvariabelen toegevoegd.

## Teststatus
- De gemelde TypeScript-fout is rechtstreeks verholpen door de ongebruikte declaratie te verwijderen.
- De volledige productiebuild is in deze omgeving niet uitgevoerd omdat de projectdependencies niet beschikbaar zijn. Laat Vercel de volledige `npm run build` uitvoeren.

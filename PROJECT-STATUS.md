# Projectstatus — Top 2000 Beleggingsspel

## v19.1.0 — Jaargang 1 (7 december 2026)
- Behoudt de genre-index, correctie-interface, herstelopties en read-only database-export uit v19.0.1.
- Portfolio-limiet 25 posities, in app en Firestore-regels.
- Automatische handelskalender met beheerderoverride.
- Prognosepagina met volledige Top 2000-historie en afzonderlijke trend over vijf recente jaren.
- Introductie bij eerste login van de release, heropenbaar via help/menu en met beheerderspreview.
- Badgecriteria met waar beschikbare bijdragende nummers; player-watermark/logo hersteld op desktop.
- Zie `BUILD-NOTES-v19.1.0.md` voor uitleg, beperkingen, validatie en publicatiestappen.
- Volledige Vite-productiebuild moet nog door Vercel worden bevestigd; Firebase Rules moeten los van Vercel worden gepubliceerd.


## Versie 8
- Officieel Top 2000-logo in de header.
- Accentkleur omgezet naar rood passend bij het officiële logo.
- Verkoopvalidatie in Firestore aangescherpt: de positie moet daadwerkelijk verdwijnen en het saldo moet exact met de verkoopprijs stijgen.
- Verkoop en transactielog blijven één atomaire Firestore-transactie.
- Beheer-tab altijd zichtbaar; niet-beheerders zien een UID-gebaseerde installatie-uitleg in plaats van beheeracties.
- Fase 4 Excel-import: 2.000 regels valideren, exact matchen op titel/artiest, handmatige correcties, dubbele vorige-noteringkoppelingen blokkeren, concepteditie opslaan.

## Nog te doen
- Fase 5: jaarlijkse herwaardering en activering van een concepteditie.
- Historische vermogens- en rendementsgrafieken na de eerste herwaardering.
- Volledige productiebuild en praktijktest met de echte Firebase-configuratie.

## Firebase beheerder
Maak `admins/{Firebase Auth UID}` handmatig aan in Firestore. Het document moet een veld `enabled: true` bevatten. De app verleent nooit zelf admin-rechten.


## v8.3 test build (2024 → 2025)
- Baseline dataset switched to the official 2024 Top 2000 workbook (2,000 rows).
- Excel import matches against the currently active edition; imported editions remain drafts until reviewed.
- Admin can run an explicit annual rollover: archive each portfolio, remap holdings by previous rank, apply the new rank-based value, drop unmatched holdings to zero by removing them from the active portfolio, activate the new edition, and leave the market closed.
- Per-player transaction history added.
- First-login rules guide added, with a help button to reopen it.
- UI transitions and reduced-motion support added.
- Firestore rules extended for owner/admin access to archived portfolio snapshots.
- Important test note: portfolios created under v8.2 used the 2025 rank list. Use fresh test accounts or reset test portfolios before testing the 2024 baseline.

## v9 werkronde (4 december 2026)
- Primaire login uitgebreid met e-mailadres + zelfgekozen wachtwoord.
- Nieuwe deelnemers kunnen een account maken; bestaande email-linkaccounts kunnen na inloggen een wachtwoord instellen op dezelfde Firebase UID.
- E-maillinklogin blijft beschikbaar als migratie- en terugvaloptie.
- Wachtwoord vergeten-flow toegevoegd.
- Portfolio toont na een jaarovergang vorige notering en vorige waarde naast huidige notering/waarde.
- Jaarresultaat vóór/na herwaardering toegevoegd; historische vermogensgrafiek gebruikt opgeslagen portfolio-edities.
- Excel-jaartal wordt automatisch uit gangbare bestandsnamen gehaald, waaronder NPO-Radio-2-Top-2000-2024 en TOP2000-2025.
- Jaarovergang is nu per portfolio atomair en hervatbaar: bij een onderbreking worden reeds gearchiveerde/omgezette accounts overgeslagen.
- Footer-credit aangepast naar Roy Kienhuis met LinkedIn-link.

## Validatie
- TypeScript-syntaxis is gecontroleerd; de volledige `npm run build` kon in deze omgeving niet worden uitgevoerd omdat het ophalen van npm-afhankelijkheden time-out gaf. Voer de productiebuild daarom na installatie uit via Vercel of lokaal voordat de versie live gaat.
- Voer geen jaarovergang uit op productiegegevens voordat de nieuwe versie en Firestore-regels zijn gecontroleerd en een back-up/export van de bestaande data beschikbaar is.

## v10 — dashboard en mobiele verbetering
- De ingebouwde fallback-marktlijst is nu de Top 2000 van 2025; de importvergelijking gebruikt daarmee 2025 als vorige editie. De volgende importnaam start op 2026.
- Admin krijgt een Firestore-editiearchief met status, bestandsnaam en aantal tracks, los van het veld voor de actieve editie.
- Portefeuilleposities tonen vorige notering, vorige waarde, huidige waarde en het verschil in punten en percentage.
- Dashboard bevat korte uitleg over cash, stijgers, uitvallers en beperkte opwaartse ruimte bij hoge noteringen.
- Navigatie schakelt op mobiel naar een compacte grid zodat Mijn transacties en Beheer binnen het scherm blijven.
- Footer-credit is uitgebreid met de door de eigenaar aangeleverde portretfoto en bestaande LinkedIn-link.
- Login- en accountmigratiecode uit v9 is behouden.
- Productiebuild kon hier niet worden gevalideerd omdat npm-installatie in deze omgeving time-out gaf; test de Vercel Preview-build vóór productie.

## v11 changes (December 2026)
- The 2025 market dataset now carries 2024 rank history for the 1,809 exact title/artist matches. Tracks that were not listed in 2024 are explicitly represented as having no 2024 rank.
- Market and portfolio rows show the two most recent historical editions plus the live rank; older rank data remains stored in `rankHistory` and is retained during future edition imports/rollovers.
- Help content is presented only in a modal opened from the question-mark icon in the top bar; the inline education panel was removed. The modal includes the verified Marco Borsato example.
- Album artwork is loaded lazily from the public iTunes Search API and cached in localStorage. Artwork appears in the market, own portfolio, participant portfolio, and transaction lists when an exact-enough title/artist match is found. Unmatched tracks keep a neutral placeholder.
- Admin reset action returns every portfolio to 10,000 cash points, clears holdings and transaction records, and retains player accounts plus edition records. The reset is protected by a confirmation dialog.
- Build could not be verified in this environment because npm dependencies were unavailable and npm install timed out; run `npm install` and `npm run build` in Vercel/local before production deployment.

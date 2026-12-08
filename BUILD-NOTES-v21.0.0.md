# Top 2000 Beleggingsspel v21.0.0

## Scope

Deze release bouwt voort op v20.2.1. De gewone spelersdashboardpagina's en overige bestaande spelonderdelen zijn niet opnieuw ontworpen. Alleen het prognosedashboard is opnieuw ingedeeld.

## 1. Prognosedashboard

- Drie afzonderlijke onderdelen: **Prognose**, **Muziekmomentum** en **Modelcontrole**.
- De pagina opent standaard op Prognose; trends en validatie staan niet langer allemaal tegelijk op het scherm.
- De bestaande historische prognose en walk-forward-validatie blijven behouden.
- Trendgegevens worden live uit de gedeelde Firestore-snapshot gelezen.
- De handmatige knop voor trendverversing is uit het spelersdashboard verwijderd.

## 2. Automatische muziektrends

- GitHub Actions start drie keer per dag om 06:15, 13:15 en 20:15 in `Europe/Vienna` (inclusief zomertijd). De workflow gebruikt Node.js 24.
- De workflow roept een beveiligd Vercel-endpoint aan. Dat endpoint haalt de actieve editie op, verzamelt Apple Music NL, Deezer Global en Google Trends en schrijft de gedeelde snapshot naar `musicTrendSnapshots/{editionId}`.
- Apple Music en Deezer wegen elk 50%; Google Trends blijft uitsluitend context.
- Per dag wordt ieder tijdslot maximaal één keer verwerkt.
- Bij een onbereikbare of lege bronrespons blijven de laatst bekende gegevens van die bron behouden. Als alle bronnen falen, wordt de vorige snapshot niet vervangen.
- De API-route voor handmatig verversen geeft HTTP 410 terug. Er is geen handmatige spelersknop meer.
- De workflow vereist eenmalige secrets/configuratie; zie **Eenmalige configuratie automatische trends** hieronder.

### Eenmalige configuratie automatische trends

1. Deploy de release naar Vercel en publiceer de bijbehorende `firestore.rules`.
2. Maak in Google Cloud Console een aparte service-account voor dit Firebase-project. De Firestore IAM-rol is niet fijnmazig tot alleen de collectie `musicTrendSnapshots` te beperken; beschouw de sleutel daarom als een krachtige servergeheim en geef uitsluitend de minimaal beschikbare Firestore-rol die voor deze REST-toegang nodig is. De route leest alleen `settings/game` en de actieve editie en schrijft alleen `musicTrendSnapshots/{editionId}`. Download de JSON-sleutel en commit die nooit naar GitHub.
3. Voeg in Vercel → Project → Settings → Environment Variables, voor **Production**, toe:
   - `FIREBASE_SERVICE_ACCOUNT_JSON`: de volledige inhoud van de service-account-JSON. Zet dit niet in GitHub of in frontend-variabelen.
   - `MUSIC_TRENDS_CRON_TOKEN`: een willekeurige geheime token. Genereer lokaal bijvoorbeeld met `openssl rand -hex 32`.
4. Open GitHub → repository `hiphopdinosaur1-bit/top2000_invest` → Settings → Secrets and variables → Actions. Voeg daar een repository secret `MUSIC_TRENDS_CRON_TOKEN` toe met exact dezelfde token.
5. Alleen wanneer het Vercel-productiedomein niet `top2000-beleggingsspel.vercel.app` is: voeg ook repository secret `VERCEL_PRODUCTION_URL` toe met alleen de domeinnaam (zonder `https://`).
6. Zorg dat `.github/workflows/music-trends.yml` naar de standaardbranch `main` is gecommit en dat Actions voor de repository zijn ingeschakeld. GitHub voert geplande workflows uit op de laatste commit van de standaardbranch.
7. Controleer na de eerste uitvoering GitHub → Actions en Firestore → `musicTrendSnapshots`. De eerste automatische meting verschijnt na het eerstvolgende geplande tijdslot.

Er is geen Google Cloud Scheduler, betaalde API of betaalde abonnementskoppeling toegevoegd. GitHub Actions en de bestaande Vercel/Firebase-projecten worden gebruikt. De functie heeft in `vercel.json` een maximale duur van 60 seconden ingesteld. GitHub Free bevat een inbegrepen compute-tegoed; voor private repositories wordt het door Actions gebruikt. Deze workflow kapt iedere uitvoering na 10 minuten af (maximaal 900 runner-minuten per 30 dagen als alle drie dagelijkse runs steeds de volledige timeout gebruiken). Andere workflows op hetzelfde account tellen mee voor het tegoed. Extra gebruik kan na het inbegrepen tegoed worden gefactureerd. Om binnen de gratis afspraak te blijven, stel bij GitHub → Settings → Billing → Budgets and alerts voor GitHub Actions een harde limiet in en schakel **Stop usage when budget limit is reached** in. Dan stopt extra Actions-gebruik zodra de limiet bereikt is; de trendupdates pauzeren in plaats van kosten te veroorzaken.

## 3. Beveiliging van aankopen en verkopen

- Firestore berekent en controleert het aankooppercentage en de aankoopprijs opnieuw; een client kan de prijs niet zelf kiezen.
- In één aankooptransactie mag precies één nieuwe positie worden toegevoegd. Alle bestaande posities moeten volledig ongewijzigd blijven.
- In één verkooptransactie mag precies één positie worden verwijderd. Alle overige posities moeten volledig ongewijzigd blijven.
- Een aankoop of verkoop wordt alleen geaccepteerd wanneer in dezelfde atomaire Firestore-transactie ook het corresponderende transactierecord wordt aangemaakt. De regel vergelijkt speler, type, nummer, bedrag, datum en titel/artiest.
- Nieuwe posities bewaren ook het ID van hun oorspronkelijke, onveranderlijke kooptransactie. De verkoop haalt het betaalde bedrag uit dat kooprecord; een oud veld in het portfolio is niet langer de bron van waarheid.
- Bestaande posities zonder transactie-ID worden gekoppeld via speler, titel, artiest, oorspronkelijke betaalde prijs en een koopdatum die uiterlijk op de opgeslagen aankoopdatum valt. De huidige notering kan door een jaarlijkse lijstupdate verschillen van de oorspronkelijke koopnotering; daarom wordt de historische aankoop niet op het huidige rangnummer gematcht. Bij gelijke tijdstempels en gelijke bedragen is de uitbetaling identiek. Als de oorspronkelijke aankoopprijs/datum of een passend kooprecord ontbreekt, wordt verkoop geblokkeerd in plaats van een mogelijk onjuist bedrag uit te keren; zo'n uitzonderlijke positie moet eerst door de beheerder worden gecontroleerd.
- De latere verkoopwaarde blijft exact 90% van het geverifieerde bedrag (`floor(aankoopbedrag × 0,9)`).
- Voorbeeld: basisprijs 1.000 bij 150% = 1.500 betaald; verkoop = 1.350 terug. De seizoentoeslag wordt dus niet nogmaals extra ingehouden bij verkoop.
- Het maximum van 25 posities blijft gelden.

**Verplicht:** publiceer het meegeleverde `firestore.rules`-bestand in Firebase Console → Firestore Database → Rules. Zonder deze nieuwe regels zijn de aangescherpte controles niet actief. De regels kunnen vanuit de app niet automatisch worden gepubliceerd.

## 4. Seizoensplanning

- De opstartfase blijft een aparte beheerinstelling. Zolang deze actief is, betaalt iedereen 100%.
- Na het beëindigen van de opstartfase geldt automatisch: december (vanaf de ingestelde grens) en januari actief seizoen; februari laatste handelsmaand; maart tot en met november buiten seizoen.
- De toeslagperiode in december loopt standaard tot en met **14 december**. De beheerder kan de laatste toeslagdag later verlengen via Beheer → Spel & markt (14 t/m 31 december).
- De drie aankooppercentages blijven afzonderlijk instelbaar tussen 100% en 500%. De code-default voor **Maart – november** is nu 150%; december/januari en februari blijven standaard 100%. De aparte opstartfase overschrijft alle percentages naar 100% zolang deze actief is.
- Bestaande waarden die al in Firestore zijn opgeslagen, worden bewust niet automatisch overschreven. Controleer daarom na deploy in Beheer → Spel & markt of **Maart – november** op 150% staat en sla dit zo nodig één keer op. Pas daarna de opstartfase uit wanneer de toeslag daadwerkelijk moet ingaan.
- De markt blijft open zolang het spel actief is. De seizoenen bepalen uitsluitend het aankooppercentage.
- De app en Firestore gebruiken UTC voor de exacte datumgrens, zodat de clientberekening en serverbeveiliging dezelfde kalenderdag hanteren.

## 5. Vragenbank

- De juiste antwoordoptie en uitleg zijn in Beheer → Vragenbank standaard verborgen.
- Per vraag is er een knop **Toon antwoord en uitleg**. De onthulling is alleen lokaal zichtbaar en verandert niets in Firestore.
- De set blijft 154 vragen groot (12 bestaande + 142 nieuwe). De 142 seeds blijven concepten. Er is geen spelersweergave of challenge toegevoegd.

## 6. Albumhoezen

- De volledige Top 2000-lijst 2025 is als aparte export voorbereid: 1.901 nummers hebben al een gekoppeld MusicBrainz Recording-ID; 99 nummers vragen nog om een exacte MusicBrainz-zoekactie.
- De nieuwe `public/album-covers/manifest.json` is een afzonderlijke index. De app controleert deze index vóór bestaande lokale opslag en de bestaande externe zoekfallback.
- `scripts/collect-album-covers.mjs` kan de manifest vullen met exacte titel-/artiestmatches en verwijzingen naar frontcovers uit Cover Art Archive. Bestaande manifestregels worden niet verwijderd of overschreven; de job kan worden hervat.
- De collector is **niet** automatisch uitgevoerd in deze release. Start hem pas nadat de huidige TheAudioDB-genreherindexering is afgerond:

  ```bash
  MUSICBRAINZ_CONTACT=you@example.com npm run collect:album-covers
  ```

  Vervang `you@example.com` door een echt contactadres dat in de MusicBrainz User-Agent kan worden opgenomen. Later uitsluitend niet-gevonden tracks opnieuw proberen kan met `MUSICBRAINZ_CONTACT=you@example.com npm run collect:album-covers -- --retry-missing`.
- De manifest bewaart ook negatieve zoekresultaten, zodat nummers zonder hoes niet bij ieder bezoek opnieuw worden opgezocht. Gebruik `--retry-missing` om later alleen deze negatieve resultaten opnieuw te controleren.
- De repository bewaart de index en URL-verwijzingen, geen gekopieerde albumhoesbestanden. Cover Art Archive-afbeeldingen blijven auteursrechtelijk bij hun rechthebbenden; de release kopieert of herdistribueert die bestanden niet. Daardoor worden herhaalde zoekacties vermeden, maar de afbeelding zelf blijft door de bron gehost.
- De huidige genre-index, `genreIndexBuckets`, `genreIndexJobs/current`, TheAudioDB-API en lopende genreherindexering zijn niet aangepast of gestart door deze release.

## 7. Validatie en beperkingen

Uitgevoerd:

- `npm run validate:release` — geslaagd.
- Historische dataset: 4.925 nummers over 27 jaargangen (1999–2025).
- Vragenbank: 154 conceptvragen; 125 historische antwoorden opnieuw rij-voor-rij geverifieerd.
- Walk-forward-validatie 2016–2025 opnieuw uitgevoerd.
- Seizoensgrenzen 1 maart, 30 november, 14 december, 15 december en 1 februari gecontroleerd.
- Prijsvoorbeeld 1.000 × 150% = 1.500; verkoop 90% van de oorspronkelijke koopledger = 1.350 gecontroleerd.
- Syntaxiscontroles uitgevoerd voor de gewijzigde TypeScript/TSX-modules; Node-scriptchecks geslaagd.

Niet uitgevoerd:

- De volledige `npm run build` kon niet worden afgerond: de omgeving kon de npm-registry niet bereiken (`EAI_AGAIN`) en had de projectdependencies niet beschikbaar. Een losse `tsc -b`-poging strandde daarom op ontbrekende React/Firebase/Vite/XLSX/Recharts-pakketten; de daaropvolgende typefouten zijn daardoor niet als echte codefouten te beoordelen.
- Firestore Security Rules zijn niet in een Firebase Emulator/production project gecompileerd of live getest. Vercel deployment, GitHub Actions-uitvoering, Google service-account-toegang en externe muziektrendbronnen zijn niet live getest.
- Albumhoezen zijn niet verzameld; de collector moet na de huidige genreherindexering handmatig worden gestart.

Test daarom de Vercel-build en publiceer de Firestore-regels afzonderlijk voordat spelers transacties uitvoeren. Controleer daarna een aankoop en verkoop met een testaccount.

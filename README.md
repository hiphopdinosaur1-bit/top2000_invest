# Top 2000 Beleggingsspel

Actuele release: **v21.4.1**. Zie `BUILD-NOTES-v21.4.1.md` voor de nieuwe beheerindeling, zelfstandige wildcard-inbox, wekelijkse Quiz, jaararchieven, lege startportefeuilles en historische prognosebronnen.

Voor een snelle projectcontrole na installatie van de dependencies: `npm run validate:release`. Publiceer na iedere release ook `firestore.rules`; voor de Quiz-API moeten de Firebase-omgevingsvariabelen uit `BUILD-NOTES-v21.4.1.md` beschikbaar zijn in Vercel.

## Versiegeschiedenis en automatische genre-fallback

- MusicBrainz blijft de primaire bron voor nummer- en opnamegegevens.
- Als MusicBrainz geen bruikbare genre-tags oplevert, probeert de app automatisch TheAudioDB. Als een MusicBrainz-recording-ID beschikbaar is, gebruikt de fallback die ID; anders zoekt hij op titel en artiest. Alleen exacte matches worden geaccepteerd.
- TheAudioDB levert genre- en stijlvelden op trackniveau. Die worden vertaald naar de vaste genrekeuzes van het spel.
- Een nieuwe Excel-editie start na het opslaan als concepteditie automatisch de genre-indexering. Bestaande genres en handmatige correcties blijven behouden.
- Voor de bestaande lijst staat in **Beheer → Genre-index** de knop **Vul ontbrekende genres automatisch aan via TheAudioDB**. Die verwerkt bestaande onbekende genres zonder MusicBrainz opnieuw te doorlopen.
- De gedeelde TheAudioDB-testkey `123` is ingebouwd. Je hoeft geen API-key of extra Vercel-omgevingsvariabele aan te maken. De wachtrij houdt minimaal 2,1 seconde tussen TheAudioDB-aanvragen.
- De gratis zoekmethode geeft maximaal één resultaat terug. De app accepteert dat resultaat alleen als titel en artiest exact overeenkomen, of als de MusicBrainz-recording-ID overeenkomt. Sommige nummers kunnen daardoor nog steeds geen match krijgen.

Chosic heeft geen bevestigde openbare API voor geautomatiseerde genre-opvraging. De app gebruikt daarom de officiële TheAudioDB-track-API in plaats van de Chosic-webpagina te scrapen.

---

## Projectbeschrijving

Een React + TypeScript + Vite-app voor het jaarlijkse Top 2000 beleggingsspel. De app wordt gehost op Vercel, de broncode staat op GitHub en Firebase verzorgt authenticatie en Firestore. Bij een nieuwe editie blijven bestaand saldo en gekochte nummers behouden. Posities worden opnieuw gewaardeerd op basis van de nieuwe notering; nummers die uit de lijst verdwijnen worden €0 waard. De prognose gebruikt historische Top 2000-noteringen en toont de gebruikte bronvermelding.




## v21.0.0 – prognose, automatische trends en transactiebescherming

- Prognosedashboard opgesplitst in drie overzichtelijke onderdelen: Prognose, Muziekmomentum en Modelcontrole. Andere dashboards blijven ongewijzigd.
- Trendupdates worden drie keer per dag vanuit GitHub Actions ingepland in `Europe/Vienna`; de uitkomst wordt gedeeld via Firestore. Er is geen openbare handmatige updateknop. De geplande workflow gebruikt het inbegrepen GitHub Actions-tegoed; stel een harde Actions-uitgavenlimiet in om betaalde overschrijding te blokkeren.
- Bronuitval of een lege respons laat de laatst bekende brondata intact.
- Juiste antwoorden en uitleg in de admin-vragenbank zijn standaard verborgen achter een knop.
- Firestore weigert aankopen/verkopen die meer dan één positie wijzigen of geen gekoppeld transactierecord in dezelfde transactie bevatten. Verkoop blijft 90% van het werkelijk betaalde bedrag.
- De buiten-seizoentoeslag loopt standaard t/m 14 december; deze einddag kan de beheerder verlengen. De code-default voor maart–november is 150%; een bestaande Firestore-instelling wordt niet stilzwijgend overschreven.
- Een aparte albumhoesindex en hervatbare verzamelactie zijn toegevoegd. De bestaande genre-index wordt niet aangepast. De collector is nog niet uitgevoerd; zie de v21-buildnotities.

**Belangrijk na deploy:** publiceer `firestore.rules` opnieuw. Voor automatische trends zijn de Vercel- en GitHub-secrets uit `BUILD-NOTES-v21.0.0.md` nodig.

## v20.2.1 – Buildfix vragenbank
- Verwijderd: ongebruikte `NPO_HISTORY`-constante die Vercel-buildfout TS6133 veroorzaakte.
- Geen functionele wijzigingen.

## v20.2.0 – Uitgebreide privévragenbank

- De privé-importset is uitgebreid tot 154 vragen: de 12 eerdere startvragen plus 142 nieuwe vragen.
- De nieuwe voorraad bevat officiële NPO-feiten (inclusief editiegebonden 2026-feiten en de NPO-hofleveranciersstatistieken 2025) en vragen die zijn afgeleid van het historische Top 2000-projectoverzicht 1999–2025.
- Iedere vraag heeft vier antwoordopties, één gemarkeerd correct antwoord, uitleg, categorie, moeilijkheid, geldigheidsbereik en bronlink.
- De releasevalidatie controleert 125 historische antwoorden rij-voor-rij tegen de meegeleverde lijstdata en signaleert onduidelijke dubbele songtitels.
- Nieuwe vragen worden uitsluitend als concept geïmporteerd. De import slaat bestaande vraagteksten over en gebruikt één Firestore-batch.
- Geen spelersweergave, openbare query, score of wekelijkse challenge toegevoegd.

## v20.1.0 – Privévragenbank (beheer)

- Nieuw onderdeel **Beheer → Vragenbank** om vragen over de Top 2000, nummers en artiesten te verzamelen, voorzien van bronlink, toelichting, categorie, moeilijkheid en geldigheid.
- Inclusief een eerste set van 12 conceptvragen op basis van NPO Radio 2-bronnen. Deze worden pas opgeslagen wanneer de beheerder op **Importeer conceptvragen** klikt.
- Vragen kunnen worden toegevoegd, gefilterd, goedgekeurd of gearchiveerd en verwijderd. Goedkeuren publiceert ze nadrukkelijk niet.
- Firestore-regels beperken lezen en schrijven van `questionBank` tot ingeschakelde beheerders. Er is geen spelerroute, spelerquery of challengeplanning toegevoegd.
- Bronnenstrategie: NPO Radio 2 voor Top 2000-feiten; MusicBrainz en Wikidata als controleerbare aanvullende bronnen voor artiestenmetadata.

## v20.0.0 – Prognosevalidatie en muziektrends

- De prognose bevat een walk-forward terugtest voor de laatste tien historische jaargangen. Deze vergelijkt de laatst bekende notering met een vijfjaars- en een volledige historische regressie.
- De trendlaag gebruikt een chartscore van Apple Music NL (50%) en Deezer Global (50%). Google Trends Trending Now wordt alleen als context getoond en beïnvloedt de score niet.
- Voer `npm run validate:release` uit voor een projectcontrole; de uitkomsten en de beperkingen van de terugtest staan in `BUILD-NOTES-v20.0.0.md`.

## v19.3.0 – Externe muziektrends

De eerste trendlaag haalde Apple Music NL, Deezer Global en Google Trends op en sloeg de meting per editie op in Firestore. In v20.0.0 is de berekening aangescherpt: alleen de twee muziekcharts wegen mee in de chartscore.

---

## Basisfunctionaliteit – v19.2.0

v20.0.0 bouwt voort op v19.3.0 en behoudt genrebeheer, handmatige correcties, automatische genre-fallback, de prognosetool, de seizoensprijzen en bestaande portfolio's. De markt blijft het hele jaar open zolang het spel actief is. Zie `BUILD-NOTES-v20.0.0.md` voor de nieuwste wijzigingen en teststatus.

**Nieuw in v19.2.0:**
- De TypeScript-buildfout in `ForecastPanel.tsx` is opgelost door de grafiekpunten expliciet te typen.
- Beheer heeft een aparte hoofdschakelaar voor het spel en een afzonderlijke schakelaar voor de opstartfase.
- Tijdens de opstartfase betaalt iedereen 100% van de basisprijs, zonder seizoentoeslag.
- Na de opstartfase bepalen de kalenderperioden december–januari, februari en maart–november welk aankooppercentage geldt. De markt sluit in geen enkele periode.
- De beheerder kan de actieve prijsperiode overrulen en de drie aankooppercentages afzonderlijk instellen. Alle percentages staan standaard op 100% totdat concrete toeslagen worden gekozen.
- Aankoopprijs, toegepast percentage en oorspronkelijke betaalde prijs worden ook server-side door Firestore gecontroleerd. De 25-positieslimiet blijft behouden. December en januari zijn kosteloos: verkoop levert de volledige actuele waarde op. Buiten die periode geldt 90% van de oorspronkelijke aankoopprijs.

**Behouden uit v19.0.1 – genrebeheer en indexeringsherstel:**
- Filter de actieve editie op aandacht nodig, ontbrekende indexrecords, onbekende genres, technische fouten, geen MusicBrainz-match, lage matchscore, bron en handmatige correcties.
- Corrigeer per nummer maximaal vier genres uit een vaste, gegroepeerde keuzelijst. Eigen keuzes worden opgeslagen als handmatige correcties en niet overschreven door toekomstige automatische indexering.
- Zoek alternatieve MusicBrainz-opnames, bekijk artiest, titel, uitgavejaar en matchscore en vervang een foutieve opnamekoppeling. Een foute match kan ook expliciet worden afgekeurd.
- Probeer individuele fouten opnieuw of start een herstelronde voor foutmeldingen en nummers zonder match. Een lopende/hervatbare indexeringsopdracht wordt beschermd tegen overschrijven.
- Beheer alle ruwe MusicBrainz-tags: koppel ze aan een vast genre, negeer onbruikbare tags of herstel de standaardvertaling. Correcties worden toegepast op bestaande niet-handmatig aangepaste records en hergebruikt bij toekomstige indexering.
- De read-only JSON-export blijft beschikbaar en bevat nu ook eigen tagkoppelingen.

## Historische basis en v18.8.0

De huidige app bevat multiplayer, portfolio's, groepsranglijst, beheer, Excel-import, jaargangarchieven en wekelijkse quizprogressie. De oorspronkelijke 2025-lijst is de ingebouwde startdataset.

**Nieuw in v18.8.0 – permanente genre-index:**
- MusicBrainz-integratie zonder betaalde API of API-sleutel.
- Een centrale Firestore-index op genormaliseerde titel + artiest. Live-, album-, remaster-, radio-, remix- en vergelijkbare uitvoeringsaanduidingen worden bij herkenning genegeerd.
- Bij jaarlijkse uploads worden bestaande genregegevens hergebruikt; alleen ontbrekende unieke nummers worden opgezocht.
- MusicBrainz-opname zoeken en daarna tags/genres ophalen via de recording lookup. De serverless endpoint controleert de Firebase ID-token en het `admins/{uid}`-document; alleen actieve beheerders kunnen aanvragen doen.
- Genres en herkomst zijn zichtbaar in de marktlijst. In Beheer → Genre-index zijn ook de ruwe tags en de gevonden opname zichtbaar.
- Handmatige genrecorrecties worden blijvend opgeslagen en krijgen voorrang op automatische classificaties.
- Genre-badges gebruiken dezelfde index. Een nummer telt per badge maximaal één keer.
- De indexering is hervatbaar en respecteert de MusicBrainz-rate-limit.

De bestaande genre-indeling blijft een terugvaloptie wanneer MusicBrainz geen bruikbare tags geeft. Als geen betrouwbare categorie beschikbaar is, toont de app `onbekend` in plaats van een genre te verzinnen.

## 1. Upload naar GitHub

1. Download en pak `top2000-invest-app.zip` uit.
2. Open de repository `hiphopdinosaur1-bit/top2000_invest`.
3. Upload **de inhoud** van de map, dus `package.json`, `index.html`, `src/`, enzovoort. Upload niet alleen de ZIP zelf en voorkom een extra geneste map.
4. Commit de bestanden naar de `main`-branch.
5. Vercel zal de nieuwe commit automatisch deployen.

Vercel buildinstellingen:
- Framework preset: **Vite** (of Other als Vite niet automatisch wordt herkend)
- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

## 2. Firebase webconfig ophalen

Firebase Console → project `top2000-beleggingsspel` → tandwiel → Project settings → General → Your apps → de geregistreerde webapp → SDK setup/configuration → Config.

Gebruik de waarden uit het `firebaseConfig`-object. De `apiKey` van de Firebase Web SDK is bedoeld om de clientapp te identificeren; zet nooit een service-account private key in deze frontend.

## 3. Vercel environment variables

Vercel → project `top2000_invest` → Settings → Environment Variables. Voeg onderstaande variabelen toe voor Production, Preview en Development:

| Naam | Waarde |
|---|---|
| `VITE_FIREBASE_API_KEY` | `apiKey` uit Firebase config |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
| `VITE_FIREBASE_APP_ID` | `appId` |

Na toevoegen: Vercel → Deployments → Redeploy (of maak een nieuwe commit).

Voor lokaal testen: kopieer `.env.example` naar `.env.local` en vul dezelfde waarden in. `.env.local` staat in `.gitignore` en mag niet naar GitHub.

## 4. Firebase Authentication

Firebase Console → Authentication → Settings → Authorized domains. Voeg het Vercel-domein toe, bijvoorbeeld `top2000-invest.vercel.app` (gebruik de exacte domeinnaam van je Vercel-project). Voeg eventueel later je eigen domein toe.

Authentication → Sign-in method: **Email/Password** en de suboptie **Email link (passwordless sign-in)** moeten ingeschakeld zijn.

## 5. Firestore rules publiceren

Firebase Console → Firestore Database → Rules. Vervang de regels door de inhoud van `firestore.rules` en klik op Publish.

Beheerrechten worden gecontroleerd via `admins/{uid}` met veld `enabled` (boolean) = `true`. De app kan dit document niet zelf aanmaken. Zie **Eerste beheerder instellen** verderop. De actuele regels bevatten ook toegang voor de permanente genre-index.

## 6. Firebase magic-link gedrag

Een speler voert e-mailadres in en krijgt een eenmalige link. Bij afronden op hetzelfde apparaat/browser wordt het e-mailadres lokaal herkend. Bij openen op een ander apparaat vraagt de app het e-mailadres opnieuw. Firebase Authentication koppelt beide apparaten aan dezelfde UID. De browser bewaart de sessie lokaal zodat de speler niet bij ieder bezoek opnieuw hoeft in te loggen.

## Database-structuur (basis)

- `players/{uid}` — zichtbare spelersnaam en accountmetadata.
- `editions/{year}/tracks/{trackId}` — jaarlijkse tracklijst.
- `portfolios/{uid}` — portfolio- en saldo-overzicht; de speler mag uitsluitend een gecontroleerde aankoop doen. De regels controleren saldoverlaging, rang, prijs en exact één nieuwe positie.
- `transactions/{transactionId}` — transactielog; alleen server/admin mag schrijven.
- `settings/{settingId}` — spelinstellingen en marktstatus.
- `genreIndexBuckets/{bucketId}` — permanente genremetadata, verdeeld over 32 documenten.
- `genreIndexJobs/current` — hervatbare wachtrij en voortgang van de eenmalige indexering (alleen leesbaar/schrijfbaar door beheerders).

De tracklijst 2025 staat in `src/data/top2000-2025.json` als bronbestand voor milestone 2. De bestaande Excel en HTML-lijst zijn vergeleken; de 2.000 regels komen overeen.

## Multiplayer-uitbreiding (v5)

Deze versie voegt toe:
- Deelnemers-tab met live spelerslijst.
- Klikbare spelersprofielen met saldo, aantal posities en volledige gekochte nummers.
- Publieke `publicProfiles/{uid}`-documenten met alleen spelersnaam en profielfoto; e-mail blijft in `players/{uid}` privé.
- Portfolio's zijn leesbaar voor ingelogde deelnemers zodat de groepsvergelijking werkt.
- Bestaande accounts worden bij het inloggen automatisch aangevuld met een publiek profiel.
- Portfolio-analyse met de grootste posities op basis van aankoopwaarde.

**Firestore Rules opnieuw publiceren is verplicht.** Gebruik de meegeleverde `firestore.rules`. De regels geven ingelogde spelers leesrechten op `publicProfiles` en `portfolios`; spelers kunnen alleen hun eigen portfolio aanpassen volgens de bestaande aankoopvalidatie.

De getoonde bedragen zijn op dit moment aankoopwaarde. De historische vermogensgrafiek en een echte rendementsranglijst worden pas betrouwbaar nadat de jaarlijkse Excel-import en herwaardering zijn gebouwd. Er wordt dus nog geen rendement gesimuleerd.

## v6 — verkoop en beheerdersdashboard

- Een speler kan eigen posities verkopen vanuit het portfolio. De laatst bekende waarde wordt teruggestort als vrij saldo.
- Totdat jaarlijkse herwaardering is uitgevoerd, is die laatst bekende waarde gelijk aan de opgeslagen aankoopwaarde. Na fase 5 gebruikt verkoop de actuele herwaardeerde positie.
- De marktstatus (open/gesloten) en actieve editie worden centraal opgeslagen in `settings/game`.
- Beheerders kunnen deelnemers blokkeren/deblokkeren. Blokkeren verhindert nieuwe portfolio-transacties; bestaande data blijft staan.
- Beheerrechten komen uit het bestaan van een document in `admins/{uid}`. Dit document kan alleen via Firebase Console worden aangemaakt/verwijderd.

### Eerste beheerder instellen

1. Open Firebase Console → Authentication → Users.
2. Zoek je eigen account en kopieer de UID.
3. Open Firestore Database → Data → Start collection `admins`.
4. Gebruik je UID als document-ID (niet als veldwaarde).
5. Voeg een veld `enabled` toe met type boolean en waarde `true`.
6. Publiceer de nieuwe `firestore.rules` uit deze versie.
7. Log uit en opnieuw in. De tab **Beheer** verschijnt dan.

Verwijder het document `admins/{uid}` om beheerrechten weer in te trekken. Maak dit document nooit via de webapp aan.


## Versie 7 – verkoopcorrectie en fase 4 (Excel-import)

- Verkoopbevestiging is nu een dialoogvenster binnen de app; geen browserconfirm. Verkoopfouten en bevestigingen zijn ook zichtbaar in het portfolio.
- Verkoop verwijdert de positie expliciet uit de holdings-map en verhoogt het cashsaldo in dezelfde Firestore-transactie. De transactie wordt in `transactions` geregistreerd.
- Fase 4 ondersteunt `.xls` en `.xlsx` via SheetJS. De import zoekt de kolommen `Notering`, `Titel`, `Artiest` en optioneel `Jaartal`, verwacht precies 2.000 unieke noteringen, en matcht op genormaliseerde titel + artiest met de huidige Top 2000-2025 dataset.
- Exacte matches worden automatisch gekoppeld; afwijkende of nieuwe nummers komen in een correctielijst. De beheerder kan per regel een vorige notering kiezen of `Nieuw / geen match`.
- Opslaan schrijft een concepteditie naar `editions/{editionId}` met 2.000 trackdocumenten onder `tracks/`. Dit verandert de actieve markt en bestaande portefeuilles nog niet. Jaarlijkse herwaardering en activeren van de nieuwe editie zijn fase 5.
- Nieuwe dependency: `xlsx`. Na het vervangen van bestanden moet Vercel de dependency installeren via `package.json`.

## v8 — officiële Top 2000-uitstraling, verkoopregels en beheerstatus

- Het officiële NPO Radio 2 Top 2000-logo is opgenomen als `public/top2000-logo.png`.
- De roze accentkleur is vervangen door een Top 2000-rood, met behoud van de donkere investeringsdashboardstijl.
- De tab Beheer is zichtbaar voor ingelogde gebruikers. Zonder admin-rechten toont deze tab een veilige instelpagina met de eigen UID; er kan vanuit de browser geen admin-recht worden toegekend.
- Verkoopregels controleren expliciet dat de verkochte positie uit de holdings verdwijnt, dat het saldo met de verkoopprijs stijgt en dat een bijbehorende verkooptransactie in dezelfde Firestore-transactie wordt geregistreerd.
- Fase 4-import voorkomt dat hetzelfde oude nummer aan meerdere nieuwe noteringen wordt gekoppeld.

### Beheerder activeren
Maak in Firestore `admins/{UID}` aan met veld `enabled` (boolean) = `true`. De app controleert momenteel het bestaan van het document; het veld is bedoeld als leesbare statusmarkering. Log daarna opnieuw in of ververs de app.

**Let op:** publiceer de meegeleverde `firestore.rules` opnieuw. Als oude regels actief blijven, kunnen verkooptransacties nog steeds worden geweigerd.


## Testen van de jaarovergang (v8.3)
1. Deploy deze versie en publiceer ook de bijgewerkte `firestore.rules` in Firebase.
2. Gebruik verse testaccounts (of lege testportefeuilles). Eerdere v8.2-aankopen waren gebaseerd op de 2025-ranglijst en mogen niet als 2024-posities worden geïnterpreteerd.
3. De markt start op de Top 2000 van 2024.
4. Open Beheer en upload de Top 2000 van 2025. Controleer alle onzekere matches en sla de editie op als concept.
5. Klik daarna pas op **Jaarovergang uitvoeren**. De app archiveert de oude portefeuilles, herwaardeert gematchte nummers op basis van hun nieuwe rang, laat uitvallers uit de actieve portefeuille verdwijnen (waarde nul), activeert de nieuwe lijst en houdt de markt gesloten.
6. Controleer de portefeuilles en open daarna de markt handmatig.

De jaarovergang is een admin-actie en niet automatisch bij upload. De archieven staan in `portfolioHistory/{uid}/editions/{editionId}`.

## v9 — login met wachtwoord
De app ondersteunt nu registratie en inloggen met e-mailadres + eigen wachtwoord. Bestaande e-maillinkgebruikers kunnen na inloggen via de knop **Wachtwoord instellen** een wachtwoord toevoegen aan hun bestaande Firebase-account. Dit behoudt hun Firebase UID en daarmee hun bestaande spelersprofiel, portfolio en transacties. Zie `AUTH-MIGRATION.md` voor de Firebase Console-instelling en de migratiestappen.

De e-maillinkmethode blijft beschikbaar als tijdelijke terugvaloptie. Schakel deze niet uit zolang bestaande spelers hun wachtwoord nog niet hebben ingesteld.


## v18.8.0 – eerste genre-indexering uitvoeren

1. Upload de volledige inhoud van deze ZIP naar de bestaande GitHub-repository en commit naar `main`. Vercel deployt de nieuwe versie.
2. Open Firebase Console → Firestore Database → Rules. Vervang de actieve regels door het meegeleverde `firestore.rules`-bestand en klik op **Publish**. Dit is noodzakelijk voor de nieuwe `genreIndexBuckets`- en `genreIndexJobs`-collecties.
3. Meld je aan met het beheerdersaccount en open **Beheer → Genre-index**.
4. Kies de actieve Top 2000-lijst en klik **Indexeer nieuwe nummers**.
5. Laat het beheerscherm open. MusicBrainz staat gemiddeld maximaal één aanvraag per seconde toe. Een gevonden opname vereist een zoekaanvraag plus een aparte metadata-lookup; de eerste indexering kan daardoor geruime tijd duren. Je kunt pauzeren en later hervatten.
6. Controleer in hetzelfde scherm de genres, bron-tags en MusicBrainz-match. Een regel met `Geen MusicBrainz-match` laat zien dat de getoonde fallback niet door MusicBrainz is bevestigd. Gebruik **Aanpassen** voor correcties; die worden opgeslagen en bij volgende jaarlijkse uploads behouden.

Voor een volgende jaarlijkse Top 2000-upload kies je de nieuwe editie in het Genre-index-scherm. Bekende nummers worden hergebruikt; alleen nog niet geïndexeerde unieke combinaties van titel en artiest worden opnieuw opgezocht.

**Extra configuratie is niet nodig:** de MusicBrainz- en TheAudioDB-functies worden server-side via Vercel API-routes uitgevoerd. De TheAudioDB-integratie gebruikt de publieke testkey `123`; er is geen nieuwe Vercel environment variable nodig.


## v21.0.1 – aanvullende functies

- Wildcardvoorspelling voor een nieuwe plaat in de volgende editie; 1 per speler en doeljaar, zonder puntenkosten.
- Beheer kan wildcardinzendingen sluiten; Firestore-regels blokkeren wijzigingen daarna ook server-side.
- Handmatige genrecorrectie vervangt `onbekend` automatisch en wordt bij volgende jaargangen hergebruikt.
- De live genre-index in Firestore wordt niet gereset of opnieuw geïndexeerd. Maak na afloop van de huidige indexering een nieuwe export via Beheer → Database-export.

Zie `BUILD-NOTES-v21.0.1.md` voor alle wijzigingen, publicatiestappen en teststatus.

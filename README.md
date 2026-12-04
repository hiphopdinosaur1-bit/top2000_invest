# Top 2000 Beleggingsspel

Een React + TypeScript + Vite-app voor het jaarlijkse Top 2000 beleggingsspel. De app wordt gehost op Vercel, de broncode staat op GitHub en Firebase verzorgt e-mail-link-authenticatie en Firestore.

## Wat zit in deze versie?

- Nieuwe React/Vite-projectbasis, geschikt voor Vercel.
- Firebase initialisatie via Vite environment variables.
- Wachtwoordloze e-mail-link login.
- Lokale Firebase-sessie blijft op het apparaat actief; inloggen op een ander apparaat met hetzelfde e-mailadres haalt hetzelfde account op.
- Spelersprofiel gekoppeld aan Firebase UID.
- Firestore beveiligingsregels als startpunt; spelers kunnen hun eigen profiel lezen en beheren, maar kunnen niet zelf saldo's of portfolio's aanpassen.
- De volledige Top 2000 2025-lijst als gecontroleerde JSON-dataset (2.000 tracks), met prijs `2001 - rank`.
- Markt met alle 2.000 nummers, zoeken en kopen.
- Portfolio en saldo per speler, met aankopen via Firestore-transacties.
- Navigatie met aparte tabs voor Overzicht en Nummer kopen.
- Overzicht van eigen saldo en posities.

Nog niet inbegrepen: echte groepsranglijst, admin-upload en jaarlijkse herwaardering.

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

De regels gebruiken een Firebase custom claim `admin` voor beheerders. Er is bewust nog geen beheerder automatisch aangewezen vanuit de browser. Dat doen we veilig in een latere beheerderstap met een vertrouwde serveromgeving. Tot die tijd kunnen gebruikers geen admin-acties uitvoeren.

## 6. Firebase magic-link gedrag

Een speler voert e-mailadres in en krijgt een eenmalige link. Bij afronden op hetzelfde apparaat/browser wordt het e-mailadres lokaal herkend. Bij openen op een ander apparaat vraagt de app het e-mailadres opnieuw. Firebase Authentication koppelt beide apparaten aan dezelfde UID. De browser bewaart de sessie lokaal zodat de speler niet bij ieder bezoek opnieuw hoeft in te loggen.

## Database-structuur (basis)

- `players/{uid}` — zichtbare spelersnaam en accountmetadata.
- `editions/{year}/tracks/{trackId}` — jaarlijkse tracklijst.
- `portfolios/{uid}` — portfolio- en saldo-overzicht; de speler mag uitsluitend een gecontroleerde aankoop doen. De regels controleren saldoverlaging, rang, prijs en exact één nieuwe positie.
- `transactions/{transactionId}` — transactielog; alleen server/admin mag schrijven.
- `settings/{settingId}` — spelinstellingen en marktstatus.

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

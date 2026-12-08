# Top 2000 Beleggingsspel v20.0.0 – Prognosevalidatie en betere muziektrends

Deze release bouwt voort op v19.3.0. De bestaande spelregels, genre-index, handmatige genrecorrecties, automatische genre-fallback, historische database en account-/portfoliofunctionaliteit blijven behouden.

## 1. Historische prognose krijgt een echte terugtest

De prognosepagina bevat nu een walk-forward backtest. Per doeljaar wordt de voorspelling opnieuw opgebouwd met uitsluitend gegevens uit eerdere jaren. De test vergelijkt drie simpele methodes:

- **Laatste bekende positie:** de meest recente notering vasthouden als benchmark.
- **Lineaire trend, vijf jaar:** regressie op de vijf voorafgaande kalenderjaren.
- **Lineaire trend, volledig:** regressie op alle eerdere noteringen.

De test gebruikt de tien meest recente jaren in de ingebouwde historische bron (2016–2025). De huidige bron bevat 4.925 nummers en 27 jaargangen (1999–2025).

### Resultaat op de meegeleverde dataset

| Methode | Testgevallen | Gemiddelde absolute fout | Mediane fout | Binnen 250 plaatsen |
|---|---:|---:|---:|---:|
| Laatste bekende positie | 18.323 | 114 | 72 | 88% |
| Lineaire trend, vijf jaar | 18.175 | 141 | 89 | 83% |
| Lineaire trend, volledig | 18.323 | 180 | 130 | 74% |

Een lagere fout is beter. Dit laat zien dat een eenvoudige lineaire extrapolatie niet automatisch de beste rangschatting geeft. De laatste bekende positie is daarom toegevoegd als nuchtere benchmark; de bestaande twee regressies blijven zichtbaar als trendinformatie.

**Beperking:** de backtest beoordeelt alleen nummers die daadwerkelijk in het betreffende doeljaar voorkwamen. Hij schat nog niet de kans dat een nummer uit de Top 2000 verdwijnt of juist nieuw binnenkomt. De resultaten zijn dus geen volledige simulatie van de jaarlijkse lijst.

## 2. Chartscore v2: Google Trends wordt context, geen muziekpopulariteit

De eerste v19.3.0-formule telde Google Trends mee als 20% van de muziekscore. Dat is methodologisch te sterk: Google Trends Trending Now bestaat uit actuele zoekpieken rond onder meer nieuws en onderwerpen, niet uit een doorlopende populariteitsmeting per liedje.

De nieuwe berekening:

- Apple Music Top Songs Nederland: 50%.
- Deezer Global Top Tracks: 50%.
- Google Trends NL, BE, DE, UK en US: uitsluitend een contextsignaal; het telt niet mee in de chartscore.
- Google Trends-matches vereisen nu volledige titel- én artiestfrasen, zodat korte woorden en artiestinitialen minder foutpositieve matches veroorzaken.
- Een score wordt alleen getoond wanneer het nummer in ten minste één beschikbare muziekchart wordt gevonden.
- De samengestelde score blijft een chart-aanwezigheidsindex van 0–100, geen voorspelde Top 2000-positie.

De API retourneert nu modelversie `cross-source-chart-presence-v2`. Oude opgeslagen v19.3.0-metingen blijven leesbaar, maar de interface markeert ze als oude formule. De eerste nieuwe meting start een nieuwe vergelijkingsreeks; een score uit v1 wordt niet foutief met een score uit v2 vergeleken.

## 3. Extra releasecontrole

Het project bevat nu `npm run validate:release`. Dit controleert onder meer:

- de projectversie en structuur van de historische database;
- of elke historische trackrij voor alle jaargangen een rangwaarde heeft;
- of de walk-forward backtest voldoende geldige testgevallen oplevert;
- of de trendservice de nieuwe scoreweging gebruikt;
- of Google Trends niet per ongeluk in de chartscore wordt gewogen;
- of de Firestore-regel voor de gedeelde trendmomentopname aanwezig blijft.

## 4. Kosten en externe diensten

Er zijn geen betaalde API's, betaalde API-sleutels, abonnementen, betaalde aggregators of nieuwe verplichte Vercel-variabelen toegevoegd.

De bestaande genre-fallback gebruikt nog steeds de openbare TheAudioDB-testkey `123`; de officiële documentatie vermeldt een gratis limiet van 30 verzoeken per minuut. Dit is geen betaalde sleutel en de code gebruikt geen premium-key. De gratis dienst kan wel tijdelijk limiteren of veranderen. MusicBrainz blijft de primaire bron en gebruikt de openbare API met maximaal circa één verzoek per seconde.

## 5. Firestore en migratie

- Geen nieuwe Firestore-collecties.
- Geen wijziging aan bestaande Firestore-regels.
- Geen migratie van portfolio's, accounts, transacties of genregegevens.
- Bestaande trenddocumenten worden niet verwijderd of overschreven totdat een beheerder zelf een nieuwe meting uitvoert.
- Bij de eerste nieuwe trendmeting worden oude en nieuwe scoreformules bewust niet met elkaar vergeleken.

## 6. Uitrollen en testen

1. Pak de ZIP uit en upload de inhoud naar de bestaande GitHub-repository die met Vercel is gekoppeld.
2. Commit de bestanden en controleer de Vercel-productiebuild.
3. Voer lokaal `npm run validate:release` uit wanneer de projectdependencies zijn geïnstalleerd.
4. Open de prognosepagina en controleer de historische modeltest.
5. Log in als beheerder en voer één keer **Trends bijwerken** uit om een eerste v2-meting op te slaan.
6. Controleer bij de trendbronkaarten welke feeds bereikbaar zijn; een ontbrekende feed blokkeert de historische prognose niet.
7. Controleer bestaande genregegevens en handmatige correcties; deze release start geen nieuwe genre-indexering.

## 7. Validatie in deze oplevering

Uitgevoerd:

- ZIP-inhoud is uitgepakt en de code van v19.3.0 is daadwerkelijk als basis geïnspecteerd.
- De ingebouwde historische dataset is geparseerd en gecontroleerd: 4.925 rijen, 27 jaargangen, 1999–2025.
- De walk-forward backtest is op de daadwerkelijke historische bron uitgevoerd; resultaten staan hierboven.
- `npm run validate:release`-script is uitgevoerd en geslaagd.
- Firestore-regels zijn niet aangepast.

Niet uitgevoerd:

- Volledige `npm run build` met Vite en de projectdependencies: de dependencies staan niet in de aangeleverde ZIP en konden in deze runtime niet via npm worden opgehaald.
- Live aanroepen van Apple Music, Deezer, Google Trends, MusicBrainz of TheAudioDB: uitgaande DNS/netwerktoegang was niet beschikbaar in de runtime.
- Live controle van Firebase-authenticatie, Firestore-toegang of de Vercel-deployment.

De release is dus inhoudelijk en met de eigen releasevalidatie gecontroleerd, maar de definitieve productiebuild en externe feeds moeten na upload door Vercel en in de live omgeving worden bevestigd.

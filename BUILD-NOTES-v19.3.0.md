# v19.3.0 – Externe muziektrends in de prognose

## Wat is toegevoegd
- Nieuwe serverfunctie `api/music-trends.ts`, uitsluitend toegankelijk voor beheerders.
- Bronnen: Apple Music Top Songs Nederland (officiële Marketing Tools RSS-feed), Deezer Global Top Tracks (chart-endpoint) en Google Trends RSS voor Nederland, België, Duitsland, Verenigd Koninkrijk en Verenigde Staten (actuele trending-search feeds).
- De server haalt de drie bronnen parallel op en matcht op genormaliseerde titel én artiest. Google Trends wordt bewust strenger gematcht: een artiestnaam alleen is geen betrouwbare trackmatch.
- Per Top 2000-nummer worden Apple-positie, Deezer-positie, Google Trends-match en een samengestelde muziekscore (0–100) opgeslagen. De vaste bronweging is 40% Apple Music, 40% Deezer en 20% Google Trends; niet-beschikbare bronnen worden uit de weging gehaald.
- Een nieuwe meting wordt naast de vorige meting gelegd; de scoreverandering toont of het actuele signaal toeneemt of afneemt.
- De meting wordt in Firestore opgeslagen per editie, zodat alle ingelogde spelers dezelfde dataset zien. Er worden geen externe trendverzoeken uitgevoerd bij iedere bezoeker.
- De prognose toont de externe trendlaag bij een geselecteerd nummer en in de portfolio-overzichtstabel.

## Belangrijke modelkeuze
De externe muziekscore wordt nog niet automatisch omgerekend naar een voorspelde Top 2000-notering. Een positie in een streamingchart is niet één-op-één vergelijkbaar met een Top 2000-stemuitslag. De historische prognose blijft daarom intact; de externe score is een afzonderlijk momentum-signaal. Na meerdere wekelijkse metingen kan de relatie met de uiteindelijke Top 2000-posities worden getest en gekalibreerd.

## Grenzen van de bronnen
- Apple Music en Deezer leveren hier actuele charts, geen volledige streamaantallen. Een nummer dat niet in de gebruikte Top 100 staat, krijgt voor die bron geen chartmatch; dat betekent niet dat het nummer niet beluisterd wordt.
- Google Trends RSS bevat per land actuele trending zoekopdrachten, geen doorlopende zoekinteresse per nummer. De officiële Trends API is nog geen algemeen beschikbare publieke API.
- Spotify, TikTok, Shazam, YouTube en radio-airplay zijn niet automatisch aangesloten in deze gratis versie. Een brede commerciële aggregator zoals Chartmetric kan veel van die signalen bundelen, maar de API start volgens de actuele prijspagina bij circa $350 per maand.
- De score is een transparante samengestelde index, geen gevalideerde voorspeller en geen stemmenteller.

## Configuratie en uitrol
- Geen nieuwe API-sleutels of Vercel environment variables nodig.
- Beheerders openen de prognosepagina en kiezen **Trends bijwerken**. Voer dit bijvoorbeeld wekelijks uit om momentum te kunnen vergelijken.
- Publiceer ook de bijgewerkte `firestore.rules`: ingelogde spelers mogen de trendmomentopname lezen; alleen beheerders mogen deze aanmaken, wijzigen of verwijderen.
- De momentopname wordt opgeslagen in `musicTrendSnapshots/{editionId}`.

## Validatie
De broncode is statisch gecontroleerd op structuur en de nieuwe route, componentprops en Firestore-regel zijn toegevoegd. De externe endpoints konden in deze uitvoeromgeving niet live worden aangeroepen en een volledige `npm run build` moet nog worden uitgevoerd in een omgeving met de projectdependencies. Zie de oplevernotitie voor de exacte teststatus.

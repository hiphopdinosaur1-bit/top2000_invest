# Top 2000 Beleggingsspel v20.2.0 – Uitgebreide privévragenbank

## Doel

De vragenbank krijgt een grotere, bronvermelde voorraad quizvragen. Deze release is uitsluitend een uitbreiding van het beheer-onderdeel: er is geen spelerspublicatie of wekelijkse challenge.

## Omvang

- 154 conceptvragen in de importset: de 12 eerdere startvragen plus 142 nieuwe vragen.
- 66 nieuwe vragen in de categorie Artiesten, 48 in Top 2000 en 28 in Nummers.
- Moeilijkheden: 22 makkelijk, 63 gemiddeld en 57 moeilijk.
- Alle vragen hebben vier unieke antwoordopties, één correct antwoord, een toelichting, categorie, moeilijkheid, geldigheidsbereik en een HTTPS-bronlink.
- Geen gekopieerde quizvragen: alle formuleringen zijn nieuw opgesteld op basis van gecontroleerde feiten en historische lijstgegevens.
- De automatische releasecontrole vergelijkt 125 historische vraagantwoorden rij-voor-rij met de meegeleverde dataset. Positie, eerste optreden, artiest/nummerkoppeling, artiesttopnotering en aanwezigheid in alle 27 edities worden rechtstreeks gecontroleerd.
- Dubbele songtitels zijn expliciet verduidelijkt met artiest of opnamejaar; bijvoorbeeld de versie van “The Sound Of Silence” uit 1966 wordt onderscheiden van de latere versie van Disturbed.

## Bronnen en nauwkeurigheid

1. **NPO Radio 2 – Veelgestelde vragen**: eerste editie, uitzendvorm, uurtune, Metropole Orkest/Dick Bakker, 2016-update, Spotify-lijst en actuele editiegegevens voor 2026.
2. **NPO Radio 2 – Hofleveranciers 2025**: officiële aantallen noteringen voor Queen, ABBA, Coldplay, The Beatles, Bruce Springsteen, David Bowie, Fleetwood Mac, The Rolling Stones, BLØF en Michael Jackson.
3. **Historische Top 2000-projectdatabase 1999–2025**: posities per editie, artiest-/nummerkoppelingen, eerste vindbare lijstjaar in het bestand en aanwezigheid in alle 27 beschikbare jaargangen. De uitleg noemt expliciet wanneer een vraag over het eerste jaar in de beschikbare Top 2000-historie gaat; dat wordt niet als releasejaar gepresenteerd.
4. **NPO Top 2000-statistieken** wordt als openbare controle-/verwijspagina opgenomen bij de historische lijstvragen. De historische rangvragen zijn inhoudelijk afgeleid van het projectbestand `251225-top-2000-database-2025.xlsx / Totaaloverzicht` dat in de app is verwerkt.

De NPO-bronnen zijn op 8 december 2026 gecontroleerd. De 2026-feiten zijn duidelijk gelabeld als editiegebonden en moeten na afloop van deze editie niet als permanent worden beschouwd.

**Databereik-waarschuwing:** het meegeleverde historische projectbestand bevat 4.925 unieke rijen. Een NPO-artikel over de editie 2025 noemt 4.927 nummers die ooit in de lijst hebben gestaan. De projectbron wijkt daarmee twee records af van dat NPO-totaal. Daarom zijn er bewust geen vragen opgenomen over het totale aantal unieke nummers; de lijstvragen beperken zich tot specifieke records die daadwerkelijk in het projectbestand staan. De 531 nummers die alle 27 edities voorkomen zijn wel gelijk aan het NPO-getal en de projectdata.

## Import en beheergrens

- De knop in **Beheer → Vragenbank** importeert de 154 seeds in één Firestore-batch.
- Bestaande vraagteksten worden overgeslagen; ook dubbele items binnen de import worden tegengehouden.
- Alle nieuw geïmporteerde vragen worden opgeslagen met status `draft`.
- De collectie `questionBank` blijft volgens `firestore.rules` uitsluitend leesbaar en wijzigbaar voor ingeschakelde beheerders.
- De statussen Concept/Goedgekeurd/Gearchiveerd veranderen niets aan spelerstoegang.
- Er is geen spelersquery, publicatiekanaal, challengeplanning, weekrotatie, score of spelersinterface toegevoegd.

## Validatie

`npm run validate:release` controleert nu ook de vragenbank:
- exact 142 nieuwe seed-vragen;
- unieke vraagteksten;
- vier unieke antwoordopties per vraag;
- correct antwoord aanwezig tussen de opties;
- toelichting en bronvermelding aanwezig;
- alle nieuwe records beginnen als concept;
- 125 historische antwoorden komen overeen met de exacte artiest-/titel-/jaarrij in de projectdataset;
- Firestore-regel blijft admin-only.

De volledige Vite-productiebuild moet nog met de volledige dependencies worden uitgevoerd via Vercel of lokaal met `npm install` en `npm run build`.

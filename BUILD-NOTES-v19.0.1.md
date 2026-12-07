# Top 2000 Beleggingsspel v19.0.1 – Genrebeheer en herstel

Deze release is de patchrelease op v19.0.0 en voegt beheerfuncties toe om de bestaande genre-index te controleren en te corrigeren. De bestaande MusicBrainz-indexering en spelerfunctionaliteit blijven behouden.

## Wat is nieuw

### 1. Overzicht en filters

Open **Beheer → Genre-index**. Het standaardfilter **Aandacht nodig** toont nummers die ontbreken, een technische fout hebben, geen MusicBrainz-match hebben, geen bruikbaar genre hebben of een matchscore lager dan 100 hebben. Andere filters zijn beschikbaar voor alle nummers, ontbrekende records, onbekende genres, fouten, geen match, lage score, MusicBrainz, bestaande indeling en handmatige correcties. Zoek op titel, artiest, rang, bron-tag of MusicBrainz-match.

### 2. Genres per nummer corrigeren

Kies **Corrigeer genres** bij een nummer. Selecteer maximaal vier genres uit de vaste, gegroepeerde lijst. Vrije tekst is niet mogelijk. Gebruik **Onbekend / geen passende categorie** wanneer geen van de categorieën past. Een opgeslagen correctie wordt bewaard in `manualGenres` en krijgt voorrang op automatische indexering en latere tagcorrecties. Met **Herstel genres** verwijder je de handmatige override en activeer je weer de automatische/bestaande indeling.

### 3. MusicBrainz-match controleren

Kies **Zoek match** of **Wijzig match**. Je kunt de zoektitel en artiest aanpassen. De resultaten tonen mogelijke opnames, uitvoerende, eerste releasedatum en matchscore. Controleer of de opname daadwerkelijk de juiste uitvoering is voordat je **Gebruik deze opname** kiest. Alleen de MusicBrainz-koppeling wordt vervangen; een bestaande handmatige genre-indeling blijft behouden.

Met **Match afkeuren** verwijder je een verkeerde opnamekoppeling. Het nummer wordt daarna niet automatisch opnieuw aan dezelfde foutieve match gekoppeld. Zoek zelf een betere match of corrigeer de genres handmatig.

### 4. Opnieuw indexeren

Gebruik **Opnieuw zoeken** bij een individueel nummer of **Probeer fouten / geen match opnieuw** voor de zichtbare editie. Een nieuwe herstelronde neemt technische fouten en no-match-records mee, maar slaat handmatige correcties en expliciet afgekeurde matches over. Als er nog een bestaande indexeringsopdracht klaarstaat of gepauzeerd is, moet die eerst worden hervat of afgerond. Zo wordt de wachtrij niet per ongeluk vervangen.

### 5. Ruwe MusicBrainz-tags centraal corrigeren

Onder de nummerlijst staat **Alle ruwe MusicBrainz-tags**. Je kunt zoeken en door de pagina's bladeren. Per tag kun je:

- de tag koppelen aan één genre uit de vaste lijst;
- de tag expliciet negeren als het geen bruikbare genre-aanduiding is;
- een eigen koppeling terugzetten naar de standaardvertaling.

Een tagcorrectie wordt direct toegepast op bestaande nummers met die tag, behalve waar een handmatige genre-indeling voorrang heeft. De koppeling wordt ook bij toekomstige MusicBrainz-indexeringen gebruikt. De keuzelijst toont de volledige bestaande gecontroleerde genrelijst.

### 6. Database-export

**Beheer → Database-export** blijft beschikbaar. De export leest Firestore alleen uit en bevat de genre-indexbuckets, de indexeringswachtrij, de voortgang en fouten en sinds exportversie 2 ook de eigen MusicBrainz-tagkoppelingen (`tagMappings`).

## Belangrijke werking en beperkingen

- De bestaande Firestore-regels geven beheerders al schrijfbevoegdheid op `settings/{settingId}` en `genreIndexBuckets/{bucketId}`. Voor deze release zijn daarom geen extra Firestore-regels of nieuwe Vercel-variabelen nodig. De bestaande Firebase-configuratie en `VITE_FIREBASE_PROJECT_ID` blijven vereist.
- Een matchscore van 100 bewijst niet dat de uitvoering inhoudelijk juist is. De matchcontrole blijft daarom beschikbaar voor alle nummers. Gebruik de filters om lage scores en onbekende indelingen eerst af te handelen.
- MusicBrainz kan tijdelijk rate-limiten of niet beschikbaar zijn. Die nummers blijven als fout zichtbaar en kunnen later opnieuw worden geprobeerd.
- De export bevat alleen de genre-indexgegevens; geen deelnemers, portefeuilles, transacties of overige spelgegevens.

## Deployen

1. Pak de ZIP uit.
2. Upload de **inhoud** van de projectmap naar de bestaande GitHub-repository (geen extra geneste map).
3. Commit naar de branch die aan Vercel gekoppeld is.
4. Controleer de Vercel-build en open daarna **Beheer → Genre-index** als beheerder.

De projectversie is bijgewerkt naar `19.0.1`. In deze ontwikkelomgeving kon geen volledige `npm run build` worden uitgevoerd doordat de npm-package registry niet bereikbaar was. De TypeScript/TSX-bronbestanden zijn wel op syntaxniveau gecontroleerd. De volledige typecheck en Vite-build moesten destijds door Vercel of lokaal na installatie van dependencies worden bevestigd. De gebruiker heeft daarna bevestigd dat de v19.0.1-deployment zonder buildproblemen werkte.


## Patch v19.0.1 – Firestore-nullability buildfix

De TypeScript-build op Vercel meldde dat `db` mogelijk `null` was binnen de `updatesByBucket.forEach`-callback in `saveGenreTagMapping`. De functie controleerde `db` al aan het begin, maar TypeScript bewaart die narrowing niet betrouwbaar binnen de callback.

Oplossing: na de guard wordt de geldige Firestore-instance vastgelegd in `const firestore = db`. De batch, documentreferenties en callback gebruiken deze niet-null lokale referentie. Dit verandert het runtime-gedrag of de database-indeling niet.

Validatie: de foutlocatie uit de Vercel-log is aangepast. Een volledige `npm run build` kon in deze omgeving niet worden uitgevoerd omdat het ophalen van npm-dependencies vastliep; Vercel moet de volledige build nog bevestigen.

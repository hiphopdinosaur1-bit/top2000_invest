# Top2000 Beleggingsspel v18.8.0 – permanente genre-index

## Wat is toegevoegd
- Gratis MusicBrainz-recording search via een Vercel serverless endpoint (`/api/musicbrainz`). De endpoint controleert per aanvraag de Firebase ID-token en het beheerdersdocument in Firestore; alleen een account met `enabled: true` kan de API gebruiken. De zoekopdracht verwijdert uitvoeringslabels vóór het zoeken en vergelijkt titel en artiest na normalisatie. Na een match haalt een aparte recording-lookup de tags en genres op. Ook samengestelde artist credits worden gecontroleerd. De server stelt een herkenbare User-Agent in; de browser doet geen directe cross-origin MusicBrainz-aanroepen.
- Een hervatbare admin-wachtrij met maximaal één MusicBrainz-aanvraag per seconde, batches, Firestore-voortgang, lock tegen gelijktijdige indexering, pauzeren en hervatten. Bij herstart wordt de opgeslagen wachtrij en cursor gebruikt; bij een andere editie wordt een nieuwe ontbrekende-nummers-wachtrij samengesteld.
- Permanente opslag in `genreIndexBuckets` (32 buckets) en jobstatus in `genreIndexJobs/current`.
- Stable track key op basis van genormaliseerde titel + artiest. Uitvoeringsaanduidingen zoals live, albumversie, remaster en radio edit worden bij matching genegeerd.
- Bestaande genres zijn terugval; MusicBrainz-tags worden naar een gecontroleerde lijst genres vertaald. Onbekende tags worden niet geforceerd naar een genre.
- De markt toont genres en bron per nummer. Het admin-overzicht toont daarnaast de ruwe MusicBrainz-tags en de gevonden opname zodat classificaties controleerbaar zijn. Handmatige genrecorrecties worden in Firestore bewaard en krijgen voorrang op automatische data.
- Badge-evaluatie gebruikt dezelfde geïndexeerde genregegevens; een nummer telt maximaal één keer mee voor een genrebadge, ook als het meerdere verwante genrelabels heeft.
- Firestore-regels toegevoegd voor de genre-index en de admin-jobdocumenten.

## Eenmalige Firebase-stap
Publiceer de bijgewerkte `firestore.rules` in Firebase Console → Firestore Database → Rules. Zonder deze regels kan de app de nieuwe index niet lezen of opslaan.

## Indexering starten
Beheer → Genre-index → kies de actieve lijst of een andere geïmporteerde editie → **Indexeer nieuwe nummers**. Houd het scherm open tijdens verwerking. De voortgang wordt opgeslagen; na een onderbreking kun je hervatten. Nummers die al in de index staan en handmatige correcties worden hergebruikt. Alleen fouten kunnen opnieuw worden geprobeerd.

## Belangrijke gebruiksbeperking
De indexering draait in het admin-scherm van de app. Laat dat scherm geopend tijdens de eenmalige eerste indexering. De wachtrij en voortgang worden in Firestore opgeslagen, zodat je na een onderbreking kunt hervatten. Een browservenster moet wel actief genoeg blijven om de aanvragen uit te voeren.

## Technische toelichting
MusicBrainz search geeft eerst de recording-ID. Daarna haalt een aparte lookup met `inc=tags+genres` de tags en genres op. Dat zijn twee upstream-aanvragen voor een match; zonder match is alleen de zoekaanvraag nodig. De wachtrij wacht minimaal 1,15 seconde tussen upstream-aanvragen. MusicBrainz is gratis voor niet-commercieel gebruik, vereist geen API-sleutel maar wel een betekenisvolle User-Agent, en hanteert gemiddeld maximaal één aanvraag per seconde per IP.

## Teststatus
- TypeScript-transpilatie/syntax gecontroleerd voor `src/App.tsx`, `src/lib/genreIndex.ts`, `src/lib/badges.ts` en `api/musicbrainz.ts`: geen syntaxdiagnostiek.
- `tsc --noEmit --noCheck` voltooid zonder fouten; dit controleert parse/transpile, niet de volledige semantische typen. De losse genre-helper/badge-modules en de API-handler zijn aanvullend met strikte typecontrole gecontroleerd.
- API-handler getest met een gesimuleerd MusicBrainz-antwoord: match, opname-ID en tags werden goed verwerkt; versie-aanduidingen werden uit de zoekterm verwijderd. Dit is geen live MusicBrainz-test.
- Normalisatietests geslaagd voor albumversie, live-uitvoering, remaster en live-suffix; genre-aliasen worden genormaliseerd en onbekende tags worden niet geforceerd.
- ZIP-integriteit wordt na het inpakken gecontroleerd.
- Een volledige Vite-productiebuild en Firebase-roundtrip konden niet worden uitgevoerd: de herhaalde `npm install`-poging liep vast in deze werkomgeving. De eerdere concrete npm-fout was DNS-resolutie van `registry.npmjs.org` (`EAI_AGAIN`). Daarom wordt deze versie niet als productiebuild-getest aangeduid.

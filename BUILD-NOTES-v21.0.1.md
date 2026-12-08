# Top 2000 Beleggingsspel v21.0.1

Aanvullende release boven op v21.0.0. Alle onderdelen uit v21.0.0 blijven behouden. Deze versie voegt de wildcardvoorspelling toe en verbetert de handmatige genrecorrecties.

## 1. Wildcard voor de volgende editie

- Nieuwe hoofdnavigatie **Wildcard**.
- Per speler en doeljaar één voorspelling: titel, artiest en verwachte notering (1–2000).
- Het doeljaar volgt de actieve editie: bij Top 2000 2025 is de wildcard bedoeld voor 2026.
- De titel/artiest-combinatie wordt gecontroleerd tegen de huidige editie. Een bestaand huidig-lijstnummer kan niet als nieuwkomer worden ingestuurd.
- Geen puntenkosten, geen aankoop, geen portefeuillepositie en geen invloed op de limiet van 25 nummers.
- Een speler kan de eigen voorspelling aanpassen totdat de beheerder de inzendingen sluit.
- In **Beheer → Spel & markt** wordt een nieuw doeljaar door de beheerder automatisch als open aangemaakt; de beheerder kan inzendingen daarna openen of sluiten. Tot de instelling voor exact dat doeljaar bestaat, blijven inzendingen gesloten. Firestore Rules eisen zowel een overeenkomend doeljaar als `open: true`; een afwijkend of oud jaar kan dus niet via een aangepaste client worden ingestuurd.
- Inzendingen worden opgeslagen onder `players/{uid}/wildcards/{year}`. Andere spelers kunnen ze niet lezen; beheer heeft leesrechten voor controle. De voorspelling wordt nog niet automatisch beoordeeld of in badges verwerkt.

**Firebase:** publiceer het meegeleverde `firestore.rules`-bestand. Zonder de regels kan de app geen wildcard opslaan en is het sluiten van inzendingen niet server-side afgedwongen. De admininstelling wordt opgeslagen in `settings/wildcard`.

## 2. Genrecorrectie: onbekend automatisch vervangen

- Zodra je bij handmatige correctie een echt genre aanvinkt, wordt `onbekend` onmiddellijk uit de selectie gehaald.
- Als je bewust `onbekend` kiest, worden andere genreselecties verwijderd. De twee kunnen niet samen worden opgeslagen.
- De opslaanfunctie normaliseert de selectie nogmaals; een oude of aangepaste client kan dus geen combinatie `onbekend` + echt genre opslaan via deze UI.
- Een handmatig gecorrigeerd nummer verdwijnt uit de filters **Aandacht nodig**, **Onbekend**, **Technische fouten**, **Geen match** en **Matchscore lager dan 100**, voor zover die status alleen van de oude automatische match kwam. Het verschijnt onder **Handmatig aangepast**.
- Handmatig gecorrigeerde nummers worden ook door de automatische retry- en TheAudioDB-fallbackwachtrijen overgeslagen.
- De ruwe/automatische classificatie wordt in het oorspronkelijke `genres`-veld bewaard. De `manualGenres`-correctie is de actieve indeling. Daardoor blijft de automatische classificatie beschikbaar wanneer je later op **Herstel genres** klikt.

## 3. Bestaande genre-index blijft behouden

Deze release voert **geen migratie, reset, herindexering of batchupdate** uit op `genreIndexBuckets`, `genreIndexJobs/current` of `settings/genreTagMappings`. Het actieve Firestore-archief blijft de bron van waarheid. De lopende TheAudioDB-indexering wordt niet gestart, gepauzeerd of gewijzigd door deze codewijziging.

De index gebruikt een stabiele identiteit op basis van genormaliseerde titel en artiest (`trackGenreIdentity` / `trackGenreKey`), niet op notering of jaargang. Wanneer een nummer in een volgende Top 2000-editie terugkomt met dezelfde genormaliseerde titel en artiest, wordt het bestaande genre-record hergebruikt. Een nieuwe jaargang vraagt dus niet om opnieuw handmatig corrigeren van dezelfde tracks. Nieuwe nummers zonder indexrecord kunnen uiteraard wel nieuw worden geïndexeerd.

Handmatige correcties blijven leidend: de indexer en bulk-tagcorrecties slaan items met `manualGenres` over. De nieuwe versie verandert dat gedrag niet, maar voorkomt ook dat handmatig geclassificeerde nummers opnieuw als onbekend of retrybaar worden aangeboden.

**Back-upadvies:** wacht tot de huidige TheAudioDB-ronde volledig klaar is en maak dan in **Beheer → Database-export** een nieuwe JSON-export van de live Firestore-index. Die export bevat de meest recente genres, ruwe tags, handmatige overrides, tagkoppelingen en indexeringsstatus. De ZIP bevat bewust geen verouderde Firestore-export van vóór de lopende herindexering en importeert geen oude data terug.

## 4. Installatie

1. Pak de ZIP uit en upload alle projectbestanden naar dezelfde GitHub-repository als v21.0.0. Dit is een aanvulling op die release, geen los project.
2. Laat Vercel de nieuwe commit bouwen en deployen.
3. Open Firebase Console → Firestore Database → Rules en publiceer het meegeleverde `firestore.rules`.
4. Log in als beheerder. Onder **Beheer → Spel & markt** staat de wildcardschakelaar voor het volgende doeljaar. Inzendingen zijn standaard open zolang er geen sluitinstelling bestaat.
5. Log eerst in als beheerder zodat de instelling voor het actieve doeljaar automatisch wordt aangemaakt. Controleer daarna met een testaccount: stuur één wildcard in, wijzig deze, sluit de inzending als beheerder en controleer daarna dat een wijziging door Firestore wordt geweigerd. Controleer ook dat een oud of afwijkend doeljaar niet kan worden aangemaakt.
6. Controleer in **Beheer → Genre-index** dat de handmatige correcties en de bestaande indexrecords er nog staan. Start geen nieuwe volledige indexering alleen vanwege deze release.

## 5. Validatie en beperkingen

Uitgevoerd:
- `node scripts/validate-release.mjs` — geslaagd.
- TypeScript-transpilatie/syntaxiscontrole op `App.tsx` en `WildcardPanel.tsx` — geslaagd.
- Genreselectietests: onbekend → rock geeft alleen rock; rock/pop → onbekend geeft alleen onbekend; normalisatie verwijdert onbekend als daarnaast echte genres zijn gekozen.
- Stabiele genre-ID test voor titel/artiest ondanks verschillen in hoofdletters en witruimte — geslaagd.
- Bestaande validatie v21.0.0 opnieuw uitgevoerd: historische data, 154 vragen, 125 gecontroleerde historische antwoorden, prognosebacktest, trendlogica, albumhoesmanifest, seizoensgrenzen en koop/verkoopprijs.

Niet uitgevoerd:
- De volledige `npm run build` is niet bevestigd in deze omgeving omdat de volledige Vite/React/Firebase-dependencies niet zijn geïnstalleerd.
- Firestore Security Rules zijn niet in een Firebase Emulator of live Firebase-project gecompileerd/test. Publiceer de regels en test wildcard create/update/close in Firebase voordat spelers dit gebruiken.
- De huidige productie-Firestore-data is niet vanuit deze buildomgeving uitgelezen. De code wijzigt de bestaande indexcollecties niet; exporteer de live index na afronding van de lopende TheAudioDB-taak.

## Releasebestanden

- `src/components/WildcardPanel.tsx` (nieuw)
- `src/App.tsx` (wildcardnavigatie, beheerinstelling en genrecorrecties)
- `src/lib/genreIndex.ts` (exclusieve `onbekend`-selectie)
- `firestore.rules` (private, sluitbare wildcarddocumenten; playerPresence staat nieuwe tab toe)
- `src/styles.css` (wildcardlayout)
- `scripts/validate-release.mjs` (nieuwe tests)

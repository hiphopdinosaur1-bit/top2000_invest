# Projectstatus – Top 2000 Beleggingsspel

Actuele bronrelease: **v21.0.0** (opgebouwd uit v20.2.1).

## v21.0.0
- Prognosedashboard opgesplitst in Prognose, Muziekmomentum en Modelcontrole; gewone dashboard blijft ongewijzigd.
- Handmatige trendknop verwijderd; GitHub Actions plant drie updates per dag in Europe/Vienna en schrijft gedeelde Firestore-snapshots.
- Trendbron die faalt of lege data levert, overschrijft de laatst bekende waarden niet.
- Correcte antwoorden en uitleg in de admin-vragenbank standaard verborgen achter een per-vraagknop.
- Albumhoesindex voorbereid voor 2.000 tracks: 1.901 bestaande MusicBrainz-ID's en 99 tracks die exact opgezocht moeten worden. De albumhoescollector is bewust nog niet gestart.
- Firestore-regels beperken iedere koop/verkoop tot één gewijzigde positie en vereisen een bijbehorende transactie in dezelfde Firestore-batch/transactie.
- Verkoop blijft 90% van het werkelijk betaalde bedrag.
- Buiten-seizoentoeslag loopt standaard t/m 14 december; beheer kan deze dag verlengen. Maart–november heeft een code-default van 150%; bestaande Firestore-instellingen worden niet automatisch overschreven.

Zie `BUILD-NOTES-v21.0.0.md` voor installatie, eenmalige secrets-configuratie, Firestore-publicatie en volledige testbeperkingen.


## v21.0.1
- Wildcardpagina: één privévoorspelling per speler/doeljaar (titel, artiest, verwachte rang); geen puntenkosten of portfolio-slot. Admin kan inzendingen sluiten; Firestore-regels dwingen de sluiting server-side af.
- Handmatige genreselectie verwijdert `onbekend` zodra een echt genre gekozen wordt (en andersom). Handmatig geclassificeerde tracks vallen uit fout-/retryfilters en fallbackwachtrijen.
- Bestaande `genreIndexBuckets`, `genreIndexJobs/current` en `genreTagMappings` worden niet gemigreerd, gereset of opnieuw geïndexeerd. Stabiele titel/artiest-identiteit hergebruikt genres in volgende jaargangen; manualGenres blijft beschermd tegen automatische overschrijving.
- Zie `BUILD-NOTES-v21.0.1.md` voor wildcardbeveiliging, Firestore-publicatie en back-upinstructies.

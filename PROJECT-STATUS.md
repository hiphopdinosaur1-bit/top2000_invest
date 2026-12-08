# Projectstatus – Top 2000 Beleggingsspel

Actuele bronrelease: **v21.1.0** (opgebouwd uit v21.0.1).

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


## v21.1.0
- Spel & markt in het beheerdashboard is gegroepeerd in Spelstatus, Seizoensregeling en Wildcard & editie; de bestaande instellingen en marktlogica zijn behouden.
- Na het opslaan van een nieuwe editie toont de admin een wildcardcontrole met automatische titel/artiest-suggesties en handmatige zoekresultaten in de officiële lijst. Geen fuzzy match wordt zonder goedkeuring definitief.
- Goedgekeurde wildcards betalen eenmalig uit aan het vrije saldo: 50 pt voor een nummer in de lijst, 100 pt bij maximaal 50 plaatsen verschil, 150 pt bij maximaal 25, 250 pt bij maximaal 10 en 500 pt exact; buiten de lijst 0 pt.
- De jaarovergang blijft geblokkeerd totdat de wildcardcontrole geladen is en alle inzendingen beoordeeld zijn. Een concepteditie kan na verversen vanuit het editie-archief worden hervat.
- Nieuwe Firestore-collectie `wildcardResults` bewaart de gecontroleerde uitkomst en voorkomt dubbele uitbetaling. Publiceer `firestore.rules` apart in Firebase voordat je de nieuwe wildcardcontrole gebruikt.
- Zie `BUILD-NOTES-v21.1.0.md` voor details en validatiebeperkingen.

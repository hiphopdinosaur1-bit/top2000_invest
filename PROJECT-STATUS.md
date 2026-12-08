# Projectstatus – Top 2000 Beleggingsspel

Actuele bronrelease: **v21.3.0** (opgebouwd uit v21.2.0-buildfix).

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


## v21.2.0
- Prognose is opnieuw opgebouwd rond één centrale koersgrafiek; actuele Apple Music/Deezer-momentumdata staat bij het geselecteerde nummer en modeluitleg/modelcontrole zijn uitklapbaar.
- Totale portfolioprognose telt vrij saldo plus verwachte waarde van de posities; de berekening gebruikt de spelkoers `2.001 - voorspelde notering` en houdt huidige waarde aan voor posities zonder bruikbare voorspelling.
- Vragenbank heeft een swipebeoordeling (rechts goedkeuren, links archiveren), knoppen, toetsenbordpijlen en ongedaan maken. Er is een filter voor Altijd-vragen versus editievragen.
- Bij het opslaan van een nieuwe editie worden rangvragen voor posities 1, 2, 3, 10 en 25 en waar de lijstkoppelingen dit toelaten vragen over grootste stijger, grootste daler en hoogste nieuwe binnenkomer als concepten aangemaakt. Elke vraag wordt gekoppeld aan de editie-ID en een fingerprint van de exacte lijst.
- Introductie heeft per stap een eigen visuele illustratie.
- Genrebeheer behoudt de bestaande gratis MusicBrainz/TheAudioDB-route en automatische fallback; er is geen onbetrouwbare Chosic-scraper toegevoegd.
- Zie `BUILD-NOTES-v21.2.0.md` voor details en validatiebeperkingen.


## v21.3.0

- Wikipedia toegevoegd als derde genre-fallback na MusicBrainz en TheAudioDB.
- Wikipedia toegevoegd als laatste albumhoes-fallback, uitsluitend voor expliciete covervelden uit een muziek-infobox.
- Actueel artiestennieuws uit de afgelopen 14 dagen toegevoegd aan de geselecteerde track in de prognose.
- Nieuws wordt als context getoond en wijzigt de numerieke prognose niet automatisch.
- Zie `BUILD-NOTES-v21.3.0.md` voor details en validatiebeperkingen.

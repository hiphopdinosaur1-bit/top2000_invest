# Top 2000 Beleggingsspel v21.1.0

## Spel & markt-beheer
- Het tabblad Spel & markt is opnieuw gegroepeerd in Spelstatus, Seizoensregeling en Wildcard & editie.
- De bestaande spel-, opstartfase-, prijs- en seizoensinstellingen blijven inhoudelijk behouden.
- Database-optimalisatie blijft een afzonderlijke onderhoudsactie.

## Wildcardcontrole en beloning
- Bij het uploaden en opslaan van een nieuwe editie wordt de wildcardcontrole aan de concepteditie gekoppeld.
- De beheerder ziet inzendingen, automatische suggesties op basis van genormaliseerde titel/artiest en aanvullende zoekresultaten in de officiële nieuwe lijst.
- Elke koppeling moet handmatig door de beheerder worden bevestigd; er wordt niet automatisch op fuzzy matching uitbetaald.
- Een wildcard die niet in de lijst voorkomt kan als "Niet in de lijst" worden beoordeeld.
- Beloning: 50 pt voor een nummer in de lijst; 100 pt bij maximaal 50 plaatsen verschil; 150 pt bij maximaal 25; 250 pt bij maximaal 10; 500 pt exact. Een nummer dat niet voorkomt krijgt 0 pt.
- Na goedkeuring wordt de beloning atomair en eenmalig aan het vrije saldo van de speler toegevoegd. Een resultaatdocument voorkomt dubbele uitbetaling.
- De jaarovergang blijft geblokkeerd zolang er nog inzendingen niet beoordeeld zijn of de wildcardcontrole nog niet geladen is. Een concepteditie kan na verversen via “Controle hervatten” opnieuw worden geopend.
- Firestore-regels bevatten een admin-beheerde wildcardResults-collectie. Deze regels moeten apart in Firebase worden gepubliceerd.

## Gegevensbehoud
- Geen bestaande Firestore-genregegevens, handmatige genrecorrecties, trendgegevens, vragenbankrecords, portefeuilles of edities worden bij de release gewist of opnieuw geïndexeerd.
- De nieuwe code maakt alleen wildcardresultaatdocumenten aan wanneer een beheerder een inzending beoordeelt.

## Validatie
- TypeScript/TSX-syntaxiscontrole uitgevoerd met de globale TypeScript-transpiler.
- Historische dataset, prognosevalidatie en bestaande releasechecks worden door `scripts/validate-release.mjs` gecontroleerd.
- Volledige `npm run build` niet uitgevoerd: npm-installatie kon in deze omgeving niet worden voltooid en dependencies ontbreken. Vercel-build is daarom nog vereist.
- Firestore Emulator en live Firebase zijn niet getest.

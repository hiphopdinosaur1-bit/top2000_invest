# Top 2000 Beleggingsspel v21.2.0

## Prognose — grafiek eerst
- De prognose heeft één geïntegreerde weergave in plaats van afzonderlijke tabbladen voor prognose, muziek-momentum en modelcontrole.
- De historische koersgrafiek is het centrale onderdeel. De langetermijntrend, recente trend en actuele chartcontext worden direct bij het geselecteerde nummer getoond.
- De technische uitleg en walk-forward modelcontrole staan achter uitklapbare onderdelen.
- Een totale portfolioprognose telt het vrije saldo op bij de geschatte waarde van de posities. De verwachte koers gebruikt de spelregel `2.001 - voorspelde notering`.
- Voor posities zonder bruikbare prognose wordt in de portefeuilletotaalschatting de huidige aankoopwaarde aangehouden. De UI benoemt deze beperking.

## Vragenbank
- Conceptvragen kunnen met een horizontale swipe worden beoordeeld: rechts = goedgekeurd, links = afgewezen/gearchiveerd.
- Er zijn ook expliciete knoppen voor touch-, muis- en toetsenbordvrije bediening.
- De laatste statuswijziging kan ongedaan worden gemaakt.
- Bestaande `Permanent`-vragen blijven compatibel en worden als `Altijd` weergegeven.
- Vragen kunnen een editiejaar, editie-ID en fingerprint van de exacte lijst bevatten.
- Bij het opslaan van een nieuwe Top 2000-editie worden objectieve rangvragen (posities 1, 2, 3, 10 en 25) en waar de koppelingen dit onderbouwen vragen over grootste stijger, grootste daler en hoogste nieuwe binnenkomer als concepten aangemaakt. Ze zijn gekoppeld aan de editie-ID en een fingerprint van de ingelezen lijst. Ze worden niet automatisch goedgekeurd of gepubliceerd.
- In het vragenbankbeheer kunnen aanvullende rangvragen voor de actieve lijst worden gegenereerd. De fingerprint voorkomt dubbele generatie voor dezelfde lijstversie.

## Introductie
- De bestaande vijf introductiestappen hebben nu eigen visuele illustraties met vectorvormen en pictogrammen.
- De spelregels en bestaande tekst zijn inhoudelijk behouden.

## Genrebeheer
- De bestaande gratis bronvolgorde blijft behouden: MusicBrainz, TheAudioDB als fallback en bestaande/handmatige genregegevens.
- Bestaande automatische bulkacties, hervatten, opnieuw proberen en handmatige overrides blijven ongewijzigd.
- Chosic heeft geen officiële stabiele openbare API in deze codebasis; er is daarom geen kwetsbare scraper toegevoegd. Spotify is niet als gratis onbeperkte bron toegevoegd. Wikipedia is geen betrouwbare trackgenrebron voor bulkclassificatie. Geen bestaande genredata wordt overschreven.

## Gegevensbehoud en compatibiliteit
- Geen Firestore-collecties worden gewist of gemigreerd.
- Bestaande genre-indexen, handmatige correcties, trendmetingen, spelersportfolio's, transacties, wildcards en edities blijven behouden.
- De nieuwe vraagrecords worden als `draft` toegevoegd; bestaande records blijven onaangeroerd.
- De vijf nieuwe vraagrecords per editie zijn deterministisch benoemd op basis van de nieuwe editie-ID.

## Validatie
- TypeScript/TSX-transpilatie-syntaxiscontrole uitgevoerd voor de gewijzigde TSX-bestanden.
- `npm install` liep vast op de omgevingslimiet; dependencies konden niet worden geïnstalleerd.
- Volledige `npm run build`, Vite-bundling, Firestore Emulator en live Firebase zijn daarom niet gevalideerd.
- `npm run validate:release` kon niet starten doordat de lokale `typescript`-dependency niet beschikbaar was.


## Build-fix (follow-up)

- Removed unused callback index in edition-question generation.
- Captured the already-validated Firestore instance before the question-generation callback so TypeScript can retain the non-null type.
- Removed two unused forecast counters that failed the strict TypeScript build.

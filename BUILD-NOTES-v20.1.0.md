# Top 2000 Beleggingsspel v20.1.0 – Privévragenbank

## Doel

Een eerste beheerdersomgeving voor het opbouwen en redigeren van een quizvragenbank. Dit is nadrukkelijk een contentvoorbereiding, geen spelerfeature.

## Wat is toegevoegd

- Nieuw tabblad **Beheer → Vragenbank**.
- 12 startvragen als concept, gebaseerd op officiële NPO Radio 2-informatie over de Top 2000, de uurtune, de lijstgeschiedenis en artiesten/nummers.
- Startset wordt pas naar Firestore geschreven na expliciete klik op **Startset toevoegen**. Bestaande vragen met dezelfde vraagtekst worden overgeslagen.
- Eigen vragen toevoegen met vier antwoordvelden, correct antwoord, toelichting, categorie, moeilijkheid, editie/geldigheid en verplichte HTTPS-bronlink.
- Zoeken en filteren op status; concept, goedgekeurd en gearchiveerd.
- Vragen verwijderen en status wijzigen.
- Statistieken voor aantallen per status.

## Beveiliging en publicatiegrens

- Nieuwe Firestore-collectie: `questionBank`.
- Firestore-regel: alleen accounts waarvoor `admins/{uid}.enabled == true` mogen de collectie lezen of wijzigen.
- De component wordt uitsluitend in het beheerdersdashboard geladen en is niet gekoppeld aan spelerspagina's.
- De status **Goedgekeurd** is alleen een redactionele status. Er is geen publieke query, spelerweergave, puntentelling, weekplanning of challenge toegevoegd.
- De spelerpublicatie vereist een aparte release na expliciet groen licht.

## Bronnenstrategie

1. NPO Radio 2 is de primaire bron voor Top 2000-regels, statistieken, editiehistorie en achtergrondverhalen.
2. MusicBrainz is geschikt voor controleerbare metadata zoals artiestidentiteit, bezetting en releases. De openbare API is gratis voor niet-commercieel gebruik, vereist geen API-key en stelt een limiet aan de frequentie van verzoeken. Voor dit prototype wordt geen automatische API-import uitgevoerd.
3. Wikidata kan als aanvullende bron worden gebruikt voor biografische feiten, mits de onderliggende bronverwijzing wordt gecontroleerd.
4. Elke vraag moet een bronlink en eigen korte uitleg bevatten. Geen ongecontroleerde weetjes of overgenomen quizvragen.

## Eerste startset

De 12 conceptvragen gaan onder meer over:
- de start van de Top 2000 in 1999;
- de uurtune Tommy Overture en The Who;
- de opname met het Metropole Orkest onder leiding van Dick Bakker;
- de reden voor de ononderbroken uitzending;
- historische nummer 1-noteringen (Avond, Imagine, Hotel California en Roller Coaster);
- de door NPO gepubliceerde lijst- en artiestenstatistieken.

De set wordt bewust als **concept** toegevoegd. De beheerder controleert vraagformulering, antwoordopties en bron voordat een vraag redactioneel wordt goedgekeurd.

## Teststatus

- Bronverwijzingen en de 12 seed-records zijn opgenomen in de component.
- Firestore-regel is toegevoegd; deze moet samen met de release naar Firebase worden gepubliceerd voordat de vragenbank kan opslaan.
- Volledige Vite/TypeScript-build niet uitgevoerd: de projectdependencies zijn niet aanwezig in de werkomgeving.
- De bestaande release-validaties worden apart uitgevoerd waar de aanwezige runtime dit toelaat.

# Top 2000 Beleggingsspel v21.3.0

## Nieuwe uitbreidingen

### Genre-index: Wikipedia als derde fallback
- Automatische bronvolgorde: MusicBrainz → TheAudioDB → Wikipedia → bestaande lokale/curated genre-indeling.
- Wikipedia wordt alleen bevraagd wanneer MusicBrainz en TheAudioDB geen bruikbare genreclassificatie opleveren.
- De Wikipedia-endpoint gebruikt de MediaWiki API (Engelse en Nederlandse Wikipedia) en leest alleen expliciete `genre`/`genres`-velden uit de infobox van een passende pagina. Vrije tekst wordt niet geraden of als genre behandeld.
- Wikipedia-resultaten worden als afzonderlijke bron (`wikipedia`) opgeslagen, inclusief ruwe tags voor latere mapping.
- De genrebeheerpagina toont Wikipedia-fallbacks als aparte bron/filter.
- Handmatige genrecorrecties blijven leidend en worden overgeslagen door automatische indexering.
- De bestaande hervatbare wachtrij en beheerderscontrole blijven behouden.

### Albumhoezen: Wikipedia als laatste fallback
- Bestaande volgorde blijft: centrale covermanifest → lokale cache → iTunes → Deezer → MusicBrainz/Cover Art Archive.
- Daarna wordt Wikipedia geprobeerd.
- De Wikipedia-fallback accepteert uitsluitend een expliciet `cover`, `cover_art` of `image`-veld uit een album-, single- of song-infobox.
- Een algemene artiestenfoto wordt niet als albumhoes gebruikt.
- Gevonden/lege resultaten worden in de bestaande browsercache opgeslagen.

### Prognose: actueel artiestennieuws
- Voor het geselecteerde nummer wordt nieuws over de artiest opgehaald via GDELT.
- Zoekvenster: de afgelopen 14 dagen; servercache 15 minuten en browsercache 15 minuten.
- Artikelen tonen kop, bron, datum en een indicatieve categorie (bijvoorbeeld overlijden, reünie, tour of documentaire).
- Nieuws verschijnt als afzonderlijk contextsignaal naast de historische prognose.
- Nieuws verandert de numerieke koers- of portefeuilleverwachting niet automatisch. Er is geen betrouwbare, gekalibreerde effectgrootte om een overlijden, reünie of ander nieuwsbericht direct in punten om te zetten. De UI maakt dit expliciet.

## Beveiliging en bronnen
- Wikipedia-genre-opvraging blijft achter dezelfde Firebase-admincontrole als de bestaande genrebronnen.
- Wikipedia-cover- en GDELT-nieuwsopvragingen zijn read-only.
- Geen nieuwe API-sleutels of betaalde databronnen vereist.

## Validatie
- `scripts/validate-release.mjs` uitgebreid met controles voor de drie nieuwe onderdelen en succesvol uitgevoerd: `VALIDATIE GESLAAGD`.
- De gewijzigde TypeScript/TSX-bestanden zijn syntactisch getranspileerd zonder syntaxfouten.
- Een volledige `npm run build` (inclusief typecontrole en Vite-bundel) kon niet worden uitgevoerd: de benodigde dependencies konden in deze werkomgeving niet worden geïnstalleerd. Voer `npm install` en `npm run build` na het uitpakken lokaal of in Vercel uit.
- ZIP-integriteit wordt na oplevering gecontroleerd.

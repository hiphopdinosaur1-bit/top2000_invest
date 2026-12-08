# Top 2000 Beleggingsspel v21.3.2

## Genre-index: aparte Wikipedia-controle
- Nieuwe beheeractie: **Controleer ontbrekende genres met Wikipedia**.
- De wachtrij bevat nummers zonder bruikbare genre-indeling en bestaande fout-/geen-match-records.
- Handmatige genrecorrecties worden uitgesloten en blijven leidend.
- Deze actie raadpleegt alleen Wikipedia; MusicBrainz en TheAudioDB worden niet opnieuw aangeroepen.
- De Wikipedia-API zoekt eerst naar de artiestenpagina (waar genre-informatie doorgaans staat) en probeert daarna de trackpagina.
- Bestaande genregegevens blijven behouden wanneer Wikipedia geen bruikbare genre-informatie levert.
- De wachtrij blijft hervatbaar en gebruikt dezelfde lock-/pauzemechaniek als de bestaande genre-indexering.

## Actueel artiestennieuws
- De GDELT-fetch-timeout is verhoogd van 8 naar 18 seconden om onnodige timeouts te verminderen.

## Nog niet opgenomen
- De spelergerichte Quiz-omgeving, Quizpunten, streaks, wekelijkse opdrachten en het inwisselen van punten voor portfolio-slots zijn nog niet in deze release opgenomen. Dit vereist een aparte server-side belonings- en validatielaag plus Firestore-regelwijzigingen; alleen een client-side quizscherm zou eenvoudig te manipuleren zijn.

## Validatie
- TypeScript-transpile/syntaxcontrole uitgevoerd voor `src/App.tsx`, `api/wikipedia-genres.ts` en `api/music-news.ts`.
- Volledige `npm run build` is **niet bevestigd**: dependencies konden in deze omgeving niet worden geïnstalleerd (geen bestaande lockfile en `npm install` liep vast op timeout).

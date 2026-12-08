# Top 2000 Beleggingsspel v21.3.1

## Buildfix
- Verwijderd: dubbele `pop music`-sleutel in `GENRE_ALIASES` in `src/lib/genreIndex.ts`.
- De bestaande mapping `pop music` → `pop` blijft behouden.
- Projectversie, releasevalidator en Wikipedia User-Agent-versies bijgewerkt naar 21.3.1.
- Geen functionele wijzigingen aan genres, albumhoezen, nieuws, prognoses of Firebase-schema.

## Validatie
- Broncontrole bevestigt dat `pop music` nog precies één keer in `GENRE_ALIASES` voorkomt.
- Volledige `npm run build` moet nog door Vercel/lokaal worden bevestigd; dependencies konden hier niet tijdig worden geïnstalleerd.

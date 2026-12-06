# Top2000 Beleggingsspel v18.4.0

## Badges in de hoofdbalk en spelersprofielen
- Badges verwijderd uit de gewone hoofdnavigatie en als compacte knop in de bovenste merkbalk geplaatst.
- Eigen profiel toont maximaal vier verdiende badges naast de profielfoto; via Bekijk alle opent de volledige badgepagina.
- Profielmodal van iedere tegenstander toont de verdiende badges die op basis van diens openbare portfolio berekend kunnen worden.
- Transactie-, week-, jaar- en sociale badges blijven afhankelijk van gegevens die niet in het openbare portfolio-document zitten; die worden niet ten onrechte als verdiend getoond.

## Muziekgenres
- Nieuwe `src/data/trackGenres.ts` met genreclassificatie per artiest en specifieke track-overrides waar het nummer afwijkt van de gebruikelijke stijl.
- Genre-badges (disco, rock/metal, synthpop, grunge, klassiek en Nederlandstalig) worden nu daadwerkelijk op basis van de genres in de collectie geëvalueerd.
- Voor artiesten zonder specifieke classificatie wordt bewust een brede `pop rock`-fallback gebruikt. De genres zijn dus een redactionele classificatie, geen claim dat ieder nummer door een externe databank bevestigd is.
- MusicBrainz ondersteunt genre-tags op artiest-, opname- en releasegroepniveau; genrelabels zijn deels subjectief. Zie MusicBrainz API-documentatie: https://musicbrainz.org/doc/MusicBrainz_API en https://musicbrainz.org/doc/Genre.

## Belangrijk
- Geen Firestore-schemawijzigingen of nieuwe reads/writes.
- Geen punten- of portefeuillelogica gewijzigd.

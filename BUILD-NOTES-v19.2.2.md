# v19.2.2 – Automatische genre-fallback

## Wat is gewijzigd
- MusicBrainz blijft de primaire bron.
- Als MusicBrainz geen bruikbare genre-tags oplevert, vraagt de indexering automatisch TheAudioDB op.
- TheAudioDB wordt eerst op MusicBrainz-recording-ID bevraagd als die beschikbaar is. Anders zoekt de fallback op titel en artiest en accepteert alleen een exacte match.
- De trackgenre- en stijlvelden van TheAudioDB worden naar de bestaande vaste genrekeuzes vertaald.
- Handmatige genrecorrecties en afgekeurde MusicBrainz-matches worden overgeslagen en nooit overschreven.
- Nieuwe Excel-edities starten automatisch de genre-indexering zodra de concepteditie is opgeslagen. Bestaande genregegevens worden hergebruikt; records zonder bruikbaar genre gaan direct naar TheAudioDB in plaats van opnieuw onnodig MusicBrainz te belasten.
- Bestaande records zonder bruikbaar genre kunnen met de knop **Vul ontbrekende genres automatisch aan via TheAudioDB** worden aangevuld. Deze fallback-only wachtrij doet geen nieuwe MusicBrainz-aanvragen.
- TheAudioDB-tags en -bron worden apart opgeslagen van de bestaande MusicBrainz-tags.
- De wachtrij is hervatbaar en houdt minimaal 2,1 seconde tussen TheAudioDB-aanvragen om onder de gedeelde gratis limiet van 30 per minuut te blijven.

## Configuratie
Geen extra API-sleutel nodig. De integratie gebruikt de publieke testkey `123` van TheAudioDB. De gratis zoekmethode geeft één resultaat per zoekopdracht; daarom wordt een resultaat alleen geaccepteerd bij een exacte titel-/artiestmatch of een overeenkomende MusicBrainz-recording-ID.

## Waarom TheAudioDB en niet rechtstreeks Chosic
Chosic heeft geen bevestigde openbare API voor geautomatiseerde genre-opvraging. TheAudioDB biedt officiële track-endpoints met genre- en stijlvelden, inclusief een lookup op MusicBrainz-recording-ID. Dit is beter automatiseerbaar dan de Chosic-webpagina scrapen en voorkomt dat een willekeurige artiestgenre-match aan een nummer wordt gekoppeld.

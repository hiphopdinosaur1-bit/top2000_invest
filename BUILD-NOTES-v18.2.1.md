# v18.2.1 – Playlistbediening en live-overzicht

## Wijzigingen
- Live-overzicht op de deelnemerspagina is compacter: profielfoto/initialen en naam, zonder brede individuele kaarten of paginastatus zoals “Bekijkt overzicht”.
- De live-aanwezigheidslistener wordt actief op zowel Deelnemers als Nummer kopen. Daardoor kunnen luisterstatussen weer verschijnen in de deelnemerslijst én bij nummers in de markt.
- Aanwezigheid wordt direct bijgewerkt bij wisselen van tab, starten/wisselen/pauzeren van een nummer; daarnaast is er een heartbeat per 60 seconden. Dit voorkomt de eerdere vertraging van maximaal twee minuten.
- Luisterstatus wordt alleen gepubliceerd wanneer de YouTube-player daadwerkelijk afspeelt.
- Playlistbediening heeft Vorig nummer, Afspelen/Pauzeren en Volgend nummer.
- Handmatig of automatisch naar het volgende nummer gaan bewaart de vorige track in de afspeelgeschiedenis; Vorig nummer zet het huidige nummer terug vooraan in de wachtrij.
- De wachtrij blijft lokaal in de browser opgeslagen, net als in v18.2.0. De vorige/volgende geschiedenis is sessiegebonden.

## Firestore
- Geen wijzigingen aan Firestore-structuur of -regels ten opzichte van v18.2.0.
- Aanwezigheidsupdates zijn bij statuswijzigingen direct, met een heartbeat van 60 seconden. De live-listener wordt alleen geopend op Deelnemers en Nummer kopen.

## Controle
- ZIP-integriteit gecontroleerd.
- TypeScript transpile/syntaxcontrole op `src/App.tsx`: geslaagd.
- Volledige `npm run build` niet uitgevoerd: `npm install` liep vast op time-out in deze omgeving.

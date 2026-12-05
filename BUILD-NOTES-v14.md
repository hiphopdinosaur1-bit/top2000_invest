# Top 2000 Beleggingsspel v14 – volledige muziekspeler

## Wijzigingen
- Vervangt de iTunes-preview van 30 seconden door zoeken naar insluitbare YouTube-video's.
- Speelt gevonden video's af binnen de app via de officiële YouTube privacy-enhanced embed (`youtube-nocookie.com`).
- Speler heeft een eigen vinyl/Top 2000-paneel, trackinformatie, bewegende equalizer en responsieve videoweergave.
- Meerdere zoekresultaten kunnen handmatig worden gekozen.
- Gekozen video-ID wordt lokaal gecachet per track/browser.
- Toegevoegd: `YOUTUBE-PLAYER-SETUP.md` en `VITE_YOUTUBE_API_KEY` aan `.env.example`.

## Vereiste configuratie
Zonder `VITE_YOUTUBE_API_KEY` werkt zoeken naar volledige YouTube-video's niet. Volg `YOUTUBE-PLAYER-SETUP.md` en voeg de variabele toe in Vercel.

## Beperkingen
YouTube garandeert niet dat elk nummer een volledige, insluitbare video heeft. Sommige video's kunnen later worden verwijderd, beperkt of niet afspeelbaar zijn. De standaard zoekquota van YouTube Data API v3 is beperkt. De cache is in deze versie per browser/lokaal, niet gedeeld tussen spelers.

## Data en spel
Geen Firestore-schema, account-, authenticatie-, portfolio- of spelregelwijzigingen bedoeld.

## Buildstatus
`npm install` liep in deze uitvoeromgeving vast op een timeout. `npm run build` kon daardoor niet volledig worden uitgevoerd; de daaropvolgende foutmeldingen waren ontbrekende dependencies en niet een vastgestelde fout in de gewijzigde applicatiecode. Controleer met `npm install` en `npm run build` voor deployment.

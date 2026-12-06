Top 2000 Beleggingsspel – v18.2.1

Deze update bouwt voort op v18.2.0.

Nieuwe punten:
- Compacter live-overzicht: alleen avatar/initialen en spelersnaam.
- Live-aanwezigheid werkt op zowel Deelnemers als Nummer kopen.
- Luisterstatus wordt direct bijgewerkt bij tabwissel en bij starten, wisselen of pauzeren van muziek.
- Heartbeat van 60 seconden.
- Vorig nummer en Volgend nummer knoppen in de speler.
- Vorig nummer gebruikt de afspeelgeschiedenis; het huidige nummer wordt teruggezet in de wachtrij.

Installatie:
1. Vervang de volledige projectbestanden in GitHub met de inhoud van deze ZIP.
2. Laat Vercel opnieuw deployen.
3. Firestore Rules hoeven niet opnieuw gepubliceerd te worden; deze versie verandert de regels niet.
4. VITE_YOUTUBE_API_KEY en overige Vercel Environment Variables blijven ongewijzigd.

De wachtrij wordt in localStorage opgeslagen en is persoonlijk per browser. De afspeelgeschiedenis geldt voor de huidige sessie.

Controle:
ZIP-integriteit en TSX-transpile/syntaxcontrole zijn geslaagd. Een volledige npm run build is niet bevestigd, omdat npm install in de bouwomgeving time-out gaf.

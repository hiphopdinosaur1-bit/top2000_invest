# Volledige muziek via YouTube

De speler gebruikt de officiële YouTube Data API v3 om geschikte insluitbare video's te zoeken en de officiële YouTube embed-player om ze in de app af te spelen.

## Vercel configuratie

1. Maak/open een project in Google Cloud Console.
2. Schakel **YouTube Data API v3** in.
3. Maak een API key.
4. Beperk de key bij **API restrictions** tot YouTube Data API v3.
5. Beperk de key bij **Website restrictions** tot het domein van de app (bijvoorbeeld `https://jouw-domein.nl/*` en het Vercel-domein dat je gebruikt).
6. Voeg in Vercel bij Environment Variables de variabele `VITE_YOUTUBE_API_KEY` toe met deze key. Selecteer Production, Preview en Development.
7. Redeploy de app.

De key is in een browserapp zichtbaar; daarom zijn de API- en domeinrestricties belangrijk.

## Gedrag en beperkingen

- De app zoekt op titel + artiest + `official audio` en vraagt alleen video's op die volgens YouTube insluitbaar en buiten YouTube afspeelbaar zijn.
- Het eerste resultaat wordt geladen. Andere gevonden resultaten zijn beschikbaar onder **Ander YouTube-resultaat kiezen**.
- De gekozen video wordt lokaal in de browser gecachet zodat dezelfde gebruiker niet telkens opnieuw hoeft te zoeken.
- YouTube kan video's alsnog blokkeren, verwijderen of geografisch beperken. Niet ieder Top 2000-nummer heeft dus gegarandeerd een volledige, insluitbare versie.
- YouTube kan autoplay blokkeren; in dat geval start de gebruiker de video met de knop in de YouTube-speler.
- De YouTube Data API heeft standaard een beperkte dagelijkse zoekquota. Veel verschillende eerste zoekopdrachten op één dag kunnen de limiet bereiken.
- De app haalt geen audio uit video's en omzeilt geen betaalmuur of toegangsbeperking.

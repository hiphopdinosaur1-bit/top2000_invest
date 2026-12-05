# v16.8

- Speler zweeft echt vast aan de onderkant van het scherm (animatie-fill op .dashboard veroorzaakte het probleem).
- Speler staat lager (10px boven de onderrand).
- Play/pauze-knop in de verkleinde speler (YouTube IFrame API via postMessage).
- Alleen src/App.tsx en src/styles.css zijn gewijzigd.
- tsconfig negeert een eventueel overgebleven src/lib/App.tsx, zodat de build daar niet op stukloopt.

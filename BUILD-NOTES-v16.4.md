# v16.4 — collection actions, compact player and artwork fallbacks

- Player remains a fixed, always-visible bottom dock across app tabs; dashboard reserves page space while it is open.
- Minimized player collapses to a short bar. The YouTube iframe stays mounted in the DOM while visually hidden, so React does not unmount/recreate the playback instance during minimize/restore.
- Player shows a context action for the currently playing track: buy if not owned, sell if owned. Selling uses the existing confirmation dialog. Market closure disables trading.
- Added a dedicated full `Mijn platenkast` tab with search, cover grid, play controls and sell actions. Dashboard shows a smaller six-record preview with direct play and a link to the full collection.
- Artwork lookup now tries iTunes first, Deezer second, then MusicBrainz + Cover Art Archive. Successful and empty results are cached in localStorage. Missing art uses a designed title/artist placeholder instead of a generic blank icon.
- No Firestore schema or rules changes.

Build note: a complete build was not run because npm install timed out in the environment. App.tsx was transpiled with the installed TypeScript compiler and reported zero syntax/transpile diagnostics. Run `npm run build` in Vercel to validate the full dependency-resolved build.

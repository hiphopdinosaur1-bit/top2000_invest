# Buildfix v14.1

Fixed the TypeScript state shape mismatch in `src/App.tsx` for the YouTube player.

The player state uses `videoTitle`, while cached/search result objects use `title`. Both cache restore and initial search selection now map `title` explicitly to `videoTitle`.

The Vercel error reported for v14 is addressed by this change. A full production build could not be completed in this environment because `npm install` timed out; please confirm the Vercel build after upload.

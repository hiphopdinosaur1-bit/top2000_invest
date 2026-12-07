# v18.9.0 – Database Export Edition

## Added
- Added an administrator-only **Database-export** section.
- Added a read-only JSON export for the Firestore `genreIndexBuckets` collection and `genreIndexJobs/current`.
- Export includes bucket documents, all stored genre entries, raw MusicBrainz tags, match metadata, manual genre overrides, and indexing queue/progress/error information.
- Export filename includes the export date.

## Safety
- Export performs Firestore reads only. It does not write, delete, restart, pause, or otherwise modify indexing data.
- No Firebase credentials or service-account secrets are included.
- Existing player, market, edition, genre-indexing, and manual correction features are retained from v18.8.1.

## Verification
- TypeScript/TSX syntax checked locally. A full production build could not be run in this environment because npm package downloads were unavailable. Vercel should perform the full dependency-backed build after deployment.

# Top2000 Beleggingsspel v16.1

## Fixes
- Fixed the TypeScript TS6133 build error in the personal record shelf by removing the unused map index parameter.
- Moved the YouTube player out of the market-tab conditional. Playback now remains mounted while navigating between Overview, Nummer kopen, Deelnemers, Mijn transacties and Beheer.
- The player remains a fixed bottom overlay. The dashboard adds bottom padding while the player is open, so the final content is scrollable and is not hidden behind the overlay.
- Kept the YouTube iframe at 200x200 minimum dimensions and tightened the mobile layout.

## Deployment
Replace the repository files with the contents of this project folder and deploy through Vercel. No Firestore rules or environment-variable changes are required compared with v16.

## Build verification
The reported unused-variable error has been fixed in source. A full local production build could not be run in this environment because npm dependency installation timed out. Vercel should run `npm run build` on deployment.

# Top2000 Beleggingsspel v16.3

## Changes
- Removed the known 12,000-point test measurement from the historical wealth chart when it is the first chronological measurement. Later genuine measurements of 12,000 points remain visible; the Firestore history document is not deleted.
- Changed the participant portfolio popup from a right-side drawer to a centered modal overlay.
- Reworked the overview into a three-card carousel: portfolio positions, historical wealth chart, and group standings. Added previous/next controls and dots. This keeps the key overview information together and reduces vertical scrolling.
- Kept the personal record shelf and live-listening panel below the carousel.

## Build
- Source ZIP integrity checked.
- A local production build was not completed because `npm install --ignore-scripts --no-audit --no-fund` timed out in this environment. Verify the Vercel build after upload.

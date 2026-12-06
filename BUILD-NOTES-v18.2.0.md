# Top 2000 Beleggingsspel v18.2.0

## Playlist
- Personal YouTube playback queue, stored locally in the browser (`localStorage`).
- Add tracks from the market and personal collection.
- Remove queued tracks, reorder them, play the next queued track, or clear the queue.
- Automatically advances to the next queued track when YouTube reports that the current track ended.
- Queue remains available when the player is minimized and after page reloads on the same browser.
- Queue is personal to the browser/device; it is not a shared group playlist.

## Live participants
- Signed-in players publish online presence while the page is visible.
- Presence heartbeat is sent every 120 seconds; users are treated as online for up to 5 minutes after their last heartbeat.
- The participants page shows online players and whether they are listening to a track or which app section they are viewing.
- The live Firestore listener is only active while the Participants page is open to reduce reads.
- Test accounts are excluded from presence publication.

## Firebase action required
Publish the included `firestore.rules` in Firebase Console → Firestore Database → Rules. The `playerPresence` rule now permits the additional `page` field and rank 0 for users who are online but not listening.

## Preserved
- Based on v18.1.2.
- Existing album artwork, YouTube player, purchase/sale logic (including 90% early sale), game mode, admin controls, test-account visibility, and compact Firestore edition data remain in place.

## Validation
- TSX syntax transpilation check passed.
- Full `npm run build` was not completed in this environment because `npm install` timed out.
- Firestore rules were inspected but not run in the Firebase Emulator.

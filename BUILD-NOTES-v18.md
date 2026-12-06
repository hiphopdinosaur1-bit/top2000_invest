# Top2000 Beleggingsspel v18.0

## Changes
- Mid-year sale pays 90% of the original purchase price, rounded down to whole points.
- Each holding stores `originalPurchasePrice`, so annual revaluation does not change the early-exit payout basis.
- Admin setting `gameEnabled` independently enables/disables trading. Existing installations default to enabled. Market-open/closed remains a separate setting.
- Admin can reset one selected player: portfolio reset to 10,000 points; transactions, portfolio-history entries and presence are deleted; blocked status is cleared. Firebase Authentication account, player profile and public profile remain.
- Firestore rules enforce the 90% sale calculation and block player trading while game mode is disabled. Admin permissions are used for targeted cleanup.

## Deployment
1. Replace the repository contents with this ZIP.
2. Publish the included `firestore.rules` in Firebase Console → Firestore Database → Rules.
3. Deploy through Vercel as usual. No new environment variables are required.

## Verification
TypeScript/TSX syntax was parsed successfully. A full `npm run build` could not be completed in this environment because project dependencies could not be installed (network/package installation timed out). Firestore rules have been reviewed but not deployed or emulator-tested.

# Top 2000 Beleggingsspel v13

## UI updates
- Responsive top bar: smaller logo/season label on narrow screens and hidden secondary brand caption.
- Compact vinyl play control moved after the track title so the title receives the available row width.
- Account, password and player detail panels now open as right-side drawers; destructive sale confirmation remains a centered confirmation dialog.
- The help guide is now anchored to the question-mark control, with a mobile-friendly top-right panel.
- Track play buttons load an in-page Apple/iTunes 30-second preview when one is available. Not every Top 2000 track has a matching preview. The native audio controls are shown so playback can be started manually if browser autoplay is blocked.

## Build verification
The modified TSX source passed TypeScript transpilation/syntax parsing. A full `npm run build` could not be completed in this environment because `npm install` timed out before dependencies were installed. Run `npm install` and `npm run build` in the deployment environment before publishing.

No Firebase configuration, Firestore data, authentication logic, or game rules were intentionally changed.

# Release 21.7.30 — fixed-position overlays

- Fixed a layout regression introduced by the dashboard entrance animation.
- Removed the dashboard's transform animation because transformed ancestors create a containing block for descendants using `position: fixed`.
- The chat launcher/popup, music player dock, and other viewport-fixed controls remain anchored to the viewport while the page scrolls.
- Kept the short dashboard fade-in using opacity only; no layout or positioning behavior is changed.
- No changes to chat behavior, Firebase, player playback, or game logic.

Validation: inspected the CSS and JSX placement of the fixed chat/player elements; ZIP integrity checked. A full production build still needs confirmation by Vercel.

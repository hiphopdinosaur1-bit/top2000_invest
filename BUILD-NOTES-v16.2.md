# v16.2 — sticky player, minimize control and watermark turntable

- Player remains fixed to the bottom of the viewport while navigating app tabs.
- Added minimize/expand control. The YouTube iframe stays mounted and keeps its 200x200 minimum dimensions while minimized, so playback is not restarted by hiding/unmounting the player.
- The turntable is no longer inside a visible card. It is enlarged, partially cropped and translucent as a background watermark.
- Moved the Top 2000 logo to the lower-right corner, layered above the watermark.
- Existing YouTube iframe and video selection logic are unchanged.

Build note: a local npm install attempt timed out, so a full production build was not verified in this environment.

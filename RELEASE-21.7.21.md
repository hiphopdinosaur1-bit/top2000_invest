# Release 21.7.21

## PWA-basis en beheerdersdashboard
- Added a PWA manifest and Top 2000 app icons for home-screen installation.
- Added a conservative service worker for the static app shell and same-origin build assets only. Firebase data and API responses are not cached.
- Registered the service worker from the application entry point.
- Added an admin-only “App installeren” section with browser installation status, supported install prompt handling, and iOS/iPadOS manual installation instructions.
- Public player-facing install prompts are intentionally not enabled in this release.

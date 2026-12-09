# Release 21.7.29 — app-wide UX polish

Small visual and interaction refinements based on 21.7.28. No navigation, trading, Firebase, chat, or data-model behavior was intentionally changed.

- Added consistent short transitions for interactive controls, inputs, and links.
- Added clear keyboard focus indicators.
- Added restrained hover feedback for dashboard cards and rows on devices with a real hover pointer.
- Added a brief dashboard entrance transition.
- Added reduced-motion handling for users who request less animation.
- Kept effects limited to opacity, transform, borders, and colors; no animation libraries, timers, or continuous effects were introduced.

Validation: source-level review and ZIP integrity check. A full production build must be confirmed by the deployment environment.

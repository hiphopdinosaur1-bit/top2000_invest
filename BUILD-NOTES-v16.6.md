# v16.6 — Floating player positioning

- Player dock is raised above the bottom edge (desktop and mobile) rather than sitting flush against it.
- The dashboard reserves additional bottom space so the fixed dock does not cover the final content or controls.
- The buy/sell action remains inside the dock; on narrow screens it receives a dedicated full-width action row beneath the video.
- Short viewport heights use a reduced dock footprint and a smaller bottom offset.
- No Firebase schema or Firestore rules changes.

Validation: CSS/source change only. A full production build must be confirmed by Vercel after deployment.

# Project status

## Milestone 1 — Foundation

Implemented in this package:
- [x] Vite + React + TypeScript scaffold
- [x] Firebase client configuration via environment variables
- [x] Passwordless email-link authentication flow
- [x] Persistent browser session
- [x] Player profile keyed by Firebase UID
- [x] Firestore security rules baseline
- [x] Top 2000 2025 dataset (2,000 rows)
- [x] Responsive dark Top 2000 / investment-inspired dashboard shell
- [ ] Configure Firebase values in Vercel
- [ ] Add Vercel domain to Firebase Authentication authorized domains
- [ ] Publish `firestore.rules`
- [ ] Verify first registration and login on a second device

## Milestone 2 — Market

- Search/filter all 2,000 songs
- Buy one copy of each song per player per edition
- Price = 2001 - previous-year rank
- Enforce available balance and market open/closed state
- Server-side trusted transaction processing (no client-side balance editing)

## Milestone 3 — Multiplayer

- Friends leaderboard
- Personal wealth chart and annual history
- Group performance comparison

## Milestone 4 — Admin

- Admin role via Firebase custom claim
- Excel upload and validation
- Automatic matching with manual review for ambiguous matches
- Preview before settlement

## Milestone 5 — Annual cycle

- Close market on configurable date/time
- Settle positions against new ranking
- Dropped songs become worth zero
- Carry portfolio value into next year's available capital
- Preserve immutable annual history

## Milestone 6 — Polish and testing

- Responsive and accessibility review
- Multi-user concurrency tests
- Security rules tests
- Error states, audit log and backup/export

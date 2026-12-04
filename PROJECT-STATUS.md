# Projectstatus — Top 2000 Beleggingsspel

## Versie 8
- Officieel Top 2000-logo in de header.
- Accentkleur omgezet naar rood passend bij het officiële logo.
- Verkoopvalidatie in Firestore aangescherpt: de positie moet daadwerkelijk verdwijnen en het saldo moet exact met de verkoopprijs stijgen.
- Verkoop en transactielog blijven één atomaire Firestore-transactie.
- Beheer-tab altijd zichtbaar; niet-beheerders zien een UID-gebaseerde installatie-uitleg in plaats van beheeracties.
- Fase 4 Excel-import: 2.000 regels valideren, exact matchen op titel/artiest, handmatige correcties, dubbele vorige-noteringkoppelingen blokkeren, concepteditie opslaan.

## Nog te doen
- Fase 5: jaarlijkse herwaardering en activering van een concepteditie.
- Historische vermogens- en rendementsgrafieken na de eerste herwaardering.
- Volledige productiebuild en praktijktest met de echte Firebase-configuratie.

## Firebase beheerder
Maak `admins/{Firebase Auth UID}` handmatig aan in Firestore. Het document moet een veld `enabled: true` bevatten. De app verleent nooit zelf admin-rechten.


## v8.3 test build (2024 → 2025)
- Baseline dataset switched to the official 2024 Top 2000 workbook (2,000 rows).
- Excel import matches against the currently active edition; imported editions remain drafts until reviewed.
- Admin can run an explicit annual rollover: archive each portfolio, remap holdings by previous rank, apply the new rank-based value, drop unmatched holdings to zero by removing them from the active portfolio, activate the new edition, and leave the market closed.
- Per-player transaction history added.
- First-login rules guide added, with a help button to reopen it.
- UI transitions and reduced-motion support added.
- Firestore rules extended for owner/admin access to archived portfolio snapshots.
- Important test note: portfolios created under v8.2 used the 2025 rank list. Use fresh test accounts or reset test portfolios before testing the 2024 baseline.

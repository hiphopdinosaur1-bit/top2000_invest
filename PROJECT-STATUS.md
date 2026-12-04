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

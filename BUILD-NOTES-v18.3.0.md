# v18.3.0 — Badgesysteem eerste implementatie

## Basis
- Nieuwe Badges-tab in de hoofdnavigatie.
- Catalogus met 100 badges, verdeeld over 10 categorieën.
- Vijf zeldzaamheidsniveaus en vier badge-soorten (dynamisch, permanent, jaarlijks, geheim).
- Badgescherm toont verdiende en nog te behalen badges, criteria en voortgang.
- Eerste voorwaarden worden lokaal berekend uit de eigen portefeuille en de maximaal 100 meest recente transacties.
- Geen extra Firestore-collecties, listeners, reads of writes toegevoegd; geen wijziging aan Firestore rules nodig.
- Badges geven geen spelpunten.

## Belangrijke beperking van deze eerste versie
De 100 badges zijn opgenomen in de catalogus, maar nog niet alle voorwaarden zijn geautomatiseerd. De eerste groep collectie-, artiesten-, handels- en enkele portefeuillebadges wordt berekend. Jaarlijkse, sociale, historische en wildcardbadges blijven vergrendeld totdat de app de benodigde betrouwbare gegevens heeft (volledige transactiehistorie, editiehistorie, weekstanden en wildcardresultaten). De UI zegt dit ook expliciet.

## Ontwerp
De eerste versie gebruikt een medailloncomponent met eigen nummer, symbool, kleurtoon en rarity-styling. Dit is een functionele visuele basis, nog niet de uiteindelijke 100 unieke illustraties. Die artworkronde volgt afzonderlijk zodat badges daadwerkelijk eigen silhouetten en composities kunnen krijgen.

## Techniek
- Nieuwe module: `src/lib/badges.ts`
- UI: `src/App.tsx`
- Styling: `src/styles.css`
- Gebaseerd op v18.2.1.
- Geen wijzigingen aan Firebase schema of security rules.

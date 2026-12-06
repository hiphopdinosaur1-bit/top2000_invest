# v17 – Firestore zuiniger maken

## Wat is aangepast
- Verwijderd: permanente realtime listeners op alle `publicProfiles` en alle `portfolios` voor iedere speler.
- Groepsranglijst wordt eenmalig opgehaald en 60 seconden lokaal gecachet. Deelnemerspagina heeft een handmatige Ververs-knop. Na eigen koop/verkoop wordt de ranglijst direct opnieuw opgehaald.
- Actieve editie gebruikt voortaan `trackChunks`: 20 documenten met elk 100 nummers in plaats van 2.000 losse documenten.
- Nieuwe Excel-imports schrijven alleen de 20 chunks.
- Jaarovergang leest chunks; oudere edities blijven ondersteund via een fallback naar de oude `tracks`-subcollectie.
- Actieve editie wordt lokaal 7 dagen gecachet. Oudere bestaande editie kan eenmalig door de admin worden gemigreerd via Beheer → Database-optimalisatie → Optimaliseer actieve editie. De migratie schrijft eerst alle chunks en verwijdert daarna pas de oude documenten.
- Eigen transactielog beperkt de query tot maximaal 100 documenten, nieuwste eerst.
- Admin transactielog beperkt tot 30 documenten, nieuwste eerst.
- Firestore-regels uitgebreid zodat `trackChunks` voor ingelogde spelers leesbaar is en alleen admins kan schrijven.

## Firestore-regels
Publiceer de meegeleverde `firestore.rules` in Firebase Console → Firestore Database → Rules. Zonder deze wijziging kunnen spelers de nieuwe trackChunks niet lezen en admins ze niet schrijven.

## Opmerkingen
- Groepsranglijst is niet meer realtime; verversen kan handmatig. Live luisterstatus blijft realtime.
- Eigen profiel, eigen portefeuille, eigen transacties en spelinstellingen blijven realtime.
- Bestaande editiegegevens blijven werken. Voor de actieve oude editie is een eenmalige admin-migratie beschikbaar.
- De code is syntax-gecontroleerd met TypeScript transpilation. Een volledige `npm run build` kon niet worden uitgevoerd omdat `npm install` in deze omgeving time-outte.
- `firestore.indexes.json` bevat de samengestelde index voor het persoonlijke transactielog. Als Firestore bij het openen van Mijn transacties een indexfout meldt, gebruik de meegeleverde indexconfiguratie of klik op de index-aanmaaklink in de foutmelding.

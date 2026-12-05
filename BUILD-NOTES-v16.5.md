# Top2000 Beleggingsspel v16.5

## Wat is aangepast
- Player-dock opnieuw ingedeeld. De koop/verkoopknop staat nu in een eigen kolom op desktop en op een aparte rij onder de speler op smalle schermen. De dock staat iets hoger boven de onderrand.
- Oude succesvolle albumhoezen uit eerdere versies (`top2000-art-*`) worden eerst hergebruikt. Daarmee gaan bestaande goede resultaten niet verloren door een nieuwe cacheversie.
- iTunes blijft de eerste zoekbron. Resultaten worden gerangschikt op overeenkomst van titel en artiest; Deezer en MusicBrainz/Cover Art Archive zijn alleen fallbacks.
- Een geweigerde Firestore-actie geeft nu een gerichtere melding. Live luisterstatus is optioneel en veroorzaakt niet langer een algemene foutmelding wanneer de bijbehorende regels nog niet zijn gepubliceerd.

## Belangrijk: Firestore-regels publiceren
De app kan niet zelf de beveiligingsregels in Firebase publiceren. Als je na het deployen nog de permissiemelding krijgt, moet je dit één keer doen:
1. Open Firebase Console en kies project `top2000-beleggingsspel`.
2. Ga naar **Firestore Database → Rules**.
3. Open in deze projectmap het bestand `firestore.rules`.
4. Vervang de inhoud van het Rules-venster door de volledige inhoud van dat bestand.
5. Klik **Publish**.

Publiceer niet alleen een klein stukje of een losse regel; gebruik het volledige bestand. Dit geeft ingelogde spelers toegang tot de publieke profielen, portfolio-overzichten en optionele live luisterstatus, terwijl transacties en beheeracties afgeschermd blijven.

## Albumhoezen
De app hergebruikt eerst eerder opgeslagen iTunes-resultaten. De browsercache van bestaande bezoekers blijft dus bruikbaar. Nieuwe resultaten worden lokaal gecachet onder `top2000-art-v3-*`. Een lege of onjuiste oude v2-cache wordt niet meer gebruikt.

## Installatie
Vervang in GitHub de bestanden door de inhoud van de map `top2000-invest-app` en laat Vercel opnieuw deployen. Firebase Rules moeten apart worden gepubliceerd volgens de stappen hierboven.

## Validatie
De TypeScript/TSX-syntax is gecontroleerd met de lokaal beschikbare TypeScript-transpiler. Een volledige `npm run build` kon niet worden uitgevoerd omdat `npm install` in deze omgeving time-out gaf.

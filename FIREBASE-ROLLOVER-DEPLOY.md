# Firebase-uitrol voor Ultra Failsafe jaarovergang (v21.7.46)

De nieuwe jaarovergang maakt gebruik van een afgeschermde Firestore-collectie `rolloverOperations` voor back-ups en herstelregistraties. Publiceer daarom eerst de meegeleverde `firestore.rules`.

## Via Firebase Console

1. Open Firebase Console → project `top2000-beleggingsspel` → Firestore Database → Rules.
2. Vervang de gepubliceerde regels door de volledige inhoud van `firestore.rules` uit deze release.
3. Controleer dat de regels onderaan de admin-only regel voor `rolloverOperations` bevatten.
4. Klik op **Publish** en wacht tot Firebase de publicatie bevestigt.
5. Open daarna de nieuwe websiteversie en voer in Beheer → Edities eerst opnieuw de volledige veiligheidscontrole uit.

## Via Firebase CLI

1. Kopieer `.firebaserc.example` naar `.firebaserc`.
2. Voer `firebase login` uit als dat nog niet is gedaan.
3. Voer vanuit de projectmap `firebase deploy --only firestore:rules` uit.

Er zijn voor deze update geen nieuwe Firestore-indexen nodig. De bestaande `firestore.indexes.json` blijft ongewijzigd.

**Belangrijk:** start de jaarovergang niet voordat de nieuwe Firestore-regels gepubliceerd zijn. Als de regels niet beschikbaar zijn, hoort de nieuwe versie de back-upcontrole te laten mislukken voordat portefeuilles worden aangepast.

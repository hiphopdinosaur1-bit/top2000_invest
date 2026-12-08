# Top2000 Beleggingsspel v21.7.3

## Besloten testchat
- Nieuwe privéchatmodule uitsluitend voor beheerders en expliciet gemarkeerde testaccounts.
- Beheerders openen de chat via Beheer → Café · testchat.
- Testaccounts openen de besloten testchat via de bestaande Beheer-navigatie; zij krijgen geen beheerdersrechten.
- Chatberichten en typstatussen staan in afzonderlijke Firestore-collecties met Security Rules die alleen admins en testaccounts toelaten.
- Laatste 50 berichten worden realtime geladen; maximaal 500 tekens per bericht.
- Beheerders kunnen testberichten verwijderen.
- Geen openbare chatknop, geen publieke chatcollectie en geen automatische publicatie van testberichten.

## Deploy-opmerking
Publiceer `firestore.rules` samen met de applicatie (`firebase deploy --only firestore:rules`). Zonder deze regels is de besloten testchat niet bruikbaar.

## Validatie
ZIP-integriteit wordt apart gecontroleerd. Een volledige applicatiebuild is alleen bevestigd als `npm run build` succesvol is uitgevoerd.

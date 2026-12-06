Top 2000 Beleggingsspel v18.2.0

Nieuwe functies:
- Persoonlijke YouTube-wachtrij: nummers toevoegen vanuit Nummer kopen en Mijn platenkast.
- Wachtrij beheren: volgorde wijzigen, verwijderen, volgende afspelen en leegmaken.
- Automatisch doorspelen naar het volgende nummer in de wachtrij.
- Wachtrij blijft lokaal bewaard in dezelfde browser.
- Live deelnemersoverzicht op de pagina Deelnemers.
- Online status, luisterstatus en huidige app-onderdeel zichtbaar.
- Presence heartbeat elke 120 seconden; na 5 minuten zonder heartbeat wordt iemand als offline beschouwd.
- Live Firestore-listener wordt alleen actief op de pagina Deelnemers om databasegebruik te beperken.
- Testaccounts worden uitgesloten van de live-status.

BELANGRIJK: publiceer de meegeleverde firestore.rules in Firebase Console → Firestore Database → Rules.

De playlist is persoonlijk per browser/apparaat en niet gedeeld tussen spelers.
De bestaande Firebase/Vercel Environment Variables blijven ongewijzigd.
Zie BUILD-NOTES-v18.2.0.md voor details en validatiebeperkingen.

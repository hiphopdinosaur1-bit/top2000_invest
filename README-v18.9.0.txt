TOP 2000 BELEGGINGSSPEL – v18.9.0
DATABASE EXPORT EDITION

Deze versie is gebaseerd op de werkende v18.8.1.

Nieuwe functie:
- Beheerdersdashboard > Database-export
- Download één JSON-bestand met de genre-indexbuckets en de huidige indexeringsstatus.
- De export is uitsluitend-lezen en wijzigt niets in Firestore.

Deploy zoals gebruikelijk via GitHub en Vercel. Na deployment: open Beheer > Database-export en klik op Download JSON-export. Upload het gedownloade JSON-bestand daarna in de chat.

Let op: er is in deze omgeving geen volledige npm/Vite-build uitgevoerd, omdat npm registry niet bereikbaar was. Laat Vercel de productiebuild uitvoeren en controleer die voordat je de versie als live beschouwt.

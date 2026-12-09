# Release 21.7.24

## Leesstatus belangrijke mededelingen
- Het chatlampje wordt oranje wanneer er voor de ingelogde speler een belangrijke mededeling ongelezen is.
- Zodra de chat geopend is en de berichten geladen zijn, wordt de nieuwste belangrijke mededeling voor die speler als gelezen opgeslagen.
- De leesstatus staat per spelersaccount in Firestore en werkt daardoor ook op andere apparaten.
- Nieuwe belangrijke mededelingen maken het lampje opnieuw oranje; na het openen van de chat wordt het weer blauw.
- De bestaande berichten en chatopmaak blijven behouden.

## Firestore-regels
- De speler kan uitsluitend de eigen leesstatus lezen en bijwerken.

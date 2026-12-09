# Release 21.7.27

## Communitychat statuslampje
- De query voor belangrijke mededelingen filtert nu uitsluitend op `isImportant`.
- De nieuwste belangrijke mededeling wordt client-side bepaald op basis van `createdAt`.
- Hiermee is geen samengestelde Firestore-index voor `isImportant` + `createdAt` meer nodig.
- De persoonlijke leesstatus en de kleurregels blijven ongewijzigd: oranje bij een ongelezen belangrijke mededeling, blauw nadat de nieuwste belangrijke mededeling in de geopende chat is geladen en als gelezen opgeslagen.

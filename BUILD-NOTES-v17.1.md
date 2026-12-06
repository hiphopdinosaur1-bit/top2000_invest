# v17.1 – deelnemers, live luisteren en testaccounts

- Verplaatst de live luisterlijst van het persoonlijke overzicht naar Deelnemers.
- Toont een compacte live-luisterstrook boven de Top 2000-markt.
- Admin kan spelers markeren als testaccount en weer zichtbaar maken.
- Testaccounts blijven bestaan met hun portfolio en transacties, maar worden uitgesloten van publieke deelnemers/ranglijst en marktbezit-avatars (via standings).
- Testaccount luisterstatus wordt verwijderd bij markeren; de client controleert de publieke profielvlag voordat hij een presence-document schrijft.
- Admin-transactielog verbergt transacties van testaccounts.

## Firestore rules
Publiceer de meegeleverde firestore.rules. Admin mag in publicProfiles uitsluitend `isTestAccount` en `updatedAt` wijzigen. Een eigenaar kan bij profielcreatie geen testaccount-vlag aanzetten.

# Release 21.7.25

## Top 2000 Café — leesindicator belangrijke mededelingen

- Het aparte rode bolletje voor algemene ongelezen chatberichten is verwijderd.
- Het bestaande statuslampje is de enige indicator: oranje bij een ongelezen belangrijke mededeling, blauw zodra de belangrijkste mededeling daadwerkelijk in het geopende chatvenster is geladen en als gelezen is opgeslagen.
- De oranje status blijft zichtbaar zolang de mededeling nog niet als gelezen is geregistreerd, ook tijdens het openen van de chat.
- Leesstatus blijft per spelersaccount opgeslagen in Firestore. Een nieuwe belangrijke mededeling maakt de status voor spelers die deze nog niet hebben gelezen opnieuw oranje.

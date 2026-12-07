# Projectstatus – Top 2000 Beleggingsspel

## v19.2.0 – buildfix en doorlopende markt (7 december 2026)
- TypeScript-prognosegrafiek hersteld met expliciet chart-punt type.
- Markt blijft gedurende alle seizoenen open zolang het spel actief is.
- Afzonderlijke beheerderinstellingen voor spel aan/uit en opstartfase.
- Tijdens opstartfase geldt 100% van de basisprijs, zonder toeslag.
- Na de opstartfase kiest de kalender (dec–jan, feb, mrt–nov) het aankooppercentage; beheerder kan periode overrulen.
- Aankooppercentages zijn per periode instelbaar. Standaard staan ze op 100%, omdat concrete toeslagpercentages nog niet zijn vastgesteld.
- Firestore controleert server-side de prijsberekening, het toegepaste percentage, de 25-positieslimiet en de oorspronkelijke aankoopprijs.
- De bestaande verkoopregel van 90% van de werkelijk betaalde oorspronkelijke aankoopprijs blijft behouden.
- Genre-index, handmatige correcties, MusicBrainz-gegevens en historische prognosebron blijven ongewijzigd.
- Zie `BUILD-NOTES-v19.2.0.md` voor implementatie, deploy en validatiebeperkingen.

## v19.1.0 – Jaargang 1
Zie `BUILD-NOTES-v19.1.0.md`. De seizoensafsluiting uit deze release is vervangen door de doorlopende markt in v19.2.0.

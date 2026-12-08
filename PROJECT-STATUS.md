# Projectstatus – Top 2000 Beleggingsspel

## v20.2.1 – buildfix vragenbank (8 december 2026)
- Vercel-buildfout TS6133 opgelost: ongebruikte `NPO_HISTORY`-declaratie verwijderd.
- Geen functionele wijzigingen ten opzichte van v20.2.0.
- Volledige productiebuild nog door Vercel te bevestigen.

## v20.2.0 – uitgebreide privévragenbank (8 december 2026)
- Beheer → Vragenbank bevat nu een importvoorraad van 154 conceptvragen: 12 eerdere vragen plus 142 nieuwe.
- Nieuwe vragen zijn afgeleid van de actuele NPO-FAQ, de officiële hofleveranciersstatistieken 2025 en het historische projectoverzicht 1999–2025.
- Iedere vraag heeft vier unieke opties, één correct antwoord, uitleg, categorie, moeilijkheid, geldigheidsbereik en bronlink.
- De releasevalidator controleert 125 historische antwoorden rechtstreeks tegen de geïmporteerde dataset; titelbotsingen zijn verduidelijkt met artiest of opnamejaar.
- Import gebruikt een Firestore-batch en slaat reeds bestaande vraagteksten over.
- De `questionBank`-collectie blijft uitsluitend toegankelijk voor ingeschakelde beheerders. Er is nog geen spelerweergave, publicatie of wekelijkse challenge.
- `npm run validate:release` controleert nu ook aantallen, volledigheid, bronlinks, status en unieke antwoorden van de nieuwe vragen.
- Zie `BUILD-NOTES-v20.2.1.md` voor de buildfix en `BUILD-NOTES-v20.2.0.md` voor de vragenbankuitbreiding.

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


## v19.2.2 – automatische genre-fallback
- MusicBrainz blijft de primaire bron; TheAudioDB is de automatische trackniveau-fallback.
- De TheAudioDB-lookup gebruikt waar mogelijk de MusicBrainz-recording-ID en anders een exacte titel-/artiestmatch.
- Nieuwe Excel-edities starten automatisch de genre-indexering na opslaan als concept.
- Bestaande records zonder bruikbaar genre kunnen via de fallback-only wachtrij worden aangevuld zonder MusicBrainz opnieuw te doorlopen.
- Zie `BUILD-NOTES-v19.2.2.md`.


## v19.3.0 – Externe muziektrends
- Prognose uitgebreid met een externe trendlaag op basis van Apple Music NL, Deezer Global en Google Trends NL.
- Beheerder kan de bronnen handmatig verversen; de uitkomst wordt per editie opgeslagen in Firestore en gedeeld met ingelogde spelers.
- Scores vergelijken opeenvolgende metingen om momentum zichtbaar te maken.
- Externe chartposities worden bewust nog niet naar Top 2000-rang omgezet; eerst zijn meerdere meetmomenten en een backtest nodig.
- Zie `BUILD-NOTES-v19.3.0.md` voor bronbeperkingen, Firestore-regels en validatiestatus.


## v20.0.0 – Prognosevalidatie en betere muziektrends
- Walk-forward backtest toegevoegd voor 2016–2025; vergelijkt laatste bekende positie, vijfjaarsregressie en volledige historische regressie.
- Testresultaten tonen dat de laatste bekende positie in de meegeleverde dataset de beste benchmark is; prognoses blijven indicaties en de test voorspelt nog geen uitstroom/instroom.
- Chartscore herzien naar Apple Music 50% + Deezer 50%; Google Trends is alleen context.
- V1-trendsnapshots blijven leesbaar, maar worden niet met V2-scores vergeleken.
- `npm run validate:release` toegevoegd.
- Zie `BUILD-NOTES-v20.0.0.md` voor testresultaten en beperkingen.

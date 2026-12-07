# Top 2000 Beleggingsspel v19.1.0 – Jaargang 1

Deze release bouwt voort op de werkende v19.0.1-genrebeheerpatch. De genre-index, MusicBrainz-correcties en read-only database-export blijven behouden. De release voegt een eerste samenhangende Jaargang-1-laag toe voor portfoliostrategie, seizoenshandel, historische prognoses en onboarding.

## 1. Portfolio: maximaal 25 nummers

- Een deelnemer kan maximaal 25 verschillende nummers tegelijk bezitten.
- De controle zit zowel in `buyTrack()` als in `firestore.rules`, zodat de grens niet alleen een interfacebeperking is.
- Een bestaand portfolio met meer dan 25 posities wordt niet automatisch aangepast of leeggemaakt. De deelnemer kan bestaande posities verkopen; nieuwe aankopen zijn pas mogelijk zodra het portfolio onder de limiet zit.
- De limiet wordt getoond in de markt, platenkast en prognosepagina.

## 2. Automatische seizoenskalender met beheerderoverride

De kalender gebruikt UTC-maanden, zodat de client en Firestore-regels rond maandwisselingen dezelfde grens hanteren.

| Maanden | Fase | Handel |
|---|---|---|
| December–januari | Actief seizoen | Open |
| Februari | Laatste handelsmaand | Open |
| Maart–november | Off-season | Gesloten |

In **Beheer → Spel & markt** kan een beheerder kiezen uit:

- **Automatische kalender** – volgt de maanden hierboven.
- **Handmatig openen** – opent buiten de kalender om.
- **Handmatig sluiten** – sluit ook tijdens het actieve seizoen.

De bestaande centrale instelling om de spelmodus volledig uit te schakelen blijft bestaan. Er zijn geen nieuwe onderhoudskosten, puntenstraffen of toeslagen toegevoegd: die spelregels waren nog niet definitief vastgesteld. De bestaande verkoopregel blijft 90% van de oorspronkelijke aankoopprijs.

**Let op:** Firestore-beveiligingsregels worden niet door een Vercel-deployment gepubliceerd. Publiceer na de code-deployment ook de meegeleverde `firestore.rules` via Firebase Console → Firestore Database → Rules → Publish. Zonder die stap kan de interface de marktstatus tonen, maar blijft de oude serverregel bepalend.

## 3. Prognosetool

De nieuwe **Prognose**-tab combineert twee aparte lineaire trendberekeningen:

- **Volledige historie:** alle beschikbare Top 2000-noteringen vanaf 1999 tot en met de actieve editie.
- **Recente trend:** de laatste vijf kalenderjaren tot en met de actieve editie.

Per nummer worden onder meer de indicatieve doelpositie, richting, aantal waarnemingen, indicatieve bandbreedte, historische piek en recente aanwezigheid getoond. De portefeuille krijgt een samenvatting en een tabel per positie. Een geselecteerd nummer heeft een historische koersgrafiek.

### Databron en dekking

De bron is `251225-top-2000-database-2025.xlsx`, tabblad `Totaaloverzicht`. De app bevat 4.925 regels en 27 jaargangen (1999–2025). Op de ingebouwde Top 2000-lijst van 2025 zijn 1.612 van de 2.000 nummers exact gekoppeld op genormaliseerde titel én artiest. Voor 388 nummers ontbreekt die exacte combinatie; voor die nummers gebruikt de prognose alleen de ranghistorie die bij de actieve editie zelf beschikbaar is.

Ontbrekende jaargangen gelden als afwezigheid en worden niet als positie 2.001 ingevuld. De prognose is een eenvoudige statistische trendindicatie, geen gegarandeerde voorspelling. De bandbreedte is indicatief en geen formeel betrouwbaarheidsinterval. De tool maakt expliciet zichtbaar wanneer een nummer niet exact in de historische bron is teruggevonden.

## 4. Introductie en speluitleg

- De introductie bestaat uit vijf stappen en wordt bij de eerste login na deze release getoond.
- De uitleg blijft altijd bereikbaar via de helpknop en het accountmenu.
- **Beheer → Intro preview** toont dezelfde pagina’s zonder de leesstatus van het beheerdersaccount te veranderen.
- De uitleg beschrijft de bestaande 90%-verkoopregel, 25-positieslimiet, seizoenskalender en prognose.
- De gebruiker kan de website ook als muziekspeler gebruiken zonder actief aan het beleggingsspel mee te doen.
- Contactadres voor ideeën en opmerkingen: `roykienhuis@hotmail.com`.
- De vraagbank wordt aangekondigd als ontwikkeling voor een volgende release; de quiz, puntenbeloningen en wekelijkse ranglijst zitten nog niet in deze release.

## 5. Deelnemers en badges

Badgekaarten tonen nu bij aanwijzen of toetsenbordfocus het vereiste criterium. Als de badge op basis van specifieke nummers is behaald en de badge-engine die nummers teruggeeft, worden ook de bijdragende nummers getoond. De criteria en berekeningen zelf zijn niet gewijzigd.

## 6. Muziekspeler

Op desktop zijn de draaitafel als achtergrond-watermark en het Top 2000-logo zichtbaarder gemaakt en aan de rechterkant van de player geplaatst. De bestaande transport-, wachtrij-, koop/verkoop-, minimaliseer- en sluitknoppen blijven boven de watermarklaag bedienbaar. Op smallere schermen blijft de watermark verborgen om de bediening niet te blokkeren.

## 7. Genrebeheer blijft behouden

Alles uit v19.0.1 blijft beschikbaar:

- Filteren op ontbrekende indexrecords, onbekend genre, technische fouten, geen match en lage matchscore.
- Per nummer maximaal vier genres kiezen uit een vaste gecontroleerde lijst.
- Een alternatieve MusicBrainz-opname zoeken, kiezen of afkeuren.
- Fouten/no-match opnieuw proberen zonder handmatige correcties te overschrijven.
- Ruwe MusicBrainz-tags centraal naar vaste genres mappen of negeren.
- Een read-only JSON-export van genregegevens, handmatige correcties, tagkoppelingen en indexeringsstatus.

De nieuwe release start geen nieuwe MusicBrainz-indexering en schrijft niet automatisch naar de bestaande genre-index.

## 8. Bouwen en publiceren

1. Pak de ZIP uit.
2. Upload de **inhoud** van de map naar de bestaande GitHub-repository die met Vercel is gekoppeld. Upload niet een extra bovenliggende map.
3. Commit de bestanden en controleer de Vercel-build (`npm run build`).
4. Open Firebase Console → Firestore Database → Rules, vervang de regels door `firestore.rules` uit deze release en klik op **Publish**.
5. Log in als beheerder. Controleer **Beheer → Spel & markt** en laat de seizoensregeling op **Automatische kalender** staan wanneer de kalender de gewenste werking moet bepalen.
6. Controleer de nieuwe **Prognose**-tab en open **Beheer → Intro preview**.

## 9. Validatie en bekende beperkingen

- JSON-brondata: gecontroleerd op parsebaarheid, 27 jaargangen, 4.925 historische regels en 2.000 actieve lijstnummers.
- Historische sleutelmatch: 1.612 exacte titel-en-artiestmatches; 388 actieve nummers hebben geen exacte bronmatch.
- TypeScript/TSX-syntaxcontrole: 18 bestanden gecontroleerd, 0 parserfouten.
- Losse strenge TypeScript-check van de onafhankelijke kernmodules `forecast.ts`, `seasons.ts` en `types.ts`: geslaagd.
- Runtimeproeven met echte nummers: Bohemian Rhapsody, Roller Coaster, Laat Me en Run Like Hell; jaardetectie uit `Top 2000 – 2025`, exacte matchdekking (1.612/2.000) en kalendermaanden januari, februari, maart, november en december: geslaagd.
- De volledige `npm run build` kon in deze omgeving niet worden uitgevoerd: de npm-package registry reageerde niet tijdens het installeren van dependencies. De Vercel-build moet de volledige app-typecheck en Vite-build nog bevestigen.
- De Firebase Rules zijn bijgewerkt in de bronmap, maar moeten handmatig worden gepubliceerd via Firebase Console.
- De wekelijkse vraagbank, nieuwe bonus-/strafpunten, onderhoudskosten en eventuele hogere handelskosten zijn niet geïmplementeerd.

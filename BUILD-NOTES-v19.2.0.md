# Top 2000 Beleggingsspel v19.2.0 – buildfix en doorlopende markt

Deze release bouwt voort op v19.1.0 en behoudt de genre-index, handmatige MusicBrainz-correcties, prognosedata, onboarding, speler en bestaande portfolio's. Er wordt geen genre-indexering gestart en er worden geen bestaande posities of transactiegegevens aangepast.

## 1. Buildfout opgelost

De TypeScript-fout in `src/components/ForecastPanel.tsx` is opgelost door de grafiekpunten een expliciet type te geven waarin ontbrekende waarden `undefined` mogen zijn. Dit voorkomt de fout waarbij een `number | undefined` aan een verplicht `number`-veld werd toegewezen.

## 2. Spel actief / opstartfase

In **Beheer → Spel & markt** zijn de hoofdschakelaar en de opstartfase gescheiden:

- **Spel actief** bepaalt of deelnemers mogen kopen en verkopen. Bij uitschakelen blijven muziek luisteren en portfolio's bekijken beschikbaar.
- **Opstartfase actief** zorgt ervoor dat alle aankopen tegen exact 100% van de basisprijs plaatsvinden. Er geldt dan geen seizoentoeslag.
- De opstartfase kan door de beheerder worden beëindigd of opnieuw worden geopend.

De standaardwaarde voor `startupPhaseEnabled` is `true`. Bestaande installaties vallen daardoor bij de eerste keer laden automatisch in de vrije opstartfase, tenzij een beheerder deze instelling expliciet uitschakelt.

## 3. De markt blijft het hele jaar open

De seizoenskalender sluit de markt niet meer. Zolang **Spel actief** aanstaat, blijven aankopen en verkopen beschikbaar.

| Periode | Automatische prijsfase |
|---|---|
| December – januari | Actief seizoen |
| Februari | Laatste handelsmaand |
| Maart – november | Buiten seizoen |

Na de opstartfase bepaalt deze kalender alleen welk aankooppercentage wordt toegepast. De beheerder kan de prijsfase handmatig overrulen zonder de markt te sluiten.

## 4. Aankooppercentages

Onder **Beheer → Spel & markt → Aankooppercentages per periode** stelt de beheerder afzonderlijk percentages in voor de drie perioden.

- 100% betekent de normale basisprijs.
- Een hoger percentage verhoogt de aankoopprijs.
- Het instelbare bereik is 100% tot en met 500%, in hele percentages.
- De berekening is `afgeronde basisprijs × percentage / 100`, waarbij de basisprijs `2.001 − notering` is.
- De app toont de actuele prijs en het toegepaste percentage.
- De prijs wordt opnieuw berekend binnen de Firestore-transactie. De Firestore-regels controleren het percentage, de prijs, de basisprijs en de opgeslagen oorspronkelijke aankoopprijs.

**Belangrijk:** er zijn nog geen concrete toeslagpercentages afgesproken. Daarom staan alle drie standaard op 100%. Na het beëindigen van de opstartfase is er dus pas een hogere prijs zodra de beheerder de gewenste percentages heeft ingesteld. Er zijn geen percentages of boetes door deze release verzonnen.

## 5. Bestaande spelregels behouden

- Maximaal 25 gelijktijdige posities blijft gelden.
- Verkoop blijft 90% van de oorspronkelijke werkelijk betaalde aankoopprijs opleveren.
- De bestaande portfolio's en transacties worden niet automatisch herschreven.
- Nieuwe aankopen registreren zowel de basisprijs als het betaalde percentage en de werkelijk betaalde prijs.
- De markt- en portfoliowaarden gebruiken de werkelijk betaalde aankoopprijs.

## 6. Firestore publiceren

De Vercel-deployment publiceert de Firestore-regels niet. Publiceer daarom ook het meegeleverde bestand `firestore.rules` via:

**Firebase Console → Firestore Database → Rules → plak de inhoud van `firestore.rules` → Publish.**

Dit is noodzakelijk omdat de serverregels de volledige spelstatus en seizoensprijs controleren. Alleen de frontend deployen is niet voldoende.

## 7. Validatie en bekende beperking

Uitgevoerd in deze werkomgeving:

- TypeScript-/TSX-syntaxcontrole: 16 bestanden, 0 syntaxfouten.
- Afzonderlijke strikte TypeScript-compilatie van `src/lib/seasons.ts` geslaagd.
- Negen gerichte tests voor seizoensfasen, overrides, opstartfase, percentages, afronding en ongeldige invoer geslaagd.
- ZIP-integriteit wordt gecontroleerd bij het maken van het releasepakket.

De volledige `npm run build` is hier niet bevestigd: het installeren van de projectafhankelijkheden liep vast op een npm-time-out. De eerste volledige productiebuild moet daarom na upload door Vercel worden bevestigd. De Firebase Rules-compiler was hier ook niet beschikbaar; publiceer de regels in Firebase Console en controleer daar of ze worden geaccepteerd voordat deelnemers weer handelen.

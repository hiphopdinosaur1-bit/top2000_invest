# Top 2000 Beleggingsspel v21.4.1

## Buildfix
- Opgelost: TypeScript kon de nullable Firestore-referentie niet narrowen binnen de geneste transactie-verplaatsingscallback tijdens de jaarlijkse portfolio-rollover. De rollover gebruikt nu een lokaal vastgelegde, gecontroleerde Firestore-referentie.
- Geen functionele wijziging aan de jaarovergang of het archiveringsproces.

## Deployment
- Vervangt v21.4.0.
- Publiceer `firestore.rules` alleen opnieuw wanneer deze in deze release gewijzigd zijn; controleer de bestaande Vercel Firebase-omgevingsvariabelen voor de Quiz-API.
- Voer `npm run build` uit voor deployment.

# Projectstatus – Top 2000 Beleggingsspel

Actuele bronrelease: **v21.5.0** (opgebouwd uit v21.4.2).

## v21.5.0 – wildcards, quizbeheer en vraagrandomizer
- Wildcard-inbox collection-group beveiligingsregel toegevoegd voor beheerders.
- Quiz standaard uit; beheer kan deze activeren via Spel & markt.
- Quizknop niet zichtbaar op de kooppagina; geen quizserververzoeken zolang uitgeschakeld.
- Persoonlijke weekvraag per speler; create-only claims voorkomen dubbele weekvragen zolang de goedgekeurde pool dit toelaat.
- Recente beantwoorde vragen worden per speler bijgehouden om herhaling te beperken.
- Cryptografische randomisatie van vraagselectie en antwoordvolgorde.
- Verhalende introductie per quizvraag toegevoegd.
- 15 nieuwe regionale/story-vragen voor Rijssen, Wierden, Enschede en Overijssel als concepten toegevoegd.
- Editiegenerator uitgebreid naar 24 verspreide posities door de volledige lijst.

## Belangrijke deploymentstappen
1. Publiceer `firestore.rules` in Firebase Console.
2. Controleer of `admins/{jouw UID}` bestaat met `enabled: true`.
3. Stel de drie Vercel-variabelen in voordat je de quiz activeert.
4. Importeer en controleer de nieuwe conceptvragen in Beheer → Vragenbank.

## Eerdere release
- v21.4.2: jaarlijkse rollover behoudt cash en posities; herwaardeert op de nieuwe notering; uitvallers worden €0; december/januari kosteloos handelen.

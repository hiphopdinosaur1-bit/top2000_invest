# Login instellen en bestaande accounts behouden

## Firebase Console

1. Open Firebase Console → Authentication → Sign-in method.
2. Open **Email/Password**.
3. Schakel **Email/Password** in en sla op.
4. Laat **Email link (passwordless sign-in)** voorlopig ook ingeschakeld.
5. Schakel Google, Microsoft of andere providers niet in; dat is niet nodig.

## Nieuwe deelnemers

- Kiezen in de app voor **Account maken**.
- Gebruiken een e-mailadres dat ze kunnen openen en kiezen zelf een game-wachtwoord.
- Dit wachtwoord is niet hun e-mailwachtwoord.
- Daarna kiezen ze hun spelersnaam.

## Bestaande deelnemers met e-maillinkaccount

- Maak niet opnieuw een account aan met hetzelfde e-mailadres.
- Log in met de bestaande e-maillink.
- Terwijl je bent ingelogd, klik je rechtsboven op **Wachtwoord instellen**.
- Kies en bevestig het nieuwe wachtwoord.
- De app wijzigt het wachtwoord van de bestaande Firebase-gebruiker. De UID, spelersnaam, portfolio en transacties blijven dus gekoppeld.
- Daarna kun je voortaan met e-mailadres en wachtwoord inloggen.

Als Firebase meldt dat de gebruiker opnieuw moet inloggen, log dan uit en gebruik een verse bestaande e-maillink. Na die login stel je direct het wachtwoord in. De e-maillink blijft voorlopig als terugvaloptie beschikbaar.

## Belangrijk

Een e-mailadres hoeft geen Gmail- of Outlook-adres te zijn. Het mag van elke e-mailprovider zijn. De deelnemer moet er wel toegang toe hebben voor wachtwoordherstel. De Firebase e-maillinkmethode blijft tijdelijk beschikbaar voor accountmigratie en herstel.

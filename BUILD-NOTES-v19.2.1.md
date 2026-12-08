# Top 2000 Beleggingsspel v19.2.1

## Fix introductie / spelregels-popup
- De introductie met alle spelregels wordt nu via een React portal rechtstreeks aan `document.body` toegevoegd.
- Daardoor valt de `position: fixed`-achtergrond niet langer onder de `backdrop-filter` van de bovenbalk, die eerder een verkeerd positioneringskader kon veroorzaken.
- De popup wordt horizontaal en verticaal gecentreerd ten opzichte van de actuele viewport, niet ten opzichte van de positie van de gebruiker in de pagina.
- De popup heeft een maximale hoogte op basis van `100dvh` en kan intern scrollen als de inhoud niet volledig past.
- Op kleine schermen blijft rondom de popup 12px ruimte over; hij kan daardoor niet boven of onder het scherm verdwijnen.

Alle overige functionaliteit uit v19.2.0 is ongewijzigd.

## Controle
- JSX/TSX syntax gecontroleerd.
- Volledige Vite/TypeScript-build niet uitgevoerd in deze omgeving omdat dependencies niet geïnstalleerd zijn.

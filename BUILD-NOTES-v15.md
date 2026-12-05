# Top2000 Beleggingsspel v15

## Wijzigingen
- De YouTube-speler is verplaatst naar een compacte, vaste dock onderaan het scherm in plaats van een grote speler in de pagina.
- De dock toont de gekozen track, artiest, kanaal, alternatieve zoekresultaten en sluitknop.
- Extra interface-polish: subtiele paneelintro's, kaartdiepte, hoverfeedback, tab-indicator, artwork-hover en grafiekintro.
- `prefers-reduced-motion` wordt gerespecteerd.
- Bestaande Firebase-configuratie, accounts, portfolio's, transacties, import/revaluatie en YouTube-zoeklogica zijn ongemoeid gelaten.

## YouTube-beperking
De YouTube IFrame Player moet zichtbaar blijven en heeft minimale afmetingen. Daarom is dit geen verborgen audio-only speler: de video staat compact in de onderste dock. De gebruiker kan de normale YouTube-bediening gebruiken.

## Buildstatus
De bronbestanden zijn bijgewerkt. Een volledige `npm run build` kon in de werkomgeving niet worden uitgevoerd: `npm install` liep vast op timeout. Laat Vercel daarom de build uitvoeren en deel eventuele nieuwe foutmeldingen.

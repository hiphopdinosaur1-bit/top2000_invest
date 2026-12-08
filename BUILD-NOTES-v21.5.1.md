# Build notes v21.5.1 – veilige albumhoes-fallback

## Albumafbeeldingen
- Albumcovers die een fout geven bij het laden worden direct vervangen door de bestaande nette muziek-placeholder.
- De kapotte afbeelding en alternatieve tekst worden niet meer in de interface getoond.
- Een mislukte URL wordt uit de oude positieve browsercache verwijderd en als negatieve cachewaarde opgeslagen, zodat dezelfde kapotte afbeelding niet telkens opnieuw verschijnt.
- De placeholder behoudt de vaste afmetingen van de cover, zodat rijen en kaarten niet verspringen.

## Validatie
- Controleer de releasevalidator en ZIP-integriteit.
- Een volledige `npm run build` wordt alleen als geslaagd vermeld wanneer die daadwerkelijk is uitgevoerd.

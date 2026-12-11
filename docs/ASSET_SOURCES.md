# Grafiska tillgångar och källor

## Illustrationer

Alla illustrationer är **originalarbeten skapade för detta projekt** som SVG-kod:
- `src/ui/art/primitives.tsx` – ritprimitiver (träd, hus, figurer, sol, båtar …)
- `src/ui/art/motifs.tsx` – 70 motiv: 48 kort, 16 händelser, 4 platser och 2 extra
- `src/ui/art/Scene.tsx` – sammanhållen scen med himmel i erans färger, landskap, skraffering och vinjettering
- `src/ui/art/Icons.tsx` – symbolsystem med 20+ ikoner och arbetarfigur

Ingen extern bild och inget material från något befintligt spel används. Projektet använder inga bildgenereringstjänster, eftersom inga fanns i utvecklingsmiljön. Grafiken är i stället handritad i SVG, vilket ger skarp återgivning i alla storlekar och en total grafikvikt under 100 kB.

## Typsnitt (paketerade lokalt via npm)

| Typsnitt | Användning | Licens |
|---|---|---|
| Cinzel (Natanael Gama) | Rubriker, kortnamn | SIL Open Font License 1.1 |
| Alegreya (Huerta Tipográfica) | Brödtext | SIL Open Font License 1.1 |
| Alegreya Sans (Huerta Tipográfica) | Gränssnitt, siffror | SIL Open Font License 1.1 |

Paket: `@fontsource/cinzel`, `@fontsource/alegreya`, `@fontsource/alegreya-sans`. Licenstexterna följer med i `node_modules/@fontsource/*/LICENSE`.

## Pergamentstruktur

Pergamentet genereras med ett SVG-brusfilter (`feTurbulence`) direkt i CSS. Det finns ingen bildfil.

## Rättigheter

Spelets namn, regler, kort, texter och grafik är originalarbeten. Det finns inga öppna rättighetsfrågor.

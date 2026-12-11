# Testrapport

**Datum:** 2026-12-11 · **Version:** 1.0.0

## Sammanfattning

| Svit | Kommando | Resultat |
|---|---|---|
| Typkontroll (strict) | `npm run typecheck` | ✅ Inga fel |
| Enhets-, integrations- och komponenttester | `npm test` | ✅ **142/142** (7 filer) |
| Produktionsbygge | `npm run build` | ✅ |
| E2E och visuellt (Playwright, 3 skärmstorlekar) | `npm run test:e2e` | ✅ **75/75** |

Skärmstorlekar i Playwright: dator 1440×900, laptop 1280×720 och surfplatta (iPad liggande, 1024×768).

## Spelmotor (`tests/unit/engine.test.ts`, 112 tester)

- Speldatan är komplett och valideras. Dubbletter, okända resurser och otillåtna blockeringar avvisas.
- Seed: samma seed ger samma spel, olika seed ger olika spel, och blandningen behåller alla kort.
- Spelstart: runda, era, resurser, folk, marknad, kortlekar, 12 händelser (3 per era, unika) och 4 mål.
- Alla 8 platser: utdelning, antal rutor, stängning, val på marknaden, Hemmet (kostnad, maxgräns, fördröjd arbetare) och Rådet (reserv, maxgräns).
- Betalning: guld ersätter föda, trä och sten men inte kunskap. Rabatter staplas och går aldrig under 0. Bygge från reserven fungerar.
- **Alla 48 kort testas var för sig:** kostnad, direkteffekter, produktion, platsbonusar, rabatter, minskat underhåll, slutbonusar och tryckt Ära.
- **Alla 16 händelser:** stängd plats, Genast-effekter och prövning (både klarad och misslyckad).
- **Alla 12 krönikemål:** uppnått och missat.
- Rundans slut: vila, underhåll och svält, marknadsrotation, eraskifte och spelslut efter runda 12.
- Poängräkning: delarna summerar till totalen, föda räknas inte bland överblivna resurser, och rangen stämmer.
- Oföränderlighet: `applyAction` muterar inte indata.

## Integration (`tests/unit/integration.test.ts`)

- **300 seedade slumpomgångar** spelas till slut. I varje steg gäller:
  - alla handlingar som motorn listar som giltiga valideras som giltiga
  - inga resurser blir negativa
  - folket är högst 6 och reserven högst 2
  - inget kort finns på två ställen
  - exakt ett `GameEnded` per omgång.
- Omspelning av handlingslistan ger identiskt slutläge och identisk poäng.
- Ogiltiga handlingar (okänd plats, okänt kort, fel råvara, okänd typ) avvisas med `IllegalActionError`.

## Persistens (`tests/unit/persistence.test.ts`)

- Autosparning efter varje giltig handling. Ogiltiga handlingar sparas inte.
- Ångra inom rundan, men inte efter att rundan avslutats.
- Återuppta ett spel från lagring med identiskt tillstånd.
- Återställning till en tidigare runda.
- Export och import ger ett nytt id med identiskt tillstånd.
- Radering.
- Trasiga, främmande och nyare filer avvisas. Manipulerade handlingar och manipulerat tillstånd avvisas eller korrigeras.
- Migreringskedjan fungerar.
- Inställningar sparas.

## Språk och komponenter

- Alla kort, händelser, mål, platser, resurser, symboler, typer, ranger och felorsaker har svensk text.
- Alla statiska `t('…')`-nycklar i gränssnittet finns. Det kontrolleras genom att källkoden skannas.
- Komponenter (jsdom): kortvy, effekttexter för alla 48 kort, händelsekort och plats med stängningsorsak.

## E2E (`tests/e2e/`, 25 tester × 3 skärmstorlekar)

- **Menyer:**
  - startskärm
  - alla 9 regelflikar och galleriet med alla 48 kort
  - inställningar som sparas
  - tillbaka-knappar.
- **Spel:**
  - spelstart
  - placering och ångra
  - stängd plats med förklaring
  - val på marknaden
  - bygge via Byggplatsen
  - kortdetalj
  - orsak när ett kort inte kan byggas
  - bekräftelse när rundan avslutas, sammanfattning och nästa runda
  - kontextuell hjälp
  - introduktion
  - lämna spelet och fortsätta.
- **Sparning:**
  - autosparning över omladdning
  - lista, export (nedladdning), radering
  - import av giltig och trasig fil
  - återställning
  - avslutat spel öppnar resultatsidan.
- **Hela spelet via gränssnittet:** en automatisk spelare klickar sig genom alla 12 rundor till resultatsidan. Totalen stämmer med tabellen. "Spela samma seed igen" fungerar.
- **Visuellt:**
  - inga överlappande huvudområden
  - allt ryms inom fönstret
  - inga överlappande platser
  - ingen horisontell överflödning på meny, resultat och regler
  - kortnamn på marknaden klipps inte
  - inga konsolfel.
- **Offline:** efter första laddningen startar spelet och ett nytt parti kan påbörjas utan nätverk.

## Balanssimulering (`npm run simulate`)

| Spelare | Omgångar | Min | P25 | Median | P75 | Max |
|---|---|---|---|---|---|---|
| Girig (ett steg framåt) | 150 | 40 | 70 | 84 | 96 | 124 |
| Slumpvis | 300 | −33 | −1 | 9 | 22 | 75 |

Rangfördelning för den giriga spelaren:

| Rang | Antal |
|---|---|
| Bortglömd | 8 |
| Brons | 53 |
| Silver | 45 |
| Guld | 38 |
| Legend | 6 |

Det stora avståndet mellan slumpvis och girig spelare visar att besluten spelar roll.

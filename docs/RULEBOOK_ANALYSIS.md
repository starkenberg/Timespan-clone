# Regelbok och regelanalys – Krönika

Krönika är ett **originellt** solospel. Reglerna nedan är spelets egen, fullständiga regelbok. De är inte en tolkning av något befintligt spel. Varje regel pekar på var den finns i koden (`src/engine/engine.ts`, data i `src/data/`) och vilket test som verifierar den (`tests/unit/engine.test.ts` = E, `tests/unit/integration.test.ts` = I).

Eftersom spelet är vår egen design finns det inga oklara regler att gissa på. Designval som kan behöva justeras efter speltester listas i `UNKNOWN_RULES.md`.

## 1. Mål

Du leder ett folk genom fyra eror under tolv rundor och samlar så mycket **Ära** som möjligt. Resultatet jämförs mot rangtabellen (avsnitt 9).

## 2. Komponenter

Se `COMPONENTS.md`. Kortfattat:
- **5 resurser:** föda, trä, sten, kunskap och guld.
- **Ära** som poäng.
- **Folk**, som är arbetare: 3 i början och högst 6.
- **8 platser.**
- **48 utvecklingskort** (12 per era).
- **16 händelser** (4 per era).
- **12 krönikemål** (3 per era).

## 3. Förberedelser (`newGame`)

| # | Regel | Kod | Test |
|---|---|---|---|
| 3.1 | Varje eras kortlek blandas separat. | `newGame` | E "spelstart" |
| 3.2 | För varje era dras 3 av erans 4 händelser i slumpvis ordning. De blir rundornas händelser. Den fjärde används inte. | `newGame` | E "tolv händelser" |
| 3.3 | För varje era dras 1 av erans 3 krönikemål. Alla fyra mål är synliga från början. | `newGame` | E "ett krönikemål per era" |
| 3.4 | Start: 3 föda, 1 trä, 1 sten, 0 kunskap, 1 guld, 0 Ära och 3 folk. | `rules.json` | E "startresurser" |
| 3.5 | Marknaden får 5 kort från era I. | `newGame` | E "marknaden har fem kort" |
| 3.6 | Allt slumpas från ett seed. Samma seed ger samma spel. | `rng.ts` | E "samma seed" |

## 4. Rundans gång

Spelet har 12 rundor. Rundorna 1–3 är era I, 4–6 era II, 7–9 era III och 10–12 era IV.

### 4.1 Gryning (`startRound`)
1. Rundans händelse avslöjas.
2. Platserna som händelsen anger är **stängda** under rundan.
3. Händelsens omedelbara effekt (*Genast*) verkställs. Förluster kan inte göra en resurs negativ.
4. Spelaren får lika många arbetare att placera som sitt folk.

### 4.2 Arbete (`PLACE_WORKER`)
- Arbetarna placeras en i taget på en plats som är öppen och har en ledig ruta. Platsens effekt verkställs direkt.
- Efter effekten ger spelarens byggda kort sina **platsbonusar** för den platsen.
- Spelaren kan när som helst avsluta arbetsfasen (`END_WORK`), även med oplacerade arbetare.

| Plats | Rutor | Effekt | Kan stängas |
|---|---|---|---|
| Åkrarna | 2 | +2 föda | Ja |
| Skogen | 2 | +2 trä | Ja |
| Stenbrottet | 1 | +2 sten | Ja |
| Lärosätet | 1 | +2 kunskap | Ja |
| Marknaden | 1 | +1 guld och +1 valfri föda, trä eller sten | Ja |
| Byggplatsen | 2 | Bygg ett kort från marknaden eller reserven | **Nej** |
| Hemmet | 1 | Betala 2 föda: +1 folk (högst 6). Det nya folket äter redan denna runda men arbetar först nästa. | Ja |
| Rådet | 1 | Flytta ett kort från marknaden till reserven (högst 2) och få +1 guld | Ja |

Validering (felorsakerna visas för spelaren):
- `noWorkers`: inga arbetare kvar.
- `siteBlocked`: platsen är stängd av händelsen.
- `siteFull`: platsen har inga lediga rutor.
- `nothingAffordable`: inget kort går att bygga.
- `maxFolk`: folket är redan 6.
- `cannotAffordGrow`: inte råd att växa.
- `reserveFull`: reserven är full.
- `marketEmpty`: marknaden är tom.
- `chooseResource` / `chooseCard`: ett val saknas.
- `cardNotAvailable`: kortet finns inte på marknaden eller i reserven.
- `cannotAffordCard`: inte råd med kortet.
- `gameOver`: spelet är slut.

Test: E "arbetsplatser".

### 4.3 Bygga och betala
- Kortets kostnad minskas först med rabatter från byggda kort. Varje rabatt gäller en korttyp och en resurs, och en kostnad blir aldrig lägre än 0.
- Betalningen görs automatiskt: först med spelarens egna resurser. Saknad **föda, trä eller sten** betalas sedan med **guld** (1:1). **Kunskap kan aldrig ersättas.** Guld i kostnaden betalas med guld.
- Ett byggt kort hamnar i spelarens rike och kortets *När byggt*-effekt verkställs.
- Byggs kortet från marknaden blir platsen tom tills Återställningen.

Test: E "byggande och betalning", "alla korteffekter".

### 4.4 Skörd (del av `END_WORK`)
1. **Vila:** varje oplacerad arbetare ger +1 föda.
2. **Produktion:** varje byggt kort med *Varje skörd* producerar.
3. **Prövning:** om händelsen har ett villkor kontrolleras det nu. Uppfyllt ger utfallet *Om uppfyllt*, annars gäller *Annars*.

### 4.5 Underhåll
- Folket äter `folk × 1 − upkeepReduction` föda (aldrig under 0).
- Varje saknad föda kostar **2 Ära** (svält).
- Guld kan inte användas till mat.

### 4.6 Återställning
- **Vanlig runda:** marknadens vänstraste kort kastas. De övriga skjuts åt vänster och tomma platser tas bort. Marknaden fylls sedan på till 5 kort från erans hög, eller så långt högen räcker.
- **Sista rundan i en era (3, 6, 9, 12):** erans krönikemål avgörs. Är villkoret uppfyllt ger målet sin Ära. Därefter kastas hela marknaden och 5 kort dras från nästa eras hög. Kort i reserven ligger kvar och kan byggas senare.
- **Efter runda 12** är spelet slut.

Test: E "rundans slut", "krönikemål", I "hela spelomgångar".

## 5. Kort

- **Typer:** Byggnad, Teknologi, Kultur och Monument.
- **Symboler:** Jordbruk, Hantverk, Lärdom, Handel, Tro och Makt. Ett kort kan ha flera.
- **Effekter:**

| Effekt | Betydelse |
|---|---|
| `immediate` | När byggt: få resurser och/eller Ära. |
| `production` | I varje Skörd: få resurser. |
| `siteBonus` | När en arbetare placeras på platsen X: få extra resurser. |
| `discount` | Kort av typen T kostar N mindre av resursen R. |
| `upkeepReduction` | Underhållet minskar med N föda. |
| `endScore` | Vid spelslut: G Ära per P av något som räknas (symbol, korttyp, byggda kort, resurs eller folk). |

## 6. Händelser

Varje händelse stänger en plats och har *Genast*-effekter, en *Prövning*, eller båda. Prövningar räknar symboler på byggda kort. Den fullständiga listan finns i `CARD_DATABASE.md`.

## 7. Krönikemål

Ett mål per era, synligt från början. Villkoret kontrolleras i slutet av erans sista runda, efter underhållet. Målen ger 4, 6, 8 och 10 Ära för era I–IV.

## 8. Slutpoäng (`scoring.ts`)

Summan av följande:
- tryckt Ära på byggda kort
- slutbonusar (`endScore`)
- Ära från kortens direkteffekter
- uppnådda krönikemål
- händelsernas Ära (±)
- svält (−)
- 1 Ära per 3 överblivna resurser (föda räknas inte)

Test: E "poängräkning".

## 9. Rang

| Rang | Ära |
|---|---|
| Bortglömd | 0–59 |
| Bronskrönika | 60–79 |
| Silverkrönika | 80–94 |
| Guldkrönika | 95–109 |
| Legend | 110+ |

Gränserna kalibrerades med 150 seedade omgångar av en girig testspelare som tittar ett steg framåt. Medianen blev 84 Ära, vilket ger Silver. Se `TEST_REPORT.md`.

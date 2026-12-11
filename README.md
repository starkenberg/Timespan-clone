# Krönika

*Ett solospel om ett folks väg genom fyra tidsåldrar.*

Krönika är ett originellt digitalt brädspel för webbläsare och dator. Du leder ditt folk genom fyra eror: **Gryningen**, **Bronsets tid**, **Rikenas tid** och **Upplysningen**. Under tolv rundor placerar du arbetare, samlar resurser, bygger kort, bemöter tidens händelser och strävar efter erans krönikemål. Målet är att samla så mycket **Ära** som möjligt.

- 48 utvecklingskort, 16 händelser, 12 krönikemål och 8 platser, alla med egna illustrationer.
- Helt på svenska, med regelhjälp, introduktion och förklaringar till varje otillåten handling.
- Automatisk sparning, flera sparade spel, import och export samt återställning av tidigare lägen.
- Fungerar offline efter första laddningen.
- Seed-baserade omgångar: samma seed ger samma parti.

## Kom igång

Kräver Node.js 20 eller senare.

```bash
npm install
```

```bash
npm run dev
```

Öppna adressen som visas (normalt http://localhost:5173).

### Produktionsbygge

```bash
npm run build
```

```bash
npm run preview
```

`dist/` innehåller en helt statisk webbplats med relativa sökvägar. Den kan läggas på valfri webbserver eller laddas av Tauri eller Electron.

## Tester

| Kommando | Vad |
|---|---|
| `npm run typecheck` | TypeScript (strict) |
| `npm test` | Enhets-, integrations-, komponent- och språktester (Vitest) samt balanssimulering |
| `npm run test:e2e` | Playwright på 3 skärmstorlekar. Kräver `npm run build` först. |
| `npm run test:all` | Allt ovan i ordning |
| `npm run simulate` | Balanssimulering med testspelare |
| `npm run fixtures` | Skapar om de seedade sparfiler som används i e2e-testerna |
| `npm run docs:cards` | Genererar `docs/CARD_DATABASE.md` från speldatan |

## Hur man spelar (kort)

1. **Gryning:** en händelse stänger en plats och kan påverka dig direkt.
2. **Arbete:** klicka på platser för att placera arbetare. Effekten sker direkt. Placeringar i rundan kan ångras.
3. **Avsluta rundan:**
   - oplacerade arbetare vilar (+1 föda var)
   - korten producerar
   - händelsens prövning avgörs
   - folket äter (1 föda var, annars −2 Ära per saknad föda).
4. **Återställning:** marknadens vänstraste kort försvinner. Efter var tredje runda avgörs erans mål och en ny era börjar.

Fullständiga regler finns i spelet under **Regler och hjälp** och i [`docs/RULEBOOK_ANALYSIS.md`](docs/RULEBOOK_ANALYSIS.md).

## Projektstruktur

```
src/engine/       spelmotor (ren TypeScript, inga UI-beroenden)
src/data/         kort, händelser, mål, platser, regelvärden (JSON) + validering
src/i18n/         språksystem (svenska)
src/persistence/  sparformat, lagring, migreringar
src/app/          applikationstjänster: session, ångra, autosparning, inställningar, testspelare
src/ui/           React-gränssnitt, illustrationer, ikoner, stilar
tests/            unit, sim (balans/fixturer), e2e (Playwright)
docs/             regelbok, arkitektur, kortdatabas, testrapport m.m.
```

## Dokumentation

| Dokument | Innehåll |
|---|---|
| [PROJECT_STATUS.md](PROJECT_STATUS.md) | Projektets status |
| [ROADMAP.md](ROADMAP.md) | Planerad vidareutveckling |
| [CHANGELOG.md](CHANGELOG.md) | Ändringslogg |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Arkitektur |
| [docs/RULEBOOK_ANALYSIS.md](docs/RULEBOOK_ANALYSIS.md) | Regelbok |
| [docs/SOLO_RULES.md](docs/SOLO_RULES.md) | Sololäget |
| [docs/CARD_DATABASE.md](docs/CARD_DATABASE.md) | Kortdatabas |
| [docs/COMPONENTS.md](docs/COMPONENTS.md) | Komponenter |
| [docs/GAME_FLOW.md](docs/GAME_FLOW.md) | Spelflöde |
| [docs/UNKNOWN_RULES.md](docs/UNKNOWN_RULES.md) | Öppna designfrågor |
| [docs/TEST_REPORT.md](docs/TEST_REPORT.md) | Testrapport |
| [docs/KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md) | Kända problem |
| [docs/ASSET_SOURCES.md](docs/ASSET_SOURCES.md) | Grafiska tillgångar och källor |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Beslutslogg |

## Rättigheter

Spelets namn, regler, kort, texter och illustrationer är originalarbeten för detta projekt. Typsnitten är licensierade under SIL Open Font License; se [docs/ASSET_SOURCES.md](docs/ASSET_SOURCES.md).

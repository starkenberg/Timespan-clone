# Arkitektur

## Teknikval

| Område | Val | Motivering |
|---|---|---|
| Språk | TypeScript (strict) | Typade regler och data, säkra refaktoreringar. |
| UI | React 18 | Stabilt, välkänt och lätt att paketera med Tauri/Electron. |
| Bygg | Vite 6 | Snabbt, enkelt och producerar statiska filer (`dist/`). |
| Enhetstester | Vitest (+ jsdom, Testing Library) | Samma konfiguration som Vite. |
| E2E/visuellt | Playwright | Riktig webbläsare, flera skärmstorlekar. |
| Typsnitt | Fontsource (Cinzel, Alegreya, Alegreya Sans) | Paketeras lokalt, fungerar offline, öppen licens (OFL). |
| Grafik | Egenritad SVG | Skarp i alla storlekar, liten och helt original. |
| Offline | Egen service worker | Genereras vid bygget med förteckning över alla filer. |

Runtime-beroenden: endast `react`, `react-dom` och typsnitten.

## Lager

```
src/
  engine/        1. Spelmotor – ren TS, inga beroenden till UI/webbläsare
    types.ts       typer: data, tillstånd, handlingar, händelser
    engine.ts      createEngine(data): validate, applyAction, legalActions, siteStatus …
    scoring.ts     computeScore → poänguppdelning och rang
    rng.ts         mulberry32, blandning, seed
  data/          2. Speldata – JSON + validering (validateGameData)
  i18n/          språk – sv.ts (all text), t()/has()/tRaw()
  persistence/   5. Lagring – KeyValueStore (localStorage/minne), SaveStore, migreringar
  app/           6. Applikationstjänster – GameSession (dispatch, ångra, autosparning), inställningar, testspelare
  ui/            3+4. Gränssnitt och tillgångar
    art/           illustrationer (Scene, motiv, primitiver), ikoner, palett
    components/    kort, platser, händelser, mål, paneler, dialoger
    screens/       meny, nytt spel, sparade spel, inställningar, regler, spel, resultat
    styles/        main.css (visuell identitet)
```

**Beroenderiktning:** `ui → app → persistence → engine ← data`. Motorn importerar aldrig UI.

## Principer

- **Motorn är enda auktoritet.** Gränssnittet räknar aldrig ut regler. Det frågar motorn om tillgänglighet (`siteStatus`, `validate`, `canAffordCard`, `paymentFor`, `cardCost`) och visar orsaken till nekanden.
- **Ren och deterministisk.** `applyAction(state, action)` muterar aldrig indata. Slumpen ligger i tillståndet (`rngState`). Samma seed och handlingslista ger alltid samma tillstånd. Det testas.
- **Händelsedriven.** Varje förändring ger `GameEvent`. Dessa driver loggen, sammanfattningar, animationer och poänguppdelningen.
- **Datadriven.** Kort, händelser, mål, platser och regelvärden ligger i JSON. Nya kort med befintliga effekttyper kräver ingen ändring i motorn.
- **Fast spelscen.** Spelplanen är en scen på 1440×900 som skalas till fönstret. Layouten blir identisk och utan överlapp på alla skärmar, vilket kontrolleras av Playwright.

## Sparformat

```json
{ "format": "kronika-save", "version": 1, "id": "...", "name": "...",
  "createdAt": "...", "updatedAt": "...", "dataVersion": "1.0.0",
  "seed": 123, "actions": [ ... ], "state": { ... } }
```

- **Handlingslistan är auktoritativ.** Vid laddning och import spelas den om med aktuell motor, och varje handling valideras. En manipulerad fil avvisas eller skrivs över av omspelningen, så resultatet kan inte manipuleras.
- `state` är en ögonblicksbild för snabb listning.
- `migrations[n]` uppgraderar version n → n+1. En fil från en nyare version avvisas med ett tydligt fel.
- Lagringsnyckeln är `kronika.save.<id>`. Inställningarna sparas under `kronika.settings`.

## Framtida utbyggnad

- **Flerspelarläge:** `PlayerState` kan bli en array. Handlingar och händelser är redan serialiserbara, och deterministisk omspelning ger enkel synkronisering, eftersom bara handlingar behöver skickas.
- **Online:** samma motor kan köras på en server (ren TS, inga DOM-beroenden) för validering.
- **Spellägen:** `RulesConfig` och datafilerna kan ha varianter, till exempel `rules.hard.json`.
- **Statistik och prestationer:** kan härledas ur `GameState.log` och sparfilerna.
- **Desktop:** `dist/` är statiskt med relativa sökvägar (`base: './'`) och kan laddas direkt av Tauri eller Electron. `KeyValueStore` kan bytas mot filsystemslagring.
- **Språk:** lägg till `en.ts` med samma struktur (`Catalog`) och registrera den i `i18n/index.ts`.

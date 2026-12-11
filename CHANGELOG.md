# Changelog

## [1.0.0] – 2026-12-11

### Tillagt
- **Spelmotor:** ren, deterministisk och händelsedriven. Validering av alla handlingar, seed, omspelning och poängräkning med uppdelning.
- **Speldata:** 48 utvecklingskort, 16 händelser, 12 krönikemål och 8 platser i JSON, med validering.
- **Sololäge:** 12 rundor i 4 eror, händelser med prövningar, underhåll och svält, marknadsrotation, krönikemål och rangtabell.
- **Gränssnitt:**
  - spelplan med platser, marknad, reserv, rike, tidslinje, resurser, krönika och händelse- och målkort
  - kortdetaljer och val-dialoger
  - rundsammanfattning, era-banner och resultatsida.
- **Grafik:** 70 egenritade SVG-motiv, symbolsystem och pergamentstil. Typsnitten Cinzel, Alegreya och Alegreya Sans.
- **Hjälp:** regler i 9 flikar, kortgalleri, kontextuell hjälp för resurser, symboler och faser, introduktion för nya spelare och förklaringar till otillåtna handlingar.
- **Sparning:**
  - autosparning, fortsätt, flera sparade spel och radering
  - export och import
  - återställning till tidigare runda
  - versionshanterat format med migreringar.
- **Inställningar:** animationer (fulla, minskade, av), textstorlek och bekräftelser.
- **Offline:** service worker med förcachning av alla byggda filer.
- **Tester:** 142 Vitest-tester (inklusive 300 seedade omgångar) och 75 Playwright-tester på 3 skärmstorlekar.
- **Dokumentation:** fullständig regelbok, arkitektur, genererad kortdatabas, beslutslogg och testrapport.

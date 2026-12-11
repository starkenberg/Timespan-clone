# Beslutslogg

| # | Datum | Beslut | Motivering |
|---|---|---|---|
| D1 | 2026-12-11 | Projektet är ett **originellt** spel ("Krönika") i stället för en digital version av ett befintligt brädspel. | Uppdragsgivaren valde detta alternativ. Inga regler, namn eller grafik från andra spel används. |
| D2 | 2026-12-11 | TypeScript + React + Vite; Vitest + Playwright. | Se ARCHITECTURE.md. |
| D3 | 2026-12-11 | 12 rundor i 4 eror, arbetarplacering på 8 platser, marknad med 5 kort. | Ger en tydlig båge, ungefär 25–40 minuters spel och många beslut per runda. |
| D4 | 2026-12-11 | Solomotstånd via händelser, svält, marknadstryck, mål och rangtabell. Ingen AI-motståndare. | Enkelt att förstå och deterministiskt med seed. |
| D5 | 2026-12-11 | Guld som jokerresurs för föda, trä och sten, men aldrig kunskap. Automatisk betalning med egna resurser först. | Flexibilitet utan att teknologier blir för lätta. Färre klick. |
| D6 | 2026-12-11 | Marknaden fylls på först i Återställningen. | Ingen dold information avslöjas under arbetsfasen, så alla placeringar kan ångras. |
| D7 | 2026-12-11 | Ny arbetare från Hemmet äter direkt men arbetar först nästa runda. | Tillväxt blir en investering med kostnad. |
| D8 | 2026-12-11 | Föda räknas inte bland överblivna resurser. | Simuleringar visade att boten annars hamstrade föda i stället för att bygga. |
| D9 | 2026-12-11 | Rang: 60/80/95/110. | Kalibrerat: girig bot med median 84 (Silver). |
| D10 | 2026-12-11 | Handlingslistan är auktoritativ i sparfiler. | Manipulationssäkert, migrerbart och förberett för online. |
| D11 | 2026-12-11 | Fast spelscen 1440×900 som skalas. | Garanterar layout utan överlapp på dator och surfplatta. |
| D12 | 2026-12-11 | Grafik som egen SVG-kod. | Ingen bildgenerering tillgänglig. Ger skarp, lätt och sammanhållen stil. |
| D13 | 2026-12-11 | Egen service worker genererad vid bygget. | Spelet fungerar offline direkt efter första besöket, utan extra beroenden. |

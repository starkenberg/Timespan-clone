# Projektstatus – Krönika

**Aktuell fas:** 9 – Release (v1.0.0 klar)
**Senast uppdaterad:** 2026-12-11

## Färdiga funktioner

- [x] Fullständig regelbok för ett originellt solospel (`docs/RULEBOOK_ANALYSIS.md`)
- [x] Spelmotor:
  - validering
  - 8 platser
  - betalning med guld som joker och rabatter
  - produktion, händelser och prövningar, underhåll och svält
  - marknadsrotation, eraskiften, krönikemål
  - poängräkning och rang
- [x] Deterministiska omgångar med seed, händelselogg och omspelning
- [x] Speldata: 48 kort, 16 händelser, 12 mål och 8 platser i JSON, med validering
- [x] Gränssnitt:
  - startskärm, nytt spel, sparade spel, inställningar, regler och hjälp
  - spelplan, kortdetaljer, rundsammanfattning, era-banner och resultatsida
- [x] 70 egenritade SVG-illustrationer, symbolsystem och visuell identitet
- [x] Animationer (kort, resurser, arbetare, eraskifte, resultat) med inställning fulla/minskade/av
- [x] Regelhjälp, kontextuell hjälp, introduktion och förklaringar till otillåtna handlingar
- [x] Autosparning, fortsätt, flera spel, radering, export, import, återställning och versionshanterat format
- [x] Offlinestöd (service worker)
- [x] Svenska via centralt språksystem, förberett för fler språk
- [x] Tester: 142 Vitest och 75 Playwright, alla gröna
- [x] Produktionsbygge
- [x] Dokumentation

## Pågående arbete

Inget.

## Kvarvarande arbete (utanför v1, se ROADMAP)

- Speltester med människor och finjustering av balansen
- Mobillayout för stående skärm
- Engelska
- Desktop-paketering med Tauri

## Kända problem

Inga kritiska eller blockerande buggar. Begränsningarna finns i [docs/KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md).

## Senaste testresultat (2026-12-11)

| Svit | Resultat |
|---|---|
| Typkontroll | ✅ |
| Vitest | ✅ 142/142 |
| Bygge | ✅ |
| Playwright (dator, laptop, surfplatta) | ✅ 75/75 |

Detaljer finns i [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## Leveranskrav

| Krav | Status |
|---|---|
| Komplett regelanalys | ✅ Fullständig regelbok för originalspelet |
| Alla regler för sololäget implementerade | ✅ |
| Alla kort och komponenter | ✅ 48 + 16 + 12 + 8 |
| Spelmotor | ✅ |
| Alla korteffekter | ✅ Testade kort för kort |
| Resurshantering | ✅ |
| Solomålet | ✅ |
| Alla spelrundor | ✅ |
| Poängberäkningen | ✅ |
| Hela spelet spelbart från start till slut | ✅ Även via gränssnittet i e2e |
| Grafiskt gränssnitt | ✅ |
| Illustrationer | ✅ Original, inga rättighetsfrågor |
| Regelhjälp | ✅ |
| Autosparning | ✅ |
| Återuppta spel | ✅ |
| Tester genomförda | ✅ |
| Inga kritiska buggar | ✅ |
| Produktionsbygget fungerar | ✅ |
| Dokumentationen komplett | ✅ |
| Startinstruktioner | ✅ README |
| Begränsningar och rättigheter redovisade | ✅ KNOWN_ISSUES, ASSET_SOURCES |

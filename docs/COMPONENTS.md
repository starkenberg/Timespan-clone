# Komponenter

Alla komponenter finns i datafiler under `src/data/`. Detaljerade tabeller över kort, händelser, mål och platser finns i `CARD_DATABASE.md`, som genereras från datan.

| Komponent | Antal | Datakälla | Presentation |
|---|---|---|---|
| Resurser (föda, trä, sten, kunskap, guld) | 5 typer, obegränsat antal | `engine/types.ts` | `ui/art/Icons.tsx`, `ResourcePanel` |
| Ära | poängspår | `scoring.ts` | `FolkPanel`, `ResultScreen` |
| Folk/arbetare | 3–6 | `rules.json` | `Worker`-figur, `FolkPanel` |
| Platser | 8 | `sites.json` | `SiteTile` med egen illustration |
| Utvecklingskort | 48 (12 per era) | `cards.json` | `CardView` (marknad, mini, stor) |
| Händelsekort | 16 (4 per era, 3 används) | `events.json` | `EventCard` |
| Krönikemål | 12 (3 per era, 1 används) | `objectives.json` | `ObjectiveCard` |
| Marknad | 5 platser | `GameState.market` | `GameScreen` |
| Reserv | 2 platser | `PlayerState.reserve` | `GameScreen` |
| Tidslinje | 4 eror × 3 rundor | `GameState.round/era` | `Timeline` |
| Symboler (taggar) | 6 | `engine/types.ts` | `Icon` |
| Korttyper | 4 | `engine/types.ts` | `Icon`, kortets färgband |
| Rangtabell | 5 nivåer | `rules.json` | Sigill på resultatsidan |

## Visuellt symbolsystem

- Resurser, symboler och korttyper visas som **runda brickor** med eget tecken och egen färg (`Icon`).
- Korttyp syns som **färgband**: Byggnad brun, Teknologi blå, Kultur lila, Monument guld.
- Era syns som **romersk siffra** och erans färg: I terrakotta, II brons, III vinröd, IV blå.
- Ära visas som ett **rött sigill** nere till höger på korten.

# Spelflöde

```
Startskärm ─┬─ Nytt spel → (introduktion) → Spelplan
            ├─ Fortsätt (senaste pågående) → Spelplan
            ├─ Sparade spel → Ladda / Återställ / Exportera / Importera / Radera
            ├─ Regler och hjälp (9 flikar inkl. kortgalleri)
            └─ Inställningar

Spelplan, runda N (1–12):
  Gryning        motorn: händelse avslöjas, platser stängs, Genast-effekt
  Arbete         spelaren: klicka plats → (val: råvara / kort) → effekt direkt
                 ångra möjligt; kortdetalj; kontextuell hjälp
  [Avsluta rundan] (bekräftelse om arbetare kvar)
  Skörd          motorn: vila → produktion → prövning
  Underhåll      motorn: föda, svält
  Återställning  motorn: marknad; vid erans slut mål + ny era
  → Rundsammanfattning (allt som hände, nästa händelse)
  → Era-banner vid eraskifte
  → runda N+1 eller Resultatsida efter runda 12
```

## Teknisk sekvens för en handling

1. Gränssnittet anropar `GameSession.dispatch(action)`.
2. `engine.validate` kontrollerar handlingen. Är den ogiltig kastas `IllegalActionError` och orsaken visas som ett meddelande.
3. `engine.applyAction` arbetar på en klon av tillståndet och returnerar ett nytt tillstånd och de händelser som uppstod (`GameEvent[]`).
4. Sessionen lägger till handlingen i handlingslistan och sparar automatiskt i `localStorage`.
5. React uppdateras via `useSyncExternalStore`.

## Händelser (teknisk logg)

Typerna är `GameStarted`, `RoundStarted`, `EraChanged`, `EventRevealed`, `SiteBlocked`, `WorkerPlaced`, `ResourceGained`, `ResourceSpent`, `ResourceLost`, `GloryChanged`, `CardBuilt`, `CardReserved`, `FolkGrown`, `WorkersRested`, `EventChecked`, `UpkeepPaid`, `ObjectiveScored`, `MarketDiscarded`, `MarketRefilled`, `RoundEnded` och `GameEnded`.

Alla sparas i `GameState.log`. De används för krönikan i spelet, rundsammanfattningen, poänguppdelningen och felsökning.

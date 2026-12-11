# Kända problem och begränsningar

Det finns inga kända kritiska eller blockerande buggar.

| # | Allvar | Beskrivning | Status / plan |
|---|---|---|---|
| K1 | Låg | Mobiltelefoner i stående läge stöds inte fullt ut. Spelplanen skalas ner och texten blir liten under ungefär 900 px bredd. Menyer och resultatsidan är responsiva. | Roadmap: separat mobillayout. |
| K2 | Låg | Bara svenska finns. Språksystemet är förberett för engelska. | Roadmap. |
| K3 | Låg | Balansen är kalibrerad mot en datorspelare, inte mot speltester med människor. | Justera `rules.json` efter speltester. Se UNKNOWN_RULES.md. |
| K4 | Info | Guld används automatiskt först när egna resurser saknas. Spelaren kan inte välja att spara en råvara och betala med guld i stället. | Designval D5. |
| K5 | Info | Ångra fungerar bara inom aktuell runda. Tidigare rundor nås via "Återställ tidigare läge". | Designval D6. |
| K6 | Info | En ny version av spelet aktiveras när sidan laddas om (service worker). | Standardbeteende. |
| K7 | Info | Sparfiler lagras i webbläsarens `localStorage` (cirka 5 MB). Ett avslutat spel tar cirka 30 kB. Rensas webbläsardata försvinner spelen, så använd Exportera för säkerhetskopior. | Desktopversion kan spara till fil. |

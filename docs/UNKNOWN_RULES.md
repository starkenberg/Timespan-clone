# Oklara regler och öppna designfrågor

Krönika är en originaldesign. Därför finns det **inga okända regler**: varje regel definieras i `RULEBOOK_ANALYSIS.md` och implementeras exakt så i motorn.

Ingen regel har gissats fram. Nedan listas designval som är medvetet fastställda men som bör ses över efter speltester med riktiga spelare.

| # | Fråga | Nuvarande beslut | Varför öppen |
|---|---|---|---|
| U1 | Ska spelaren kunna välja hur guld används vid betalning? | Automatiskt: egna resurser först, sedan guld. | Ett manuellt val ger mer kontroll men fler klick. |
| U2 | Rangtabellens gränser | 60, 80, 95 och 110, kalibrerade mot en girig bot. | Människor kan spela bättre eller sämre än boten. |
| U3 | Är 1 Ära per 3 överblivna resurser (utom föda) rätt avvägt? | Ja. | Föda räknas inte, för att hindra hamstring. |
| U4 | Ska händelsernas omedelbara förluster kunna mildras av kort? | Nej. | Kan bli en framtida korteffekt. |
| U5 | Svårighetsgrader | Finns inte i v1. | Roadmap: varianter med fler händelser eller hårdare svält. |

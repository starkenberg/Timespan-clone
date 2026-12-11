# Roadmap

## v1.0 – Sololäge (klart)
- Komplett regelmotor, 48 kort, 16 händelser, 12 mål och 8 platser.
- Premiumgränssnitt med egna illustrationer, animationer, regelhjälp och introduktion.
- Autosparning, flera sparade spel, import och export, återställning och offlinestöd.

## v1.1 – Förfining
- Speltester med människor och justering av balansen (`rules.json`).
- Mobillayout för stående skärm.
- Engelska (`src/i18n/en.ts`).
- Valfri manuell betalning med guld.
- Ljudeffekter och musik (originalverk), med reglage för ljudnivå.

## v1.2 – Fler spellägen
- Svårighetsgrader (fler händelser, hårdare svält, högre rangkrav).
- Veckans seed / dagens utmaning.
- Kampanj med fyra krönikor i följd.

## v2.0 – Statistik och flerspelare
- Statistik och prestationer härledda ur händelseloggen.
- Lokalt flerspelarläge (`PlayerState[]`, turordning).
- Online: motorn körs på servern för validering och synkronisering via handlingslistor.
- Desktop-paketering med Tauri (statiskt `dist/`, fil-baserad `KeyValueStore`).

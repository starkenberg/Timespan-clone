/**
 * Genererar docs/CARD_DATABASE.md direkt från speldatan och språkkatalogen,
 * så att dokumentationen alltid stämmer med spelet. Kör: npm run docs:cards
 */
import { writeFileSync } from 'node:fs';
import { gameData } from '../src/data';
import type { CardEffect, Condition, Counter, EventOutcome, Resources } from '../src/engine';
import { t } from '../src/i18n';

const res = (r?: Resources, sign = '') =>
  r ? Object.entries(r).filter(([, v]) => v).map(([k, v]) => `${sign}${v} ${t(`resource.${k}`)}`).join(', ') : '';
const counter = (c: Counter, plural: boolean) => {
  switch (c.kind) {
    case 'tag': return t(plural ? 'counter.tags' : 'counter.tag', { tag: t(`tag.${c.tag}`) });
    case 'type': return plural ? t(`cardTypePlural.${c.cardType}`) : t(`cardType.${c.cardType}`);
    case 'cards': return t(plural ? 'counter.cardsPlural' : 'counter.cards');
    case 'distinctTypes': return t(plural ? 'counter.distinctTypesPlural' : 'counter.distinctTypes');
    case 'resource': return t(`resource.${c.resource}`);
    case 'folk': return 'folk';
  }
};
const cond = (c: Condition) => t('condition.min', { min: c.min, counter: counter(c.counter, c.min !== 1) });
const eff = (e: CardEffect): string => {
  switch (e.kind) {
    case 'immediate': return `När byggt: ${[res(e.gain, '+'), e.glory ? `+${e.glory} Ära` : ''].filter(Boolean).join(', ')}`;
    case 'production': return `Varje skörd: ${res(e.gain, '+')}`;
    case 'siteBonus': return `Extra vid ${t(`site.${e.site}`)}: ${res(e.gain, '+')}`;
    case 'discount': return t('effect.discount', { type: t(`cardTypePlural.${e.cardType}`), amount: e.amount, resource: t(`resource.${e.resource}`).toLowerCase() });
    case 'upkeepReduction': return t('effect.upkeepReduction', { amount: e.amount });
    case 'endScore': return `Vid spelslut: ${e.glory} Ära per ${e.per === 1 ? counter(e.counter, false) : `${e.per} ${counter(e.counter, true)}`}`;
  }
};
const out = (o?: EventOutcome) => (o ? [res(o.gain, '+'), res(o.lose, '−'), o.glory ? `${o.glory > 0 ? '+' : ''}${o.glory} Ära` : ''].filter(Boolean).join(', ') : '');

const lines: string[] = [];
lines.push('# Kortdatabas – Krönika', '');
lines.push(`> Genererad automatiskt från \`src/data/*.json\` (dataversion ${gameData.version}) med \`npm run docs:cards\`. Redigera inte för hand.`, '');
lines.push(`Totalt: ${gameData.cards.length} utvecklingskort, ${gameData.events.length} händelsekort, ${gameData.objectives.length} krönikemål, ${gameData.sites.length} platser.`, '');
lines.push('## Utvecklingskort', '');
for (const era of [1, 2, 3, 4]) {
  lines.push(`### Era ${t(`era.roman.${era}`)} – ${t(`era.${era}`)}`, '');
  lines.push('| ID | Namn | Typ | Symboler | Kostnad | Ära | Effekter | Illustration |', '|---|---|---|---|---|---|---|---|');
  for (const c of gameData.cards.filter((x) => x.era === era)) {
    lines.push(`| ${c.id} | ${t(`card.${c.id}.name`)} | ${t(`cardType.${c.type}`)} | ${c.tags.map((g) => t(`tag.${g}`)).join(', ')} | ${res(c.cost)} | ${c.glory} | ${c.effects.map(eff).join('; ') || '–'} | \`${c.art}\` |`);
  }
  lines.push('');
}
lines.push('## Händelsekort', '', '| ID | Era | Namn | Stänger | Genast | Prövning vid skörd | Om uppfyllt | Annars |', '|---|---|---|---|---|---|---|---|');
for (const e of gameData.events) {
  const imm = e.immediate ? [out(e.immediate), e.immediate.gloryPer ? `${e.immediate.gloryPer.glory} Ära per ${counter(e.immediate.gloryPer.counter, false)}` : ''].filter(Boolean).join(', ') : '–';
  lines.push(`| ${e.id} | ${t(`era.roman.${e.era}`)} | ${t(`event.${e.id}.name`)} | ${e.blocks.map((b) => t(`site.${b}`)).join(', ')} | ${imm} | ${e.check ? cond(e.check.condition) : '–'} | ${out(e.check?.pass) || '–'} | ${out(e.check?.fail) || '–'} |`);
}
lines.push('', '## Krönikemål', '', '| ID | Era | Namn | Villkor | Ära |', '|---|---|---|---|---|');
for (const o of gameData.objectives) lines.push(`| ${o.id} | ${t(`era.roman.${o.era}`)} | ${t(`objectiveDef.${o.id}.name`)} | ${cond(o.condition)} | ${o.glory} |`);
lines.push('', '## Platser', '', '| ID | Namn | Rutor | Kan stängas | Effekt |', '|---|---|---|---|---|');
for (const s of gameData.sites) lines.push(`| ${s.id} | ${t(`site.${s.id}`)} | ${s.slots} | ${s.blockable ? 'Ja' : 'Nej'} | ${t(`siteDesc.${s.id}`)} |`);
lines.push('', '## Hur man lägger till eller ändrar kort', '',
  '1. Lägg till/ändra posten i `src/data/cards.json` (id, era, typ, symboler, kostnad, Ära, effekter, illustration).',
  '2. Lägg till namn och stämningstext under `card.<id>` i `src/i18n/sv.ts`.',
  '3. Välj en befintlig illustration (`src/ui/art/motifs.tsx`) eller lägg till ett nytt motiv.',
  '4. Kör `npm test` – datan valideras (`validateGameData`) och varje korteffekt testas automatiskt.',
  '5. Kör `npm run docs:cards` för att uppdatera detta dokument.',
  '',
  'Effekttyperna (`immediate`, `production`, `siteBonus`, `discount`, `upkeepReduction`, `endScore`) tolkas av motorn – nya kort med dessa effekter kräver ingen kodändring i motorn.');
writeFileSync('docs/CARD_DATABASE.md', lines.join('\n') + '\n');
console.log('docs/CARD_DATABASE.md skriven');

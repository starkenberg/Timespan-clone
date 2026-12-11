import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gameData } from '../../src/data';
import { CARD_TYPES, RESOURCES, SITE_IDS, TAGS } from '../../src/engine';
import { has, t } from '../../src/i18n';

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(tsx?|ts)$/.test(f) ? [p] : [];
  });
}

describe('språksystem', () => {
  it('alla kort, händelser och mål har svenska namn', () => {
    for (const c of gameData.cards) {
      expect(has(`card.${c.id}.name`), c.id).toBe(true);
      expect(has(`card.${c.id}.flavor`), c.id).toBe(true);
    }
    for (const e of gameData.events) expect(has(`event.${e.id}.name`), e.id).toBe(true);
    for (const o of gameData.objectives) expect(has(`objectiveDef.${o.id}.name`), o.id).toBe(true);
  });
  it('alla platser, resurser, symboler och korttyper har namn och hjälptext', () => {
    for (const s of SITE_IDS) expect(has(`site.${s}`) && has(`siteDesc.${s}`), s).toBe(true);
    for (const r of RESOURCES) expect(has(`resource.${r}`) && has(`resourceHelp.${r}`), r).toBe(true);
    for (const tg of TAGS) expect(has(`tag.${tg}`) && has(`tagHelp.${tg}`), tg).toBe(true);
    for (const c of CARD_TYPES) expect(has(`cardType.${c}`) && has(`cardTypePlural.${c}`) && has(`cardTypeHelp.${c}`), c).toBe(true);
    for (const r of gameData.rules.ranks) expect(has(`rank.${r.id}`), r.id).toBe(true);
  });
  it('alla felorsaker från motorn har text', () => {
    const src = readFileSync('src/engine/engine.ts', 'utf8');
    for (const m of src.matchAll(/fail\('(\w+)'/g)) expect(has(`reason.${m[1]}`), m[1]).toBe(true);
  });
  it('alla statiska nycklar som används i gränssnittet finns', () => {
    const missing: string[] = [];
    for (const f of files('src/ui')) {
      const src = readFileSync(f, 'utf8');
      for (const m of src.matchAll(/\bt\('([a-zA-Z0-9_.]+)'/g)) if (!has(m[1])) missing.push(`${f}: ${m[1]}`);
    }
    expect(missing).toEqual([]);
  });
  it('parametrar ersätts', () => {
    expect(t('hud.roundOf', { round: 3 })).toBe('3 / 12');
    expect(t('finns.inte')).toBe('finns.inte');
  });
});

import { describe, expect, it } from 'vitest';
import { gameData, validateGameData, DataValidationError } from '../../src/data';
import { computeScore, IllegalActionError, normalizeSeed, shuffle, type GameData } from '../../src/engine';
import { act, END, engine, give, place, rich, setup } from './helpers';

const R = gameData.rules;

describe('speldata', () => {
  it('innehåller 48 kort, 16 händelser, 12 mål och 8 platser', () => {
    expect(gameData.cards).toHaveLength(48);
    expect(gameData.events).toHaveLength(16);
    expect(gameData.objectives).toHaveLength(12);
    expect(gameData.sites).toHaveLength(8);
    for (const era of [1, 2, 3, 4]) expect(gameData.cards.filter((c) => c.era === era)).toHaveLength(12);
  });
  it('avvisar dubbletter och okända resurser', () => {
    const dup: GameData = structuredClone(gameData);
    dup.cards.push(structuredClone(dup.cards[0]));
    expect(() => validateGameData(dup)).toThrow(DataValidationError);
    const bad: GameData = structuredClone(gameData);
    (bad.cards[0].cost as Record<string, number>).mithril = 1;
    expect(() => validateGameData(bad)).toThrow(/okänd resurs/);
    const blk: GameData = structuredClone(gameData);
    blk.events[0].blocks = ['workshop'];
    expect(() => validateGameData(blk)).toThrow(/kan inte blockera/);
  });
});

describe('slump och seed', () => {
  it('samma seed ger samma spel', () => {
    expect(engine.newGame(123)).toEqual(engine.newGame(123));
    expect(engine.newGame('krönika')).toEqual(engine.newGame('krönika'));
  });
  it('olika seed ger olika spel', () => {
    expect(engine.newGame(1).market).not.toEqual(engine.newGame(2).market);
  });
  it('blandning behåller alla element', () => {
    const [a] = shuffle([1, 2, 3, 4, 5, 6], 99);
    expect([...a].sort()).toEqual([1, 2, 3, 4, 5, 6]);
    expect(normalizeSeed('abc')).toBe(normalizeSeed('abc'));
  });
});

describe('spelstart', () => {
  const s = engine.newGame(7);
  it('startvärden', () => {
    expect(s.round).toBe(1);
    expect(s.era).toBe(1);
    expect(s.phase).toBe('work');
    expect(s.player.folk).toBe(R.startFolk);
    expect(s.player.available).toBe(R.startFolk);
    expect(s.player.glory).toBe(0);
    expect(s.player.built).toEqual([]);
  });
  it('startresurser (justerat för rundans händelse)', () => {
    const ev = engine.idx.event.get(s.currentEvent!)!;
    const expected = { food: 3, wood: 1, stone: 1, knowledge: 0, gold: 1 };
    for (const [k, v] of Object.entries(ev.immediate?.gain ?? {})) expected[k as 'food'] += v!;
    for (const [k, v] of Object.entries(ev.immediate?.lose ?? {})) expected[k as 'food'] = Math.max(0, expected[k as 'food'] - v!);
    expect(s.player.resources).toEqual(expected);
  });
  it('marknaden har fem kort från era I', () => {
    expect(s.market).toHaveLength(5);
    for (const c of s.market) expect(engine.idx.card.get(c!)!.era).toBe(1);
    expect(s.decks[1]).toHaveLength(7);
    for (const era of [2, 3, 4] as const) expect(s.decks[era]).toHaveLength(12);
  });
  it('tolv händelser – tre per era, i rätt ordning, utan dubbletter', () => {
    expect(s.eventSchedule).toHaveLength(12);
    expect(new Set(s.eventSchedule).size).toBe(12);
    s.eventSchedule.forEach((id, i) => expect(engine.idx.event.get(id)!.era).toBe(Math.floor(i / 3) + 1));
    expect(s.currentEvent).toBe(s.eventSchedule[0]);
  });
  it('ett krönikemål per era', () => {
    for (const era of [1, 2, 3, 4] as const) expect(engine.idx.objective.get(s.objectives[era])!.era).toBe(era);
  });
});

describe('arbetsplatser', () => {
  it.each([
    ['fields', 'food', 2],
    ['forest', 'wood', 2],
    ['quarry', 'stone', 2],
    ['academy', 'knowledge', 2],
  ] as const)('%s ger %s', (site, res, n) => {
    const s = setup();
    const before = s.player.resources[res];
    const after = act(s, place(site));
    expect(after.player.resources[res]).toBe(before + n);
    expect(after.player.available).toBe(s.player.available - 1);
  });

  it('platser har begränsat antal rutor', () => {
    let s = setup(1, (st) => (st.player.available = 3));
    s = act(s, place('quarry'));
    expect(engine.validate(s, place('quarry'))).toMatchObject({ ok: false, reason: 'siteFull' });
    s = act(s, place('fields'), place('fields'));
    expect(s.player.available).toBe(0);
  });

  it('kan inte placera utan arbetare', () => {
    const s = setup(1, (st) => (st.player.available = 0));
    expect(engine.validate(s, place('fields'))).toMatchObject({ ok: false, reason: 'noWorkers' });
  });

  it('stängd plats kan inte användas', () => {
    const s = setup(1, (st) => (st.currentEvent = 'e101'));
    expect(engine.validate(s, place('fields'))).toMatchObject({ ok: false, reason: 'siteBlocked' });
    expect(() => engine.applyAction(s, place('fields'))).toThrow(IllegalActionError);
  });

  it('marknaden kräver val av råvara och ger guld + råvara', () => {
    const s = setup();
    expect(engine.validate(s, place('market'))).toMatchObject({ ok: false, reason: 'chooseResource' });
    expect(engine.validate(s, place('market', { resource: 'knowledge' }))).toMatchObject({ ok: false });
    const a = act(s, place('market', { resource: 'stone' }));
    expect(a.player.resources.gold).toBe(s.player.resources.gold + 1);
    expect(a.player.resources.stone).toBe(s.player.resources.stone + 1);
  });

  it('hemmet kostar 2 föda, ger folk som arbetar först nästa runda', () => {
    let s = setup(1, (st) => give(st, { food: 5 }));
    s = act(s, place('home'));
    expect(s.player.folk).toBe(4);
    expect(s.player.resources.food).toBe(3);
    expect(s.player.available).toBe(2);
    s = act(s, END);
    expect(s.player.available).toBe(4);
  });

  it('hemmet: maxantal folk och otillräcklig föda', () => {
    expect(engine.validate(setup(1, (st) => give(st, { food: 1, gold: 0 })), place('home'))).toMatchObject({ reason: 'cannotAffordGrow' });
    // guld ersätter föda
    expect(engine.validate(setup(1, (st) => give(st, { food: 1, gold: 1 })), place('home')).ok).toBe(true);
    expect(engine.validate(setup(1, (st) => { st.player.folk = 6; give(st, { food: 9 }); }), place('home'))).toMatchObject({ reason: 'maxFolk' });
  });

  it('rådet reserverar ett kort och ger guld; max två reserverade', () => {
    let s = setup(1, (st) => (st.player.available = 3));
    const c = s.market[0]!;
    s = act(s, place('council', { cardId: c }));
    expect(s.player.reserve).toEqual([c]);
    expect(s.market[0]).toBeNull();
    expect(engine.validate(s, place('council', { cardId: c }))).toMatchObject({ reason: 'siteFull' });
    const s2 = setup(1, (st) => (st.player.reserve = ['c201', 'c202']));
    expect(engine.validate(s2, place('council', { cardId: s2.market[0]! }))).toMatchObject({ reason: 'reserveFull' });
    expect(engine.validate(setup(), place('council', { cardId: 'c401' }))).toMatchObject({ reason: 'cardNotAvailable' });
  });
});

describe('byggande och betalning', () => {
  it('kräver kort och att det finns tillgängligt', () => {
    const s = setup(1, rich);
    expect(engine.validate(s, place('workshop'))).toMatchObject({ reason: 'chooseCard' });
    expect(engine.validate(s, place('workshop', { cardId: 'c401' }))).toMatchObject({ reason: 'cardNotAvailable' });
  });

  it('betalar med egna resurser i första hand, guld ersätter föda/trä/sten', () => {
    const s = setup(1, (st) => {
      st.market[0] = 'c110'; // Stenring: 3 sten
      give(st, { stone: 1, gold: 3, wood: 0, food: 0, knowledge: 0 });
    });
    const a = act(s, place('workshop', { cardId: 'c110' }));
    expect(a.player.resources.stone).toBe(0);
    expect(a.player.resources.gold).toBe(1);
    expect(a.player.built).toContain('c110');
  });

  it('guld kan inte ersätta kunskap', () => {
    const s = setup(1, (st) => {
      st.market[0] = 'c112';
      give(st, { knowledge: 1, gold: 10 });
    });
    expect(engine.canAffordCard(s, 'c112')).toBe(false);
    expect(engine.validate(s, place('workshop', { cardId: 'c112' }))).toMatchObject({ ok: false });
  });

  it('byggplatsen är otillgänglig när inget kort har råd', () => {
    const s = setup(1, (st) => give(st, { food: 0, wood: 0, stone: 0, knowledge: 0, gold: 0 }));
    expect(engine.siteStatus(s, 'workshop')).toMatchObject({ ok: false, reason: 'nothingAffordable' });
  });

  it('kan bygga från reserven', () => {
    let s = setup(1, (st) => {
      rich(st);
      st.player.reserve = ['c205'];
    });
    s = act(s, place('workshop', { cardId: 'c205' }));
    expect(s.player.reserve).toEqual([]);
    expect(s.player.built).toEqual(['c205']);
  });
});

describe('alla korteffekter', () => {
  for (const card of gameData.cards) {
    it(`${card.id} (${card.type}) – kostnad och effekter`, () => {
      const base = setup(5, (st) => {
        rich(st);
        st.market[0] = card.id;
        st.player.available = 3;
      });
      const after = act(base, place('workshop', { cardId: card.id }));
      expect(after.player.built).toContain(card.id);
      expect(after.market).not.toContain(card.id);
      // Kostnad dragen och direkteffekter tillagda.
      for (const r of ['food', 'wood', 'stone', 'knowledge', 'gold'] as const) {
        const imm = card.effects.reduce((n, e) => n + (e.kind === 'immediate' ? (e.gain?.[r] ?? 0) : 0), 0);
        expect(after.player.resources[r]).toBe(20 - (card.cost[r] ?? 0) + imm);
      }
      const immGlory = card.effects.reduce((n, e) => n + (e.kind === 'immediate' ? (e.glory ?? 0) : 0), 0);
      expect(after.player.glory).toBe(immGlory);

      for (const e of card.effects) {
        if (e.kind === 'siteBonus') {
          const s1 = setup(5, (st) => { rich(st); st.player.built = [card.id]; });
          const extra: Record<string, string> = e.site === 'market' ? { resource: 'food' } : {};
          const s2 = act(s1, place(e.site, extra));
          const s0 = act(setup(5, rich), place(e.site, extra));
          for (const [r, n] of Object.entries(e.gain)) {
            expect(s2.player.resources[r as 'food'] - s0.player.resources[r as 'food']).toBe(n);
          }
        }
        if (e.kind === 'production') {
          const preview = engine.productionPreview(after);
          for (const [r, n] of Object.entries(e.gain)) expect(preview[r as 'food']).toBeGreaterThanOrEqual(n!);
          const s1 = setup(5, (st) => { rich(st); st.player.built = [card.id]; st.player.available = 0; });
          const s0 = setup(5, (st) => { rich(st); st.player.available = 0; });
          const p1 = act(s1, END).player.resources;
          const p0 = act(s0, END).player.resources;
          // Jämför före rundans nya händelse genom att plocka från loggen.
          const log1 = act(s1, END).log.filter((ev) => ev.t === 'ResourceGained' && ev.source === `card:${card.id}`);
          for (const [r, n] of Object.entries(e.gain)) {
            expect(log1.find((ev) => ev.t === 'ResourceGained' && ev.resource === r)).toMatchObject({ amount: n });
          }
          expect(p1).toBeDefined();
          expect(p0).toBeDefined();
        }
        if (e.kind === 'discount') {
          const target = gameData.cards.find((c) => c.type === e.cardType && (c.cost[e.resource] ?? 0) > 0 && c.id !== card.id)!;
          const s1 = setup(5, (st) => (st.player.built = [card.id]));
          expect(engine.cardCost(s1, target.id)[e.resource]).toBe(Math.max(0, target.cost[e.resource]! - e.amount));
        }
        if (e.kind === 'upkeepReduction') {
          const s1 = setup(5, (st) => (st.player.built = [card.id]));
          expect(engine.upkeepNeed(s1)).toBe(Math.max(0, s1.player.folk - e.amount));
        }
        if (e.kind === 'endScore') {
          const sc = computeScore(engine, after);
          const bonus = sc.endBonuses.find((b) => b.cardId === card.id)!;
          expect(bonus.glory).toBe(Math.floor(engine.count(after, e.counter) / e.per) * e.glory);
        }
      }
      // Tryckt Ära räknas.
      expect(computeScore(engine, after).printed).toBe(card.glory);
    });
  }

  it('rabatter går aldrig under noll och staplas', () => {
    const s = setup(1, (st) => (st.player.built = ['c107', 'c205']));
    expect(engine.cardCost(s, 'c101').wood).toBe(0);
    expect(engine.cardCost(s, 'c206')).toMatchObject({ stone: 1, wood: 0 });
  });
});

describe('rundans slut', () => {
  it('vila: oplacerade arbetare ger föda', () => {
    const s = setup(1, (st) => give(st, { food: 0 }));
    const a = act(s, END);
    expect(a.log.find((e) => e.t === 'WorkersRested')).toMatchObject({ count: 3 });
  });

  it('underhåll: 1 föda per folk, svält kostar 2 Ära per saknad föda', () => {
    const s = setup(1, (st) => {
      give(st, { food: 0 });
      st.player.available = 0;
    });
    const a = act(s, END);
    expect(a.log.find((e) => e.t === 'UpkeepPaid')).toMatchObject({ food: 0, missing: 3 });
    expect(computeScore(engine, a).starvation).toBe(-6);
  });

  it('marknaden: vänstraste kortet kastas och marknaden fylls på', () => {
    const s = setup(3, (st) => (st.player.available = 0));
    const first = s.market[0];
    const a = act(s, END);
    expect(a.discard).toContain(first);
    expect(a.market).toHaveLength(5);
    expect(a.market).not.toContain(first);
    expect(a.market.slice(0, 4)).toEqual(s.market.slice(1));
  });

  it('marknaden: tomma platser tas bort innan påfyllning', () => {
    let s = setup(3, (st) => { rich(st); st.player.available = 1; });
    const built = s.market[2]!;
    s = act(s, place('workshop', { cardId: built }), END);
    expect(s.market.filter(Boolean)).toHaveLength(5);
    expect(s.discard).toHaveLength(1);
  });

  it('eraskifte efter runda 3: målet poängsätts och marknaden byts', () => {
    let s = setup(3);
    for (let i = 0; i < 3; i++) s = act(s, END);
    expect(s.round).toBe(4);
    expect(s.era).toBe(2);
    expect(s.objectiveResults[1]).not.toBeNull();
    for (const c of s.market) expect(engine.idx.card.get(c!)!.era).toBe(2);
    expect(s.log.some((e) => e.t === 'EraChanged' && e.era === 2)).toBe(true);
  });

  it('spelet slutar efter runda 12', () => {
    let s = setup(3);
    for (let i = 0; i < 12; i++) s = act(s, END);
    expect(s.phase).toBe('gameOver');
    expect(s.round).toBe(12);
    expect(s.log.at(-1)).toMatchObject({ t: 'GameEnded' });
    expect(engine.validate(s, END)).toMatchObject({ ok: false, reason: 'gameOver' });
    expect(engine.legalActions(s)).toEqual([]);
    expect(Object.values(s.objectiveResults).every((v) => v !== null)).toBe(true);
  });
});

describe('alla händelser', () => {
  for (const ev of gameData.events) {
    it(`${ev.id} – stänger ${ev.blocks.join(', ')} och har rätt effekt`, () => {
      const s0 = setup(9, (st) => {
        st.eventSchedule[1] = ev.id;
        give(st, { food: 10, wood: 10, stone: 10, knowledge: 0, gold: 0 });
        st.player.built = ['c109', 'c206', 'c210', 'c307', 'c101', 'c201', 'c408', 'c111', 'c209', 'c305', 'c106', 'c203', 'c303'];
        st.player.available = 0;
      });
      const s1 = act(s0, END); // runda 2 börjar med händelsen
      expect(s1.currentEvent).toBe(ev.id);
      for (const b of ev.blocks) expect(engine.siteStatus(s1, b)).toMatchObject({ ok: false, reason: 'siteBlocked' });
      const srcLog = (st: typeof s1) => st.log.filter((e) => 'source' in e && e.source === `event:${ev.id}`);
      if (ev.immediate) {
        expect(srcLog(s1).length).toBeGreaterThan(0);
      }
      if (ev.check) {
        // Spelaren uppfyller alla villkor (många symboler) → pass
        const s2 = act({ ...s1, player: { ...s1.player, available: 0 } }, END);
        expect(s2.log.find((e) => e.t === 'EventChecked' && e.eventId === ev.id)).toMatchObject({ passed: true });
        // Utan kort → fail
        const f1 = act(setup(9, (st) => { st.eventSchedule[1] = ev.id; st.player.available = 0; give(st, { food: 10, wood: 10 }); }), END);
        const f2 = act({ ...f1, player: { ...f1.player, available: 0 } }, END);
        const passed = engine.conditionMet(f1, ev.check.condition);
        expect(f2.log.find((e) => e.t === 'EventChecked' && e.eventId === ev.id)).toMatchObject({ passed });
        if (!passed && ev.check.fail?.glory) expect(computeScore(engine, f2).events).toBe(ev.check.fail.glory);
      }
    });
  }
});

describe('krönikemål', () => {
  for (const o of gameData.objectives) {
    it(`${o.id} poängsätts vid erans slut`, () => {
      const make = (achieve: boolean) => {
        let s = setup(11, (st) => {
          st.objectives[1] = o.id;
          st.player.available = 0;
          give(st, { food: 30 });
          if (achieve) {
            const c = o.condition.counter;
            if (c.kind === 'folk') st.player.folk = o.condition.min;
            else if (c.kind === 'resource') give(st, { [c.resource]: o.condition.min + 30 });
            else st.player.built = gameData.cards.slice(0, 48).map((x) => x.id);
          }
        });
        for (let i = 0; i < 3; i++) s = act({ ...s, player: { ...s.player, available: 0 } }, END);
        return s;
      };
      const yes = make(true);
      expect(yes.objectiveResults[1]).toBe(true);
      expect(computeScore(engine, yes).objectiveTotal).toBe(o.glory);
      const no = make(false);
      const met = no.objectiveResults[1];
      expect(computeScore(engine, no).objectiveTotal).toBe(met ? o.glory : 0);
    });
  }
});

describe('poängräkning', () => {
  it('summan motsvarar delarna och rang följer gränser', () => {
    let s = setup(13, (st) => { st.player.built = ['c110', 'c203', 'c112']; give(st, { wood: 4, stone: 2, food: 9 }); });
    for (let i = 0; i < 12; i++) s = act({ ...s, player: { ...s.player, available: 0 } }, END);
    const sc = computeScore(engine, s);
    expect(sc.total).toBe(sc.cardEffects + sc.events + sc.starvation + sc.printed + sc.endBonusTotal + sc.objectiveTotal + sc.leftover);
    expect(sc.printed).toBe(5 + 1 + 1);
    expect(sc.endBonuses).toEqual([{ cardId: 'c203', glory: 2 }]);
    const gameEnded = s.log.at(-1);
    expect(gameEnded).toMatchObject({ t: 'GameEnded', total: sc.total, rank: sc.rank });
  });
  it('föda räknas inte bland överblivna resurser', () => {
    const s = setup(1, (st) => give(st, { food: 30, wood: 3, stone: 3, knowledge: 0, gold: 0 }));
    expect(computeScore(engine, s).leftover).toBe(2);
  });
});

describe('oföränderlighet', () => {
  it('applyAction muterar inte indata', () => {
    const s = setup();
    const copy = structuredClone(s);
    act(s, place('fields'), END);
    expect(s).toEqual(copy);
  });
});

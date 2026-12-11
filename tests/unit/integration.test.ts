import { describe, expect, it } from 'vitest';
import { computeScore, IllegalActionError, RESOURCES, SITE_IDS, type GameAction } from '../../src/engine';
import { greedyBot, playGame, randomBot } from '../../src/app/bots';
import { engine } from './helpers';

describe('hela spelomgångar (seedade)', () => {
  it('300 slumpade omgångar når ett giltigt slut utan regelbrott', () => {
    for (let seed = 1000; seed < 1300; seed++) {
      let state = engine.newGame(seed);
      let steps = 0;
      let rng = seed;
      while (state.phase !== 'gameOver') {
        const legal = engine.legalActions(state);
        for (const a of legal) expect(engine.validate(state, a).ok).toBe(true);
        // Alla platser som inte finns i listan ska vara ogiltiga.
        for (const site of SITE_IDS) {
          if (!legal.some((a) => a.type === 'PLACE_WORKER' && a.site === site)) {
            expect(engine.siteStatus(state, site).ok && site !== 'market' && site !== 'workshop' && site !== 'council').toBe(false);
          }
        }
        const [a, n] = randomBot(engine, state, rng);
        rng = n;
        state = engine.applyAction(state, a).state;
        for (const r of RESOURCES) expect(state.player.resources[r]).toBeGreaterThanOrEqual(0);
        expect(state.player.folk).toBeLessThanOrEqual(6);
        expect(state.player.reserve.length).toBeLessThanOrEqual(2);
        expect(++steps).toBeLessThan(200);
      }
      expect(state.round).toBe(12);
      const ended = state.log.filter((e) => e.t === 'GameEnded');
      expect(ended).toHaveLength(1);
      // Inget kort finns på två ställen.
      const all = [...state.player.built, ...state.player.reserve, ...state.discard, ...state.market.filter(Boolean), ...Object.values(state.decks).flat()];
      expect(new Set(all).size).toBe(all.length);
    }
  });

  it('omspelning av handlingslistan ger identiskt slutläge', () => {
    for (const seed of [5, 77, 901]) {
      const { state, actions } = playGame(engine, seed, greedyBot);
      let replay = engine.newGame(seed);
      for (const a of actions) replay = engine.applyAction(replay, a).state;
      expect(replay).toEqual(state);
      expect(computeScore(engine, replay)).toEqual(computeScore(engine, state));
    }
  });

  it('girig testspelare uppnår rimliga resultat', () => {
    const { score, state } = playGame(engine, 2024, greedyBot);
    expect(state.phase).toBe('gameOver');
    expect(score.total).toBeGreaterThan(30);
  });
});

describe('ogiltiga handlingar', () => {
  const s = engine.newGame(55);
  const bad: GameAction[] = [
    { type: 'PLACE_WORKER', site: 'nowhere' as never },
    { type: 'PLACE_WORKER', site: 'workshop', cardId: 'c999' },
    { type: 'PLACE_WORKER', site: 'market', resource: 'gold' as never },
    { type: 'BOGUS' } as unknown as GameAction,
  ];
  it.each(bad.map((b) => [JSON.stringify(b), b]))('%s avvisas', (_n, a) => {
    expect(engine.validate(s, a as GameAction).ok).toBe(false);
    expect(() => engine.applyAction(s, a as GameAction)).toThrow(IllegalActionError);
  });
});

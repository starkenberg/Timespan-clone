/**
 * Genererar seedade sparfiler som används av Playwright-testerna.
 * Körs med `npm run fixtures` (ingår i simuleringssviten).
 */
import { writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { engine, type GameAction } from '../../src/engine';
import { greedyBot } from '../../src/app/bots';
import { SAVE_FORMAT, SAVE_VERSION, type SaveFile } from '../../src/persistence/saves';

function make(id: string, name: string, seed: number, stopAt: (round: number, phaseOver: boolean) => boolean): SaveFile {
  let state = engine.newGame(seed);
  const actions: GameAction[] = [];
  let rng = 1;
  while (!stopAt(state.round, state.phase === 'gameOver') && state.phase !== 'gameOver') {
    const [a, n] = greedyBot(engine, state, rng);
    rng = n;
    actions.push(a);
    state = engine.applyAction(state, a).state;
  }
  const now = new Date('2026-01-01T12:00:00Z').toISOString();
  return { format: SAVE_FORMAT, version: SAVE_VERSION, id, name, createdAt: now, updatedAt: now, dataVersion: engine.data.version, seed, actions, state };
}

it('skriver fixturer', () => {
  const dir = new URL('../e2e/fixtures/', import.meta.url);
  writeFileSync(new URL('midgame.json', dir), JSON.stringify(make('fixture-mid', 'Mittspel', 4242, (r) => r >= 7)));
  writeFileSync(new URL('era-end.json', dir), JSON.stringify(make('fixture-era', 'Erans slut', 4242, (r) => r >= 3)));
  writeFileSync(new URL('lastround.json', dir), JSON.stringify(make('fixture-last', 'Sista rundan', 4242, (r) => r >= 12)));
  writeFileSync(new URL('finished.json', dir), JSON.stringify(make('fixture-done', 'Avslutat', 4242, (_r, over) => over)));
});

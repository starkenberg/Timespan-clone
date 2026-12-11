import { engine, type GameAction, type GameState, type Resources } from '../../src/engine';

export { engine };

/** Skapar ett nytt spel och låter testet justera tillståndet. */
export function setup(seed = 42, mut?: (s: GameState) => void): GameState {
  const s = structuredClone(engine.newGame(seed));
  // Neutral händelse som standard: inga stängda platser i tester om inte annat anges.
  s.currentEvent = null;
  mut?.(s);
  return s;
}

export function give(s: GameState, r: Resources) {
  for (const [k, v] of Object.entries(r)) s.player.resources[k as keyof typeof s.player.resources] = v as number;
}

export function rich(s: GameState) {
  give(s, { food: 20, wood: 20, stone: 20, knowledge: 20, gold: 20 });
}

export function act(s: GameState, ...actions: GameAction[]): GameState {
  let st = s;
  for (const a of actions) st = engine.applyAction(st, a).state;
  return st;
}

export const place = (site: string, extra: Record<string, string> = {}): GameAction =>
  ({ type: 'PLACE_WORKER', site, ...extra }) as GameAction;

export const END: GameAction = { type: 'END_WORK' };

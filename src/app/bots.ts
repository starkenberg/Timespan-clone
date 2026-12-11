/**
 * Automatiska testspelare. Används av integrationstester och balanssimuleringar.
 * De är INTE motståndare i spelet (soloversionen har ingen AI-motståndare).
 */
import { computeScore, nextRandom, type Engine, type GameAction, type GameState } from '../engine';

export type Bot = (engine: Engine, state: GameState, rng: number) => [GameAction, number];

/** Väljer en slumpvis giltig handling (END_WORK med låg sannolikhet). */
export const randomBot: Bot = (engine, state, rng) => {
  const actions = engine.legalActions(state);
  const places = actions.filter((a) => a.type === 'PLACE_WORKER');
  const [v, n] = nextRandom(rng);
  if (places.length === 0 || v < 0.1) return [{ type: 'END_WORK' }, n];
  const [v2, n2] = nextRandom(n);
  return [places[Math.floor(v2 * places.length)], n2];
};

function heuristic(engine: Engine, s: GameState): number {
  const sc = computeScore(engine, s);
  const remaining = engine.data.rules.rounds - s.round + (s.phase === 'gameOver' ? 0 : 1);
  const r = s.player.resources;
  const prod = engine.productionPreview(s);
  const prodValue = prod.food * 0.6 + prod.wood * 0.7 + prod.stone * 0.8 + prod.knowledge * 0.8 + prod.gold * 0.9;
  let h = sc.total;
  if (s.phase !== 'gameOver') {
    h += r.food * 0.45 + r.wood * 0.55 + r.stone * 0.6 + r.knowledge * 0.6 + r.gold * 0.7;
    h += prodValue * remaining * 0.8;
    h += s.player.folk * Math.max(0, remaining - 1) * 0.9;
    h += s.player.reserve.length * 0.5;
    const deficit = engine.upkeepNeed(s) - r.food;
    if (deficit > 0) h -= deficit * 1.5;
  }
  return h;
}

/** Girig spelare: väljer handlingen med bäst heuristiskt värde ett steg framåt. */
export const greedyBot: Bot = (engine, state, rng) => {
  let best: GameAction = { type: 'END_WORK' };
  let bestV = -Infinity;
  for (const a of engine.legalActions(state)) {
    const next = engine.applyAction(state, a).state;
    let v = heuristic(engine, next);
    if (a.type === 'END_WORK' && state.player.available > 0) v -= 0.5 * state.player.available;
    if (v > bestV) {
      bestV = v;
      best = a;
    }
  }
  return [best, rng];
};

export function playGame(engine: Engine, seed: number, bot: Bot, maxSteps = 500) {
  let state = engine.newGame(seed);
  let rng = seed ^ 0x9e3779b9;
  const actions: GameAction[] = [];
  for (let i = 0; i < maxSteps && state.phase !== 'gameOver'; i++) {
    const [a, n] = bot(engine, state, rng);
    rng = n;
    actions.push(a);
    state = engine.applyAction(state, a).state;
  }
  return { state, actions, score: computeScore(engine, state) };
}

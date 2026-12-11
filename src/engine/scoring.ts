/**
 * Poängberäkning. Resultatsidan bygger enbart på denna beräkning.
 */
import type { Engine } from './engine';
import { RESOURCES, type Era, type GameState } from './types';

export interface ScoreBreakdown {
  /** Ära från kortens direkteffekter. */
  cardEffects: number;
  /** Ära (+/−) från händelser. */
  events: number;
  /** Förlorad Ära p.g.a. svält (negativt tal). */
  starvation: number;
  /** Tryckt Ära på byggda kort. */
  printed: number;
  /** Slutbonusar per kort. */
  endBonuses: { cardId: string; glory: number }[];
  endBonusTotal: number;
  objectives: { era: Era; objectiveId: string; achieved: boolean | null; glory: number }[];
  objectiveTotal: number;
  leftoverResources: number;
  leftover: number;
  total: number;
  rank: string;
}

export function computeScore(engine: Engine, state: GameState): ScoreBreakdown {
  const { idx, data } = engine;
  let cardEffects = 0;
  let events = 0;
  let starvation = 0;
  for (const e of state.log) {
    if (e.t !== 'GloryChanged') continue;
    if (e.source.startsWith('card:')) cardEffects += e.amount;
    else if (e.source.startsWith('event:')) events += e.amount;
    else if (e.source === 'starvation') starvation += e.amount;
  }
  let printed = 0;
  const endBonuses: ScoreBreakdown['endBonuses'] = [];
  for (const id of state.player.built) {
    const c = idx.card.get(id)!;
    printed += c.glory;
    for (const eff of c.effects) {
      if (eff.kind === 'endScore') {
        const glory = Math.floor(engine.count(state, eff.counter) / eff.per) * eff.glory;
        endBonuses.push({ cardId: id, glory });
      }
    }
  }
  const endBonusTotal = endBonuses.reduce((n, b) => n + b.glory, 0);
  const objectives = ([1, 2, 3, 4] as Era[]).map((era) => {
    const id = state.objectives[era];
    const achieved = state.objectiveResults[era];
    return { era, objectiveId: id, achieved, glory: achieved ? idx.objective.get(id)!.glory : 0 };
  });
  const objectiveTotal = objectives.reduce((n, o) => n + o.glory, 0);
  const leftoverResources = RESOURCES.filter((r) => !data.rules.leftoverExcludes.includes(r)).reduce(
    (n, r) => n + state.player.resources[r],
    0,
  );
  const leftover = Math.floor(leftoverResources / data.rules.leftoverPer);
  const total = cardEffects + events + starvation + printed + endBonusTotal + objectiveTotal + leftover;
  return {
    cardEffects,
    events,
    starvation,
    printed,
    endBonuses,
    endBonusTotal,
    objectives,
    objectiveTotal,
    leftoverResources,
    leftover,
    total,
    rank: rankFor(engine, total),
  };
}

export function rankFor(engine: Engine, total: number): string {
  const ranks = [...engine.data.rules.ranks].sort((a, b) => a.min - b.min);
  let r = ranks[0].id;
  for (const k of ranks) if (total >= k.min) r = k.id;
  return r;
}

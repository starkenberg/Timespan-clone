/**
 * Krönika – regelmotorn.
 *
 * Den enda auktoriteten för spelets regler. Alla förändringar av tillståndet sker
 * genom `applyAction`, som först validerar handlingen. Motorn är ren: samma
 * tillstånd + handling ger alltid samma resultat (slump via lagrat RNG-tillstånd).
 */
import { indexData } from '../data';
import { computeScore } from './scoring';
import { nextRandom, normalizeSeed, shuffle } from './rng';
import {
  BASIC_RESOURCES,
  IllegalActionError,
  RESOURCES,
  type BasicResource,
  type CardDef,
  type Condition,
  type Counter,
  type Era,
  type EventOutcome,
  type GameAction,
  type GameData,
  type GameEvent,
  type GameState,
  type PlaceWorkerAction,
  type Resource,
  type Resources,
  type SiteDef,
  type SiteId,
  type ValidationResult,
} from './types';

export const STATE_SCHEMA = 1;

type Index = ReturnType<typeof indexData>;

export interface StepResult {
  state: GameState;
  events: GameEvent[];
}

export interface Engine {
  readonly data: GameData;
  readonly idx: Index;
  newGame(seed: number | string): GameState;
  validate(state: GameState, action: GameAction): ValidationResult;
  applyAction(state: GameState, action: GameAction): StepResult;
  legalActions(state: GameState): GameAction[];
  /** Varför en plats kan/inte kan användas just nu (för gränssnittet). */
  siteStatus(state: GameState, site: SiteId): ValidationResult;
  cardCost(state: GameState, cardId: string): Required<Resources>;
  canAffordCard(state: GameState, cardId: string): boolean;
  /** Hur kortet skulle betalas (egna resurser först, sedan guld). `null` = inte råd. */
  paymentFor(state: GameState, cardId: string): Required<Resources> | null;
  count(state: GameState, counter: Counter): number;
  conditionMet(state: GameState, condition: Condition): boolean;
  blockedSites(state: GameState): SiteId[];
  occupancy(state: GameState, site: SiteId): number;
  upkeepNeed(state: GameState): number;
  productionPreview(state: GameState): Required<Resources>;
  buildableCards(state: GameState): string[];
}

const zero = (): Required<Resources> => ({ food: 0, wood: 0, stone: 0, knowledge: 0, gold: 0 });

function ok(): ValidationResult {
  return { ok: true };
}
function fail(reason: string, params?: Record<string, string | number>): ValidationResult {
  return { ok: false, reason, params };
}

export function createEngine(data: GameData): Engine {
  const idx = indexData(data);
  const R = data.rules;

  const card = (id: string): CardDef => {
    const c = idx.card.get(id);
    if (!c) throw new Error(`Okänt kort ${id}`);
    return c;
  };
  const site = (id: SiteId): SiteDef => {
    const s = idx.site.get(id);
    if (!s) throw new Error(`Okänd plats ${id}`);
    return s;
  };

  /* ---------------- Räknare & villkor ---------------- */

  function count(state: GameState, counter: Counter): number {
    const built = state.player.built.map(card);
    switch (counter.kind) {
      case 'tag':
        return built.reduce((n, c) => n + c.tags.filter((t) => t === counter.tag).length, 0);
      case 'type':
        return built.filter((c) => c.type === counter.cardType).length;
      case 'cards':
        return built.length;
      case 'distinctTypes':
        return new Set(built.map((c) => c.type)).size;
      case 'resource':
        return state.player.resources[counter.resource];
      case 'folk':
        return state.player.folk;
    }
  }

  const conditionMet = (state: GameState, c: Condition) => count(state, c.counter) >= c.min;

  /* ---------------- Kostnader ---------------- */

  function cardCost(state: GameState, cardId: string): Required<Resources> {
    const def = card(cardId);
    const cost = { ...zero(), ...def.cost } as Required<Resources>;
    for (const b of state.player.built) {
      for (const e of card(b).effects) {
        if (e.kind === 'discount' && e.cardType === def.type) {
          cost[e.resource] = Math.max(0, cost[e.resource] - e.amount);
        }
      }
    }
    return cost;
  }

  /**
   * Betalningsplan: egna råvaror först, sedan guld som ersätter saknad
   * föda/trä/sten 1:1. Kunskap kan aldrig ersättas.
   */
  function paymentPlan(have: Record<Resource, number>, cost: Required<Resources>): Required<Resources> | null {
    const pay = zero();
    let goldNeeded = cost.gold;
    if (have.gold < goldNeeded) return null;
    if (have.knowledge < cost.knowledge) return null;
    pay.knowledge = cost.knowledge;
    for (const r of BASIC_RESOURCES) {
      const own = Math.min(have[r], cost[r]);
      pay[r] = own;
      goldNeeded += cost[r] - own;
    }
    if (have.gold < goldNeeded) return null;
    pay.gold = goldNeeded;
    return pay;
  }

  const canAffordCard = (state: GameState, cardId: string) =>
    paymentPlan(state.player.resources, cardCost(state, cardId)) !== null;

  function canAffordPlain(state: GameState, cost: Resources): boolean {
    return paymentPlan(state.player.resources, { ...zero(), ...cost } as Required<Resources>) !== null;
  }

  /* ---------------- Platser ---------------- */

  function blockedSites(state: GameState): SiteId[] {
    if (!state.currentEvent) return [];
    return idx.event.get(state.currentEvent)?.blocks ?? [];
  }

  const occupancy = (state: GameState, s: SiteId) => state.placements.filter((p) => p.site === s).length;

  function buildableCards(state: GameState): string[] {
    const candidates = [...state.market.filter((c): c is string => c !== null), ...state.player.reserve];
    return candidates.filter((c) => canAffordCard(state, c));
  }

  function siteStatus(state: GameState, s: SiteId): ValidationResult {
    if (state.phase !== 'work') return fail('wrongPhase');
    if (state.player.available <= 0) return fail('noWorkers');
    const def = site(s);
    if (blockedSites(state).includes(s)) return fail('siteBlocked');
    if (occupancy(state, s) >= def.slots) return fail('siteFull');
    const a = def.action;
    switch (a.kind) {
      case 'build':
        if (buildableCards(state).length === 0) return fail('nothingAffordable');
        return ok();
      case 'grow':
        if (state.player.folk >= Math.min(a.max, R.maxFolk)) return fail('maxFolk', { max: R.maxFolk });
        if (!canAffordPlain(state, a.cost)) return fail('cannotAffordGrow');
        return ok();
      case 'reserve':
        if (state.player.reserve.length >= a.maxReserve) return fail('reserveFull', { max: a.maxReserve });
        if (state.market.every((c) => c === null)) return fail('marketEmpty');
        return ok();
      default:
        return ok();
    }
  }

  function validate(state: GameState, action: GameAction): ValidationResult {
    if (state.phase === 'gameOver') return fail('gameOver');
    if (action.type === 'END_WORK') return ok();
    if (action.type !== 'PLACE_WORKER') return fail('unknownAction');
    if (!idx.site.has(action.site)) return fail('unknownSite');
    const st = siteStatus(state, action.site);
    if (!st.ok) return st;
    const a = site(action.site).action;
    if (a.kind === 'market') {
      if (!action.resource || !(BASIC_RESOURCES as readonly string[]).includes(action.resource))
        return fail('chooseResource');
    }
    if (a.kind === 'build') {
      if (!action.cardId) return fail('chooseCard');
      const inMarket = state.market.includes(action.cardId);
      const inReserve = state.player.reserve.includes(action.cardId);
      if (!inMarket && !inReserve) return fail('cardNotAvailable');
      if (!canAffordCard(state, action.cardId)) return fail('cannotAffordCard');
    }
    if (a.kind === 'reserve') {
      if (!action.cardId) return fail('chooseCard');
      if (!state.market.includes(action.cardId)) return fail('cardNotAvailable');
    }
    return ok();
  }

  function legalActions(state: GameState): GameAction[] {
    if (state.phase !== 'work') return [];
    const out: GameAction[] = [];
    for (const s of data.sites) {
      if (!siteStatus(state, s.id).ok) continue;
      const a = s.action;
      if (a.kind === 'market') {
        for (const r of BASIC_RESOURCES) out.push({ type: 'PLACE_WORKER', site: s.id, resource: r });
      } else if (a.kind === 'build') {
        for (const c of buildableCards(state)) out.push({ type: 'PLACE_WORKER', site: s.id, cardId: c });
      } else if (a.kind === 'reserve') {
        for (const c of state.market) if (c) out.push({ type: 'PLACE_WORKER', site: s.id, cardId: c });
      } else {
        out.push({ type: 'PLACE_WORKER', site: s.id });
      }
    }
    out.push({ type: 'END_WORK' });
    return out;
  }

  /* ---------------- Mutationer (på en klon) ---------------- */

  class Ctx {
    events: GameEvent[] = [];
    constructor(public s: GameState) {}
    emit(e: GameEvent) {
      this.events.push(e);
    }
    gain(res: Resources | undefined, source: string) {
      if (!res) return;
      for (const r of RESOURCES) {
        const n = res[r] ?? 0;
        if (n > 0) {
          this.s.player.resources[r] += n;
          this.emit({ t: 'ResourceGained', resource: r, amount: n, source });
        }
      }
    }
    spend(res: Resources, source: string) {
      for (const r of RESOURCES) {
        const n = res[r] ?? 0;
        if (n > 0) {
          if (this.s.player.resources[r] < n) throw new Error('Intern fel: negativ resurs');
          this.s.player.resources[r] -= n;
          this.emit({ t: 'ResourceSpent', resource: r, amount: n, source });
        }
      }
    }
    lose(res: Resources | undefined, source: string) {
      if (!res) return;
      for (const r of RESOURCES) {
        const want = res[r] ?? 0;
        const n = Math.min(want, this.s.player.resources[r]);
        if (n > 0) {
          this.s.player.resources[r] -= n;
          this.emit({ t: 'ResourceLost', resource: r, amount: n, source });
        }
      }
    }
    glory(amount: number, source: string) {
      if (!amount) return;
      this.s.player.glory += amount;
      this.emit({ t: 'GloryChanged', amount, source });
    }
    outcome(o: EventOutcome | undefined, source: string) {
      if (!o) return;
      this.gain(o.gain, source);
      this.lose(o.lose, source);
      if (o.glory) this.glory(o.glory, source);
    }
  }

  function draw(s: GameState, era: Era, n: number): string[] {
    const drawn = s.decks[era].splice(0, n);
    return drawn;
  }

  function startRound(ctx: Ctx) {
    const s = ctx.s;
    s.round += 1;
    const era = (Math.floor((s.round - 1) / R.roundsPerEra) + 1) as Era;
    if (era !== s.era) {
      s.era = era;
      ctx.emit({ t: 'EraChanged', era });
    }
    s.phase = 'work';
    s.placements = [];
    s.player.available = s.player.folk;
    ctx.emit({ t: 'RoundStarted', round: s.round, era: s.era });
    const evId = s.eventSchedule[s.round - 1];
    s.currentEvent = evId;
    const ev = idx.event.get(evId)!;
    ctx.emit({ t: 'EventRevealed', eventId: evId, round: s.round });
    for (const b of ev.blocks) ctx.emit({ t: 'SiteBlocked', site: b });
    if (ev.immediate) {
      const src = `event:${evId}`;
      ctx.outcome(ev.immediate, src);
      if (ev.immediate.gloryPer) {
        ctx.glory(count(s, ev.immediate.gloryPer.counter) * ev.immediate.gloryPer.glory, src);
      }
    }
  }

  function newGame(seedInput: number | string): GameState {
    const seed = normalizeSeed(seedInput);
    let rng = seed || 1;
    const decks = {} as Record<Era, string[]>;
    const objectives = {} as Record<Era, string>;
    const schedule: string[] = [];
    for (const era of [1, 2, 3, 4] as Era[]) {
      const [deck, r1] = shuffle(
        data.cards.filter((c) => c.era === era).map((c) => c.id),
        rng,
      );
      decks[era] = deck;
      const [evs, r2] = shuffle(
        data.events.filter((e) => e.era === era).map((e) => e.id),
        r1,
      );
      schedule.push(...evs.slice(0, R.roundsPerEra));
      const objs = data.objectives.filter((o) => o.era === era);
      const [v, r3] = nextRandom(r2);
      objectives[era] = objs[Math.floor(v * objs.length)].id;
      rng = r3;
    }
    const resources = { ...zero(), ...R.startResources } as Record<Resource, number>;
    const state: GameState = {
      schema: STATE_SCHEMA,
      dataVersion: data.version,
      seed,
      rngState: rng,
      round: 0,
      era: 1,
      phase: 'work',
      player: { resources, glory: 0, folk: R.startFolk, available: 0, built: [], reserve: [] },
      decks,
      market: [],
      discard: [],
      eventSchedule: schedule,
      currentEvent: null,
      objectives,
      objectiveResults: { 1: null, 2: null, 3: null, 4: null },
      placements: [],
      actionCount: 0,
      log: [],
    };
    const ctx = new Ctx(state);
    ctx.emit({ t: 'GameStarted', seed });
    state.market = draw(state, 1, R.marketSize);
    ctx.emit({ t: 'MarketRefilled', cards: [...state.market] as string[] });
    startRound(ctx);
    state.log.push(...ctx.events);
    return state;
  }

  function placeWorker(ctx: Ctx, action: PlaceWorkerAction) {
    const s = ctx.s;
    const def = site(action.site);
    s.player.available -= 1;
    s.placements.push({ site: action.site, order: s.placements.length + 1 });
    ctx.emit({ t: 'WorkerPlaced', site: action.site, round: s.round });
    const src = `site:${action.site}`;
    const a = def.action;
    switch (a.kind) {
      case 'gain':
        ctx.gain(a.gain, src);
        break;
      case 'market':
        ctx.gain({ gold: a.gold }, src);
        ctx.gain({ [action.resource as BasicResource]: a.choiceAmount }, src);
        break;
      case 'build': {
        const id = action.cardId!;
        const plan = paymentPlan(s.player.resources, cardCost(s, id))!;
        ctx.spend(plan, `card:${id}`);
        const fromReserve = !s.market.includes(id);
        if (fromReserve) s.player.reserve = s.player.reserve.filter((c) => c !== id);
        else s.market = s.market.map((c) => (c === id ? null : c));
        s.player.built.push(id);
        ctx.emit({ t: 'CardBuilt', cardId: id, fromReserve });
        for (const e of card(id).effects) {
          if (e.kind === 'immediate') {
            ctx.gain(e.gain, `card:${id}`);
            if (e.glory) ctx.glory(e.glory, `card:${id}`);
          }
        }
        break;
      }
      case 'grow': {
        const plan = paymentPlan(s.player.resources, { ...zero(), ...a.cost } as Required<Resources>)!;
        ctx.spend(plan, src);
        s.player.folk += 1;
        ctx.emit({ t: 'FolkGrown', folk: s.player.folk });
        break;
      }
      case 'reserve': {
        const id = action.cardId!;
        s.market = s.market.map((c) => (c === id ? null : c));
        s.player.reserve.push(id);
        ctx.emit({ t: 'CardReserved', cardId: id });
        ctx.gain({ gold: a.gold }, src);
        break;
      }
    }
    // Platsbonusar från byggda kort.
    for (const b of s.player.built) {
      for (const e of card(b).effects) {
        if (e.kind === 'siteBonus' && e.site === action.site) ctx.gain(e.gain, `card:${b}`);
      }
    }
  }

  function productionPreview(state: GameState): Required<Resources> {
    const out = zero();
    for (const b of state.player.built)
      for (const e of card(b).effects)
        if (e.kind === 'production') for (const r of RESOURCES) out[r] += e.gain[r] ?? 0;
    return out;
  }

  function upkeepNeed(state: GameState): number {
    let red = 0;
    for (const b of state.player.built)
      for (const e of card(b).effects) if (e.kind === 'upkeepReduction') red += e.amount;
    return Math.max(0, state.player.folk * R.foodPerFolk - red);
  }

  function endRound(ctx: Ctx) {
    const s = ctx.s;
    // 1. Vila – oplacerade arbetare samlar föda.
    if (s.player.available > 0) {
      ctx.emit({ t: 'WorkersRested', count: s.player.available });
      ctx.gain({ food: s.player.available * R.restFood }, 'rest');
      s.player.available = 0;
    }
    // 2. Skörd – produktion från kort.
    for (const b of s.player.built)
      for (const e of card(b).effects) if (e.kind === 'production') ctx.gain(e.gain, `card:${b}`);
    // 3. Händelsens prövning.
    const ev = s.currentEvent ? idx.event.get(s.currentEvent) : undefined;
    if (ev?.check) {
      const passed = conditionMet(s, ev.check.condition);
      ctx.emit({ t: 'EventChecked', eventId: ev.id, passed });
      ctx.outcome(passed ? ev.check.pass : ev.check.fail, `event:${ev.id}`);
    }
    // 4. Underhåll – folket måste äta.
    const need = upkeepNeed(s);
    const paid = Math.min(need, s.player.resources.food);
    if (paid > 0) {
      s.player.resources.food -= paid;
      ctx.emit({ t: 'ResourceSpent', resource: 'food', amount: paid, source: 'upkeep' });
    }
    const missing = need - paid;
    ctx.emit({ t: 'UpkeepPaid', food: paid, missing });
    if (missing > 0) ctx.glory(-missing * R.starvationGlory, 'starvation');
    ctx.emit({ t: 'RoundEnded', round: s.round });

    const eraEnd = s.round % R.roundsPerEra === 0;
    if (eraEnd) {
      const objId = s.objectives[s.era];
      const obj = idx.objective.get(objId)!;
      const achieved = conditionMet(s, obj.condition);
      s.objectiveResults[s.era] = achieved;
      ctx.emit({ t: 'ObjectiveScored', objectiveId: objId, era: s.era, achieved });
    }
    if (s.round >= R.rounds) {
      s.phase = 'gameOver';
      s.currentEvent = null;
      s.placements = [];
      const score = computeScore(api, { ...s, log: [...s.log, ...ctx.events] });
      ctx.emit({ t: 'GameEnded', total: score.total, rank: score.rank });
      return;
    }
    // 5. Återställning – marknaden.
    if (eraEnd) {
      for (const c of s.market) if (c) {
        s.discard.push(c);
        ctx.emit({ t: 'MarketDiscarded', cardId: c });
      }
      s.market = draw(s, (s.era + 1) as Era, R.marketSize);
    } else {
      const first = s.market.findIndex((c) => c !== null);
      if (first >= 0) {
        const c = s.market[first]!;
        s.market[first] = null;
        s.discard.push(c);
        ctx.emit({ t: 'MarketDiscarded', cardId: c });
      }
      const remaining = s.market.filter((c): c is string => c !== null);
      s.market = [...remaining, ...draw(s, s.era, R.marketSize - remaining.length)];
    }
    ctx.emit({ t: 'MarketRefilled', cards: s.market.filter((c): c is string => c !== null) });
    startRound(ctx);
  }

  function applyAction(state: GameState, action: GameAction): StepResult {
    const v = validate(state, action);
    if (!v.ok) throw new IllegalActionError(v.reason, v.params);
    const s: GameState = structuredClone(state);
    const ctx = new Ctx(s);
    if (action.type === 'PLACE_WORKER') placeWorker(ctx, action);
    else endRound(ctx);
    s.actionCount += 1;
    s.log.push(...ctx.events);
    return { state: s, events: ctx.events };
  }

  const api: Engine = {
    data,
    idx,
    newGame,
    validate,
    applyAction,
    legalActions,
    siteStatus,
    cardCost,
    canAffordCard,
    paymentFor: (state, cardId) => paymentPlan(state.player.resources, cardCost(state, cardId)),
    count,
    conditionMet,
    blockedSites,
    occupancy,
    upkeepNeed,
    productionPreview,
    buildableCards,
  };
  return api;
}

/**
 * Speldata. All innehållsdata (kort, händelser, mål, platser, regelvärden)
 * ligger i JSON-filer och valideras här. Spelmotorn tolkar datan och behöver
 * inte ändras när ett kort läggs till eller justeras.
 */
import cards from './cards.json';
import events from './events.json';
import objectives from './objectives.json';
import rules from './rules.json';
import sites from './sites.json';
import {
  CARD_TYPES,
  RESOURCES,
  SITE_IDS,
  TAGS,
  type CardDef,
  type CardEffect,
  type Condition,
  type Counter,
  type EventDef,
  type GameData,
  type ObjectiveDef,
  type Resources,
  type RulesConfig,
  type SiteDef,
} from '../engine/types';

export const DATA_VERSION = '1.0.0';

export class DataValidationError extends Error {}

function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new DataValidationError(msg);
}

function checkResources(r: Resources | undefined, ctx: string) {
  if (!r) return;
  for (const [k, v] of Object.entries(r)) {
    assert((RESOURCES as readonly string[]).includes(k), `${ctx}: okänd resurs "${k}"`);
    assert(Number.isInteger(v) && (v as number) >= 0, `${ctx}: ogiltigt antal för ${k}`);
  }
}

function checkCounter(c: Counter, ctx: string) {
  switch (c.kind) {
    case 'tag':
      assert(TAGS.includes(c.tag), `${ctx}: okänd symbol ${c.tag}`);
      break;
    case 'type':
      assert(CARD_TYPES.includes(c.cardType), `${ctx}: okänd korttyp ${c.cardType}`);
      break;
    case 'resource':
      assert(RESOURCES.includes(c.resource), `${ctx}: okänd resurs ${c.resource}`);
      break;
    case 'cards':
    case 'distinctTypes':
    case 'folk':
      break;
    default:
      throw new DataValidationError(`${ctx}: okänd räknare`);
  }
}

function checkCondition(c: Condition, ctx: string) {
  checkCounter(c.counter, ctx);
  assert(Number.isInteger(c.min) && c.min >= 0, `${ctx}: ogiltigt min`);
}

function checkEffect(e: CardEffect, ctx: string) {
  switch (e.kind) {
    case 'immediate':
      checkResources(e.gain, ctx);
      assert(e.gain || e.glory, `${ctx}: tom direkteffekt`);
      break;
    case 'production':
      checkResources(e.gain, ctx);
      break;
    case 'siteBonus':
      assert(SITE_IDS.includes(e.site), `${ctx}: okänd plats ${e.site}`);
      checkResources(e.gain, ctx);
      break;
    case 'discount':
      assert(CARD_TYPES.includes(e.cardType), `${ctx}: okänd korttyp`);
      assert(RESOURCES.includes(e.resource), `${ctx}: okänd resurs`);
      assert(e.amount > 0, `${ctx}: rabatt måste vara > 0`);
      break;
    case 'upkeepReduction':
      assert(e.amount > 0, `${ctx}: ogiltig minskning`);
      break;
    case 'endScore':
      checkCounter(e.counter, ctx);
      assert(e.per >= 1 && e.glory >= 1, `${ctx}: ogiltig slutpoäng`);
      break;
    default:
      throw new DataValidationError(`${ctx}: okänd effekt`);
  }
}

export function validateGameData(data: GameData): GameData {
  const ids = new Set<string>();
  const unique = (id: string) => {
    assert(!ids.has(id), `Dubblett-id: ${id}`);
    ids.add(id);
  };
  assert(data.sites.length === SITE_IDS.length, 'Alla platser måste finnas');
  for (const s of data.sites) {
    assert(SITE_IDS.includes(s.id), `okänd plats ${s.id}`);
    assert(s.slots >= 1, `${s.id}: minst en plats`);
  }
  for (const c of data.cards) {
    unique(c.id);
    assert([1, 2, 3, 4].includes(c.era), `${c.id}: ogiltig era`);
    assert(CARD_TYPES.includes(c.type), `${c.id}: ogiltig typ`);
    assert(c.tags.length > 0, `${c.id}: saknar symbol`);
    c.tags.forEach((t) => assert(TAGS.includes(t), `${c.id}: okänd symbol ${t}`));
    checkResources(c.cost, c.id);
    assert(Object.keys(c.cost).length > 0, `${c.id}: kort måste ha en kostnad`);
    c.effects.forEach((e, i) => checkEffect(e, `${c.id}#${i}`));
    assert(typeof c.art === 'string' && c.art.length > 0, `${c.id}: saknar illustration`);
  }
  for (const e of data.events) {
    unique(e.id);
    e.blocks.forEach((b) => {
      const site = data.sites.find((s) => s.id === b);
      assert(site && site.blockable, `${e.id}: kan inte blockera ${b}`);
    });
    if (e.immediate) {
      checkResources(e.immediate.lose, e.id);
      checkResources(e.immediate.gain, e.id);
      if (e.immediate.gloryPer) checkCounter(e.immediate.gloryPer.counter, e.id);
    }
    if (e.check) {
      checkCondition(e.check.condition, e.id);
      assert(e.check.pass || e.check.fail, `${e.id}: villkor utan utfall`);
    }
  }
  for (const o of data.objectives) {
    unique(o.id);
    checkCondition(o.condition, o.id);
  }
  const r = data.rules;
  assert(r.rounds === r.roundsPerEra * 4, 'Rundor måste fördelas jämnt på fyra eror');
  for (const era of [1, 2, 3, 4]) {
    const deck = data.cards.filter((c) => c.era === era).length;
    assert(deck >= r.marketSize + r.roundsPerEra * 2, `Era ${era}: för få kort`);
    const evs = data.events.filter((e) => e.era === era).length;
    assert(evs >= r.roundsPerEra, `Era ${era}: för få händelser`);
    assert(data.objectives.some((o) => o.era === era), `Era ${era}: saknar mål`);
  }
  assert(r.ranks.length > 0 && r.ranks[0].min === 0, 'Lägsta rang måste börja på 0');
  return data;
}

export const gameData: GameData = validateGameData({
  version: DATA_VERSION,
  rules: rules as RulesConfig,
  sites: sites as SiteDef[],
  cards: cards as CardDef[],
  events: events as EventDef[],
  objectives: objectives as ObjectiveDef[],
});

export function indexData(data: GameData) {
  return {
    card: new Map(data.cards.map((c) => [c.id, c])),
    event: new Map(data.events.map((e) => [e.id, e])),
    objective: new Map(data.objectives.map((o) => [o.id, o])),
    site: new Map(data.sites.map((s) => [s.id, s])),
  };
}

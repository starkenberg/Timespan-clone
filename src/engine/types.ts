/**
 * Krönika – spelmotorns typer.
 *
 * Spelmotorn är ren TypeScript utan beroenden till gränssnittet. Allt tillstånd
 * är serialiserbar JSON så att det kan sparas, skickas över nätverk (framtida
 * flerspelarläge) och återskapas exakt via seed + handlingslista.
 */

export const RESOURCES = ['food', 'wood', 'stone', 'knowledge', 'gold'] as const;
export type Resource = (typeof RESOURCES)[number];
/** Resurser som guld kan ersätta 1:1 vid betalning. */
export const BASIC_RESOURCES = ['food', 'wood', 'stone'] as const;
export type BasicResource = (typeof BASIC_RESOURCES)[number];
export type Resources = Partial<Record<Resource, number>>;

export const TAGS = ['farming', 'craft', 'learning', 'trade', 'faith', 'power'] as const;
export type Tag = (typeof TAGS)[number];

export const CARD_TYPES = ['building', 'technology', 'culture', 'monument'] as const;
export type CardType = (typeof CARD_TYPES)[number];

export const SITE_IDS = ['fields', 'forest', 'quarry', 'academy', 'market', 'workshop', 'home', 'council'] as const;
export type SiteId = (typeof SITE_IDS)[number];

export type Era = 1 | 2 | 3 | 4;
export const ERAS: Era[] = [1, 2, 3, 4];

/* ------------------------------------------------------------------ */
/* Data (definitioner som läses från JSON)                             */
/* ------------------------------------------------------------------ */

/** Vad som räknas i villkor och slutpoäng. */
export type Counter =
  | { kind: 'tag'; tag: Tag }
  | { kind: 'type'; cardType: CardType }
  | { kind: 'cards' }
  | { kind: 'distinctTypes' }
  | { kind: 'resource'; resource: Resource }
  | { kind: 'folk' };

export type CardEffect =
  /** Ges direkt när kortet byggs. */
  | { kind: 'immediate'; gain?: Resources; glory?: number }
  /** Ges i varje Skördefas. */
  | { kind: 'production'; gain: Resources }
  /** Extra utdelning när en arbetare placeras på platsen. */
  | { kind: 'siteBonus'; site: SiteId; gain: Resources }
  /** Sänker kostnaden för kort som matchar (aldrig under 0). */
  | { kind: 'discount'; cardType: CardType; resource: Resource; amount: number }
  /** Minskar matkostnaden i Underhållsfasen. */
  | { kind: 'upkeepReduction'; amount: number }
  /** Ära vid spelslut: `glory` per `per` st av räknaren (heltalsdivision). */
  | { kind: 'endScore'; counter: Counter; glory: number; per: number };

export interface CardDef {
  id: string;
  era: Era;
  type: CardType;
  tags: Tag[];
  cost: Resources;
  glory: number;
  effects: CardEffect[];
  art: string;
}

export interface Condition {
  counter: Counter;
  /** Villkoret uppfylls om räknaren är >= min. */
  min: number;
}

export type EventOutcome = { lose?: Resources; gain?: Resources; glory?: number };

export interface EventDef {
  id: string;
  era: Era;
  /** Plats som är stängd under rundan. */
  blocks: SiteId[];
  /** Löses direkt i Gryningsfasen. */
  immediate?: EventOutcome & { gloryPer?: { counter: Counter; glory: number } };
  /** Löses i Skördefasen: `pass` om villkoret är uppfyllt, annars `fail`. */
  check?: { condition: Condition; pass?: EventOutcome; fail?: EventOutcome };
  art: string;
}

export interface ObjectiveDef {
  id: string;
  era: Era;
  condition: Condition;
  glory: number;
  art: string;
}

export type SiteAction =
  | { kind: 'gain'; gain: Resources }
  | { kind: 'market'; gold: number; choiceAmount: number }
  | { kind: 'build' }
  | { kind: 'grow'; cost: Resources; max: number }
  | { kind: 'reserve'; gold: number; maxReserve: number };

export interface SiteDef {
  id: SiteId;
  slots: number;
  action: SiteAction;
  /** Kan platsen stängas av händelser? */
  blockable: boolean;
}

export interface RankDef {
  id: string;
  min: number;
}

export interface RulesConfig {
  rounds: number;
  roundsPerEra: number;
  marketSize: number;
  startResources: Resources;
  startFolk: number;
  maxFolk: number;
  foodPerFolk: number;
  starvationGlory: number;
  restFood: number;
  leftoverPer: number;
  /** Resurser som inte räknas vid slutpoäng för överblivna resurser. */
  leftoverExcludes: Resource[];
  ranks: RankDef[];
}

export interface GameData {
  version: string;
  rules: RulesConfig;
  sites: SiteDef[];
  cards: CardDef[];
  events: EventDef[];
  objectives: ObjectiveDef[];
}

/* ------------------------------------------------------------------ */
/* Tillstånd                                                           */
/* ------------------------------------------------------------------ */

export type Phase = 'work' | 'gameOver';

export interface PlayerState {
  resources: Record<Resource, number>;
  glory: number;
  /** Totalt folk. Nyfött folk äter direkt men arbetar först nästa runda. */
  folk: number;
  /** Arbetare kvar att placera denna runda. */
  available: number;
  built: string[];
  reserve: string[];
}

export interface Placement {
  site: SiteId;
  /** Ordningsnummer inom rundan. */
  order: number;
}

export interface GameState {
  schema: number;
  dataVersion: string;
  seed: number;
  rngState: number;
  round: number;
  era: Era;
  phase: Phase;
  player: PlayerState;
  /** Kortrader per era (dragbunken, översta kortet först). */
  decks: Record<Era, string[]>;
  /** Marknaden: 5 platser, `null` = tom plats (fylls i Återställningsfasen). */
  market: (string | null)[];
  discard: string[];
  /** Händelser för varje runda, index = runda - 1. */
  eventSchedule: string[];
  currentEvent: string | null;
  /** Krönikemål per era. */
  objectives: Record<Era, string>;
  objectiveResults: Record<number, boolean | null>;
  placements: Placement[];
  /** Antal handlingar som utförts totalt (för loggar och ångra). */
  actionCount: number;
  log: GameEvent[];
}

/* ------------------------------------------------------------------ */
/* Handlingar                                                          */
/* ------------------------------------------------------------------ */

export interface PlaceWorkerAction {
  type: 'PLACE_WORKER';
  site: SiteId;
  /** Marknaden: vald råvara. */
  resource?: BasicResource;
  /** Byggplatsen / Rådet: valt kort. */
  cardId?: string;
}
export interface EndWorkAction {
  type: 'END_WORK';
}
export type GameAction = PlaceWorkerAction | EndWorkAction;

/* ------------------------------------------------------------------ */
/* Händelser (teknisk logg)                                            */
/* ------------------------------------------------------------------ */

export type GameEvent =
  | { t: 'GameStarted'; seed: number }
  | { t: 'RoundStarted'; round: number; era: Era }
  | { t: 'EraChanged'; era: Era }
  | { t: 'EventRevealed'; eventId: string; round: number }
  | { t: 'SiteBlocked'; site: SiteId }
  | { t: 'WorkerPlaced'; site: SiteId; round: number }
  | { t: 'ResourceGained'; resource: Resource; amount: number; source: string }
  | { t: 'ResourceSpent'; resource: Resource; amount: number; source: string }
  | { t: 'ResourceLost'; resource: Resource; amount: number; source: string }
  | { t: 'GloryChanged'; amount: number; source: string }
  | { t: 'CardBuilt'; cardId: string; fromReserve: boolean }
  | { t: 'CardReserved'; cardId: string }
  | { t: 'FolkGrown'; folk: number }
  | { t: 'WorkersRested'; count: number }
  | { t: 'EventChecked'; eventId: string; passed: boolean }
  | { t: 'UpkeepPaid'; food: number; missing: number }
  | { t: 'ObjectiveScored'; objectiveId: string; era: Era; achieved: boolean }
  | { t: 'MarketDiscarded'; cardId: string }
  | { t: 'MarketRefilled'; cards: string[] }
  | { t: 'RoundEnded'; round: number }
  | { t: 'GameEnded'; total: number; rank: string };

export type ValidationResult =
  | { ok: true }
  | { ok: false; reason: string; params?: Record<string, string | number> };

export class IllegalActionError extends Error {
  constructor(
    public readonly reason: string,
    public readonly params?: Record<string, string | number>,
  ) {
    super(`Ogiltig handling: ${reason}`);
  }
}

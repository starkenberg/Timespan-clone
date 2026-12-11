/**
 * Versionshanterat sparformat.
 *
 * En sparfil innehåller seed + hela handlingslistan (auktoritativ källa) samt
 * en ögonblicksbild av tillståndet. Vid laddning spelas handlingarna om med
 * aktuell motor; ögonblicksbilden används för snabb listning och som
 * kontroll. Äldre format uppgraderas via `migrations`.
 */
import { computeScore, type Engine, type GameAction, type GameState } from '../engine';
import type { KeyValueStore } from './storage';

export const SAVE_FORMAT = 'kronika-save';
export const SAVE_VERSION = 1;
const PREFIX = 'kronika.save.';

export interface SaveFile {
  format: typeof SAVE_FORMAT;
  version: number;
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  dataVersion: string;
  seed: number;
  actions: GameAction[];
  state: GameState;
}

export interface SaveSummary {
  id: string;
  name: string;
  updatedAt: string;
  round: number;
  era: number;
  finished: boolean;
  total: number | null;
}

export class SaveError extends Error {}

type Migration = (raw: Record<string, unknown>) => Record<string, unknown>;
/** migrations[n] uppgraderar version n → n+1. */
export const migrations: Record<number, Migration> = {};

export function migrate(raw: unknown): SaveFile {
  if (!raw || typeof raw !== 'object') throw new SaveError('invalidSave');
  let obj = raw as Record<string, unknown>;
  if (obj.format !== SAVE_FORMAT) throw new SaveError('invalidSave');
  let v = obj.version;
  if (typeof v !== 'number' || v < 0) throw new SaveError('invalidSave');
  if (v > SAVE_VERSION) throw new SaveError('newerVersion');
  while (v < SAVE_VERSION) {
    const m = migrations[v];
    if (!m) throw new SaveError('invalidSave');
    obj = { ...m(obj), version: v + 1 };
    v += 1;
  }
  const f = obj as unknown as SaveFile;
  if (typeof f.id !== 'string' || typeof f.seed !== 'number' || !Array.isArray(f.actions)) {
    throw new SaveError('invalidSave');
  }
  return f;
}

/** Spelar om handlingarna och kontrollerar att varje handling är giltig. */
export function replay(engine: Engine, seed: number, actions: GameAction[]): GameState {
  let s = engine.newGame(seed);
  for (const a of actions) {
    const v = engine.validate(s, a);
    if (!v.ok) throw new SaveError('invalidSave');
    s = engine.applyAction(s, a).state;
  }
  return s;
}

export function newId(): string {
  const rnd = Math.random().toString(36).slice(2, 8);
  return `${Date.now().toString(36)}-${rnd}`;
}

export class SaveStore {
  constructor(
    private kv: KeyValueStore,
    private engine: Engine,
  ) {}

  write(file: SaveFile) {
    file.updatedAt = new Date().toISOString();
    this.kv.set(PREFIX + file.id, JSON.stringify(file));
  }

  read(id: string): SaveFile | null {
    const raw = this.kv.get(PREFIX + id);
    if (!raw) return null;
    return this.parse(raw);
  }

  /** Läser, migrerar och verifierar en sparfil (även importerad). */
  parse(raw: string): SaveFile {
    let json: unknown;
    try {
      json = JSON.parse(raw);
    } catch {
      throw new SaveError('invalidSave');
    }
    const f = migrate(json);
    // Handlingslistan är auktoritativ – återskapa tillståndet med aktuell motor.
    f.state = replay(this.engine, f.seed, f.actions);
    f.dataVersion = this.engine.data.version;
    return f;
  }

  remove(id: string) {
    this.kv.remove(PREFIX + id);
  }

  list(): SaveSummary[] {
    const out: SaveSummary[] = [];
    for (const k of this.kv.keys()) {
      if (!k.startsWith(PREFIX)) continue;
      try {
        const f = JSON.parse(this.kv.get(k)!) as SaveFile;
        const finished = f.state.phase === 'gameOver';
        out.push({
          id: f.id,
          name: f.name,
          updatedAt: f.updatedAt,
          round: f.state.round,
          era: f.state.era,
          finished,
          total: finished ? computeScore(this.engine, f.state).total : null,
        });
      } catch {
        /* trasig post ignoreras i listan */
      }
    }
    return out.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  latestInProgress(): SaveSummary | null {
    return this.list().find((s) => !s.finished) ?? null;
  }

  exportJson(id: string): string {
    const f = this.read(id);
    if (!f) throw new SaveError('invalidSave');
    return JSON.stringify(f, null, 2);
  }

  importJson(raw: string): SaveFile {
    const f = this.parse(raw);
    // Ny identitet så att import aldrig skriver över ett befintligt spel.
    f.id = newId();
    this.write(f);
    return f;
  }
}

/** Startpunkter för varje runda (index i handlingslistan) – för återställning. */
export function roundRestorePoints(actions: readonly GameAction[]): { round: number; index: number }[] {
  const pts = [{ round: 1, index: 0 }];
  actions.forEach((a, i) => {
    if (a.type === 'END_WORK') pts.push({ round: pts.length + 1, index: i + 1 });
  });
  return pts;
}

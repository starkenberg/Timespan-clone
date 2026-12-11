/**
 * GameSession – applikationstjänst mellan gränssnitt och spelmotor.
 * Håller pågående spel, handlingslista, ångra-stöd och automatisk sparning.
 */
import { IllegalActionError, normalizeSeed, randomSeed, type Engine, type GameAction, type GameEvent, type GameState } from '../engine';
import { newId, replay, SAVE_FORMAT, SAVE_VERSION, type SaveFile, type SaveStore } from '../persistence/saves';

export class GameSession {
  private file: SaveFile;
  private listeners = new Set<() => void>();
  lastEvents: GameEvent[] = [];
  saveError: string | null = null;

  private constructor(
    private engine: Engine,
    private store: SaveStore | null,
    file: SaveFile,
  ) {
    this.file = file;
  }

  static create(engine: Engine, store: SaveStore | null, opts: { name: string; seed?: string | number }) {
    const seed = opts.seed === undefined || opts.seed === '' ? randomSeed() : normalizeSeed(opts.seed);
    const now = new Date().toISOString();
    const file: SaveFile = {
      format: SAVE_FORMAT,
      version: SAVE_VERSION,
      id: newId(),
      name: opts.name,
      createdAt: now,
      updatedAt: now,
      dataVersion: engine.data.version,
      seed,
      actions: [],
      state: engine.newGame(seed),
    };
    const s = new GameSession(engine, store, file);
    s.persist();
    return s;
  }

  static fromFile(engine: Engine, store: SaveStore | null, file: SaveFile) {
    return new GameSession(engine, store, file);
  }

  get id() {
    return this.file.id;
  }
  get name() {
    return this.file.name;
  }
  get seed() {
    return this.file.seed;
  }
  get state(): GameState {
    return this.file.state;
  }
  get actions(): readonly GameAction[] {
    return this.file.actions;
  }

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  private notify() {
    this.listeners.forEach((l) => l());
  }

  /** Utför en handling via regelmotorn. Kastar IllegalActionError om ogiltig. */
  dispatch(action: GameAction): GameEvent[] {
    const v = this.engine.validate(this.state, action);
    if (!v.ok) throw new IllegalActionError(v.reason, v.params);
    const { state, events } = this.engine.applyAction(this.state, action);
    this.file = { ...this.file, state, actions: [...this.file.actions, action] };
    this.lastEvents = events;
    this.persist();
    this.notify();
    return events;
  }

  /** Placeringar i aktuell runda kan ångras (ingen dold information har avslöjats). */
  canUndo(): boolean {
    const last = this.file.actions.at(-1);
    return !!last && last.type === 'PLACE_WORKER' && this.state.phase === 'work';
  }

  undo() {
    if (!this.canUndo()) return;
    const actions = this.file.actions.slice(0, -1);
    this.file = { ...this.file, actions, state: replay(this.engine, this.file.seed, actions) };
    this.lastEvents = [];
    this.persist();
    this.notify();
  }

  /** Återgå till ett tidigare läge (handlingsindex). */
  restoreTo(index: number) {
    const actions = this.file.actions.slice(0, Math.max(0, index));
    this.file = { ...this.file, actions, state: replay(this.engine, this.file.seed, actions) };
    this.lastEvents = [];
    this.persist();
    this.notify();
  }

  rename(name: string) {
    this.file = { ...this.file, name };
    this.persist();
    this.notify();
  }

  private persist() {
    if (!this.store) return;
    try {
      this.store.write(this.file);
      this.saveError = null;
    } catch (e) {
      this.saveError = e instanceof Error ? e.message : String(e);
    }
  }

  toFile(): SaveFile {
    return this.file;
  }
}

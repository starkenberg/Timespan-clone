import { describe, expect, it } from 'vitest';
import { GameSession } from '../../src/app/session';
import { loadSettings, saveSettings, DEFAULT_SETTINGS } from '../../src/app/settings';
import { migrate, migrations, roundRestorePoints, SaveError, SaveStore, SAVE_VERSION } from '../../src/persistence/saves';
import { MemoryStore } from '../../src/persistence/storage';
import { IllegalActionError } from '../../src/engine';
import { greedyBot } from '../../src/app/bots';
import { engine } from './helpers';

function mk() {
  const kv = new MemoryStore();
  const store = new SaveStore(kv, engine);
  return { kv, store };
}

describe('session och autosparning', () => {
  it('skapar och sparar automatiskt efter varje giltig handling', () => {
    const { store } = mk();
    const s = GameSession.create(engine, store, { name: 'Test', seed: 'abc' });
    expect(store.list()).toHaveLength(1);
    s.dispatch({ type: 'PLACE_WORKER', site: 'forest' });
    expect(store.read(s.id)!.actions).toHaveLength(1);
    expect(store.read(s.id)!.state).toEqual(s.state);
  });

  it('ogiltiga handlingar ändrar inget och sparas inte', () => {
    const { store } = mk();
    const s = GameSession.create(engine, store, { name: 'T', seed: 1 });
    const before = s.state;
    expect(() => s.dispatch({ type: 'PLACE_WORKER', site: 'workshop' })).toThrow(IllegalActionError);
    expect(s.state).toBe(before);
    expect(store.read(s.id)!.actions).toHaveLength(0);
  });

  it('ångra fungerar inom rundan men inte efter rundans slut', () => {
    const s = GameSession.create(engine, null, { name: 'T', seed: 2 });
    const start = s.state;
    s.dispatch({ type: 'PLACE_WORKER', site: 'forest' });
    expect(s.canUndo()).toBe(true);
    s.undo();
    expect(s.state).toEqual(start);
    s.dispatch({ type: 'PLACE_WORKER', site: 'forest' });
    s.dispatch({ type: 'END_WORK' });
    expect(s.canUndo()).toBe(false);
  });

  it('återupptar ett spel från lagringen med identiskt tillstånd', () => {
    const { store } = mk();
    const s = GameSession.create(engine, store, { name: 'Resume', seed: 99 });
    let rng = 1;
    for (let i = 0; i < 20 && s.state.phase !== 'gameOver'; i++) {
      const [a, n] = greedyBot(engine, s.state, rng);
      rng = n;
      s.dispatch(a);
    }
    const loaded = GameSession.fromFile(engine, store, store.read(s.id)!);
    expect(loaded.state).toEqual(s.state);
    expect(store.latestInProgress()!.id).toBe(s.id);
  });

  it('återställning till tidigare runda', () => {
    const s = GameSession.create(engine, null, { name: 'R', seed: 3 });
    s.dispatch({ type: 'END_WORK' });
    s.dispatch({ type: 'PLACE_WORKER', site: 'forest' });
    s.dispatch({ type: 'END_WORK' });
    const pts = roundRestorePoints(s.actions);
    expect(pts.map((p) => p.round)).toEqual([1, 2, 3]);
    s.restoreTo(pts[1].index);
    expect(s.state.round).toBe(2);
    expect(s.actions).toHaveLength(1);
  });
});

describe('sparfiler', () => {
  it('export och import ger ett nytt, identiskt spel', () => {
    const { store } = mk();
    const s = GameSession.create(engine, store, { name: 'Exp', seed: 5 });
    s.dispatch({ type: 'PLACE_WORKER', site: 'fields' });
    const json = store.exportJson(s.id);
    const imported = store.importJson(json);
    expect(imported.id).not.toBe(s.id);
    expect(imported.state).toEqual(s.state);
    expect(store.list()).toHaveLength(2);
  });

  it('radering', () => {
    const { store } = mk();
    const s = GameSession.create(engine, store, { name: 'Del', seed: 5 });
    store.remove(s.id);
    expect(store.list()).toHaveLength(0);
  });

  it('avvisar trasiga, främmande och nyare filer', () => {
    const { store } = mk();
    expect(() => store.importJson('{not json')).toThrow(SaveError);
    expect(() => store.importJson('{"format":"other","version":1}')).toThrow(/invalidSave/);
    expect(() => migrate({ format: 'kronika-save', version: SAVE_VERSION + 1 })).toThrow(/newerVersion/);
  });

  it('avvisar manipulerade handlingslistor', () => {
    const { store } = mk();
    const s = GameSession.create(engine, store, { name: 'Hack', seed: 5 });
    const f = JSON.parse(store.exportJson(s.id));
    f.actions = [{ type: 'PLACE_WORKER', site: 'workshop', cardId: 'c411' }];
    expect(() => store.importJson(JSON.stringify(f))).toThrow(SaveError);
    // Manipulerat tillstånd skrivs över av omspelningen.
    const g = JSON.parse(store.exportJson(s.id));
    g.state.player.resources.gold = 999;
    expect(store.importJson(JSON.stringify(g)).state.player.resources.gold).not.toBe(999);
  });

  it('migreringar körs i ordning', () => {
    const { store } = mk();
    const s = GameSession.create(engine, store, { name: 'M', seed: 5 });
    const f = JSON.parse(store.exportJson(s.id));
    f.version = 0;
    migrations[0] = (raw) => ({ ...raw, name: 'migrerad' });
    try {
      const m = migrate(f);
      expect(m.version).toBe(SAVE_VERSION);
      expect(m.name).toBe('migrerad');
    } finally {
      delete migrations[0];
    }
  });
});

describe('inställningar', () => {
  it('sparas och läses', () => {
    const kv = new MemoryStore();
    expect(loadSettings(kv).confirmBuild).toBe(DEFAULT_SETTINGS.confirmBuild);
    saveSettings(kv, { ...DEFAULT_SETTINGS, animations: 'off' });
    expect(loadSettings(kv).animations).toBe('off');
  });
});

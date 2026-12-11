/**
 * Lagringsabstraktion. Webbläsaren använder localStorage; en framtida
 * Tauri/Electron-version kan byta till filsystem genom att implementera
 * samma gränssnitt.
 */
export interface KeyValueStore {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
  keys(): string[];
}

export class MemoryStore implements KeyValueStore {
  private m = new Map<string, string>();
  get(k: string) {
    return this.m.get(k) ?? null;
  }
  set(k: string, v: string) {
    this.m.set(k, v);
  }
  remove(k: string) {
    this.m.delete(k);
  }
  keys() {
    return [...this.m.keys()];
  }
}

export class LocalStore implements KeyValueStore {
  constructor(private ls: Storage) {}
  get(k: string) {
    return this.ls.getItem(k);
  }
  set(k: string, v: string) {
    this.ls.setItem(k, v);
  }
  remove(k: string) {
    this.ls.removeItem(k);
  }
  keys() {
    const out: string[] = [];
    for (let i = 0; i < this.ls.length; i++) {
      const k = this.ls.key(i);
      if (k) out.push(k);
    }
    return out;
  }
}

export function defaultStore(): KeyValueStore {
  try {
    const ls = globalThis.localStorage;
    const probe = '__kronika_probe__';
    ls.setItem(probe, '1');
    ls.removeItem(probe);
    return new LocalStore(ls);
  } catch {
    return new MemoryStore();
  }
}

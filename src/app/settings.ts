import type { KeyValueStore } from '../persistence/storage';

export interface Settings {
  animations: 'full' | 'reduced' | 'off';
  confirmBuild: boolean;
  confirmEnd: boolean;
  textSize: 'normal' | 'large';
  tutorialSeen: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  animations: 'full',
  confirmBuild: false,
  confirmEnd: true,
  textSize: 'normal',
  tutorialSeen: false,
};

const KEY = 'kronika.settings';

export function loadSettings(kv: KeyValueStore): Settings {
  try {
    const raw = kv.get(KEY);
    if (!raw) {
      const prefersReduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      return { ...DEFAULT_SETTINGS, animations: prefersReduced ? 'reduced' : 'full' };
    }
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(kv: KeyValueStore, s: Settings) {
  kv.set(KEY, JSON.stringify(s));
}

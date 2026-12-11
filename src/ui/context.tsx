import { createContext, useContext } from 'react';
import type { Engine } from '../engine';
import type { Settings } from '../app/settings';
import type { SaveStore } from '../persistence/saves';

export type HelpTopic =
  | { kind: 'resource'; id: string }
  | { kind: 'tag'; id: string }
  | { kind: 'cardType'; id: string }
  | { kind: 'site'; id: string }
  | { kind: 'phase'; id: string }
  | { kind: 'rank' };

export interface AppServices {
  engine: Engine;
  saves: SaveStore;
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  showHelp: (topic: HelpTopic) => void;
  toast: (msg: string, tone?: 'info' | 'warn' | 'error') => void;
}

export const AppContext = createContext<AppServices | null>(null);

export function useApp(): AppServices {
  const c = useContext(AppContext);
  if (!c) throw new Error('AppContext saknas');
  return c;
}

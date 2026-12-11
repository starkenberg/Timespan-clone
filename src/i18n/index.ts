/**
 * Centralt språksystem. `t('nyckel.under', { param })` slår upp text i aktivt
 * språk och faller tillbaka till svenska. Nya språk läggs till i `catalogs`.
 */
import { sv, type Catalog } from './sv';

export type Lang = 'sv';
const catalogs: Record<Lang, Catalog> = { sv };
let current: Lang = 'sv';

export function setLanguage(lang: Lang) {
  current = lang;
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
}
export const getLanguage = () => current;
export const availableLanguages = Object.keys(catalogs) as Lang[];

function lookup(cat: unknown, key: string): unknown {
  let node: unknown = cat;
  for (const part of key.split('.')) {
    if (node && typeof node === 'object' && part in (node as Record<string, unknown>)) {
      node = (node as Record<string, unknown>)[part];
    } else return undefined;
  }
  return node;
}

export function has(key: string): boolean {
  return typeof lookup(catalogs[current], key) === 'string';
}

export function t(key: string, params?: Record<string, string | number>): string {
  let s = lookup(catalogs[current], key) ?? lookup(sv, key);
  if (typeof s !== 'string') {
    if (import.meta.env?.DEV) console.warn(`Saknad översättning: ${key}`);
    return key;
  }
  if (params) s = (s as string).replace(/\{(\w+)\}/g, (_, k) => (k in params ? String(params[k]) : `{${k}}`));
  return s as string;
}

/** Hämtar en icke-sträng (t.ex. listor) ur katalogen. */
export function tRaw<T>(key: string): T {
  return (lookup(catalogs[current], key) ?? lookup(sv, key)) as T;
}

export const cardName = (id: string) => t(`card.${id}.name`);
export const eventName = (id: string) => t(`event.${id}.name`);
export const objectiveName = (id: string) => t(`objectiveDef.${id}.name`);

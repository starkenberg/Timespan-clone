/**
 * Deterministisk slumptalsgenerator (mulberry32). Tillståndet är ett 32-bitars
 * heltal som lagras i spelets tillstånd så att varje omgång kan återskapas.
 */
export function nextRandom(state: number): [value: number, next: number] {
  let t = (state + 0x6d2b79f5) | 0;
  const next = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return [value, next];
}

/** Fisher–Yates-blandning. Returnerar ny array och nytt RNG-tillstånd. */
export function shuffle<T>(items: readonly T[], state: number): [T[], number] {
  const arr = items.slice();
  let s = state;
  for (let i = arr.length - 1; i > 0; i--) {
    const [v, n] = nextRandom(s);
    s = n;
    const j = Math.floor(v * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return [arr, s];
}

/** Normaliserar ett godtyckligt tal/text till ett giltigt seed. */
export function normalizeSeed(input: number | string): number {
  if (typeof input === 'number' && Number.isFinite(input)) return input >>> 0;
  const str = String(input);
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function randomSeed(): number {
  return Math.floor(Math.random() * 0xffffffff) >>> 0;
}

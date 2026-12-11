import { describe, expect, it } from 'vitest';
import { engine } from '../../src/engine';
import { greedyBot, playGame, randomBot } from '../../src/app/bots';

function stats(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const mean = s.reduce((a, b) => a + b, 0) / s.length;
  return { min: s[0], p25: s[Math.floor(s.length * 0.25)], median: s[Math.floor(s.length / 2)], p75: s[Math.floor(s.length * 0.75)], max: s[s.length - 1], mean: Math.round(mean * 10) / 10 };
}

describe('balanssimulering', () => {
  it('girig spelare – fördelning av slutpoäng', () => {
    const scores: number[] = [];
    const ranks: Record<string, number> = {};
    for (let seed = 1; seed <= 150; seed++) {
      const { score } = playGame(engine, seed, greedyBot);
      scores.push(score.total);
      ranks[score.rank] = (ranks[score.rank] ?? 0) + 1;
    }
    console.log('girig', stats(scores), ranks);
    expect(scores.length).toBe(150);
  }, 120_000);

  it('slumpspelare – fördelning av slutpoäng', () => {
    const scores: number[] = [];
    for (let seed = 1; seed <= 300; seed++) scores.push(playGame(engine, seed, randomBot).score.total);
    console.log('slump', stats(scores));
    expect(scores.length).toBe(300);
  }, 120_000);
});

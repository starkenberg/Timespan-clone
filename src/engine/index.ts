import { gameData } from '../data';
import { createEngine } from './engine';

export * from './types';
export * from './engine';
export * from './scoring';
export * from './rng';

/** Standardmotorn med den inbyggda speldatan. */
export const engine = createEngine(gameData);

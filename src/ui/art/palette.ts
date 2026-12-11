/** Gemensam färgpalett för illustrationer och gränssnitt. */
export const P = {
  ink: '#2b2118',
  inkSoft: '#4a3a2a',
  parchment: '#f3e8cf',
  parchmentDark: '#e4d3ad',
  sand: '#d8c095',
  ochre: '#c9973c',
  gold: '#d9a93a',
  goldDark: '#9c7424',
  rust: '#a5532f',
  red: '#8e2f1f',
  green: '#5d7c40',
  greenDark: '#3c5a2c',
  moss: '#7f9455',
  blue: '#4b6f8b',
  blueDark: '#2f4d66',
  water: '#6f93a8',
  stone: '#9a9384',
  stoneDark: '#6d675b',
  wood: '#8a5a33',
  woodDark: '#5e3b20',
  white: '#fbf6ea',
  purple: '#6b3f6e',
};

export const ERA_COLORS: Record<number, { main: string; sky: [string, string]; hill: string; far: string }> = {
  1: { main: '#a8683a', sky: ['#f4d9a8', '#e9b57a'], hill: '#8f9a5a', far: '#b9ae85' },
  2: { main: '#9a7b2f', sky: ['#f1e2b4', '#d9c084'], hill: '#7f8f4e', far: '#a9a07a' },
  3: { main: '#7a3b3b', sky: ['#f0dcc0', '#d7a98b'], hill: '#7c8a52', far: '#a89a86' },
  4: { main: '#2f5a6e', sky: ['#dfe7e4', '#a9c3c9'], hill: '#6f8a5a', far: '#8fa3a2' },
};

export const TYPE_COLORS: Record<string, string> = {
  building: '#7a4f2c',
  technology: '#2f5a6e',
  culture: '#6b3f6e',
  monument: '#a07c22',
};

export const TAG_COLORS: Record<string, string> = {
  farming: '#6b8a3a',
  craft: '#8a5a33',
  learning: '#3d6a8a',
  trade: '#b08a2a',
  faith: '#c46a2a',
  power: '#8e2f1f',
};

export const RESOURCE_COLORS: Record<string, string> = {
  food: '#b8892a',
  wood: '#7b4e2a',
  stone: '#7d7a72',
  knowledge: '#3d6a8a',
  gold: '#d4a12f',
  glory: '#8e2f1f',
  folk: '#5d4a3a',
};

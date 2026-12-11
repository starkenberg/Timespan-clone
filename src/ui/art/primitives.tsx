/**
 * Ritprimitiver för illustrationer i träsnittsstil (koordinatsystem 200×120).
 * Alla illustrationer i spelet är originalarbeten uppbyggda av dessa delar.
 */
import type { ReactNode } from 'react';
import { P } from './palette';

const S = { stroke: P.ink, strokeWidth: 1.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
export const ink = S;

export const G = ({ x = 0, y = 0, s = 1, children }: { x?: number; y?: number; s?: number; children: ReactNode }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>
);

export function Tree({ x, y, s = 1, color = P.green }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <G x={x} y={y} s={s}>
      <path d="M-1.5 0 L-1.5 -10 L1.5 -10 L1.5 0 Z" fill={P.woodDark} {...S} />
      <path d="M0 -30 C10 -30 13 -20 10 -14 C14 -10 10 -4 4 -6 C2 -3 -4 -3 -5 -6 C-12 -4 -14 -11 -9 -15 C-13 -22 -7 -30 0 -30 Z" fill={color} {...S} />
      <path d="M-4 -20 q3 -3 6 0 M1 -12 q3 -2 5 0" fill="none" stroke={P.ink} strokeWidth={0.8} opacity={0.6} />
    </G>
  );
}

export function Pine({ x, y, s = 1, color = P.greenDark }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <G x={x} y={y} s={s}>
      <path d="M-1.2 0 L-1.2 -6 L1.2 -6 L1.2 0Z" fill={P.woodDark} {...S} />
      <path d="M0 -34 L9 -18 L5 -18 L12 -6 L-12 -6 L-5 -18 L-9 -18 Z" fill={color} {...S} />
    </G>
  );
}

export function Hut({ x, y, s = 1, roof = P.ochre }: { x: number; y: number; s?: number; roof?: string }) {
  return (
    <G x={x} y={y} s={s}>
      <path d="M-14 0 L-14 -12 L14 -12 L14 0 Z" fill={P.sand} {...S} />
      <path d="M-18 -11 L0 -28 L18 -11 Z" fill={roof} {...S} />
      <path d="M-8 -18 L8 -18 M-11 -14 L11 -14" stroke={P.ink} strokeWidth={0.8} opacity={0.5} />
      <path d="M-4 0 L-4 -8 Q0 -11 4 -8 L4 0 Z" fill={P.inkSoft} {...S} />
    </G>
  );
}

export function House({ x, y, s = 1, wall = P.parchmentDark, roof = P.rust }: { x: number; y: number; s?: number; wall?: string; roof?: string }) {
  return (
    <G x={x} y={y} s={s}>
      <rect x={-12} y={-16} width={24} height={16} fill={wall} {...S} />
      <path d="M-15 -15 L0 -28 L15 -15 Z" fill={roof} {...S} />
      <rect x={-3} y={-9} width={6} height={9} fill={P.inkSoft} {...S} />
      <rect x={-10} y={-13} width={4} height={4} fill={P.ink} />
      <rect x={6} y={-13} width={4} height={4} fill={P.ink} />
    </G>
  );
}

export function Person({ x, y, s = 1, color = P.rust, arm = 0 }: { x: number; y: number; s?: number; color?: string; arm?: number }) {
  return (
    <G x={x} y={y} s={s}>
      <circle cx={0} cy={-22} r={3.6} fill={P.sand} {...S} />
      <path d="M-5 0 L-4 -12 Q-5 -18 0 -18 Q5 -18 4 -12 L5 0 Z" fill={color} {...S} />
      <path d={`M3 -15 L${8 + arm} ${-20 - arm}`} {...S} fill="none" />
      <path d="M-3 -15 L-7 -9" {...S} fill="none" />
    </G>
  );
}

export function Sun({ x, y, r = 10, color = '#f2c45a' }: { x: number; y: number; r?: number; color?: string }) {
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return `M${x + Math.cos(a) * (r + 2)} ${y + Math.sin(a) * (r + 2)} L${x + Math.cos(a) * (r + 6)} ${y + Math.sin(a) * (r + 6)}`;
  }).join(' ');
  return (
    <g>
      <path d={rays} stroke={P.ink} strokeWidth={1.2} opacity={0.6} />
      <circle cx={x} cy={y} r={r} fill={color} {...S} />
    </g>
  );
}

export function Column({ x, y, h = 40, w = 8 }: { x: number; y: number; h?: number; w?: number }) {
  return (
    <g>
      <rect x={x - w / 2 - 2} y={y - 3} width={w + 4} height={3} fill={P.parchmentDark} {...S} />
      <rect x={x - w / 2} y={y - h} width={w} height={h - 3} fill={P.parchment} {...S} />
      <path d={`M${x - w / 4} ${y - h + 2} L${x - w / 4} ${y - 4} M${x + w / 4} ${y - h + 2} L${x + w / 4} ${y - 4}`} stroke={P.ink} strokeWidth={0.6} opacity={0.5} />
      <rect x={x - w / 2 - 3} y={y - h - 4} width={w + 6} height={4} fill={P.parchmentDark} {...S} />
    </g>
  );
}

export function Waves({ y, x0 = 0, x1 = 200, color = P.water }: { y: number; x0?: number; x1?: number; color?: string }) {
  let d = `M${x0} ${y}`;
  for (let x = x0; x < x1; x += 12) d += ` q3 -3 6 0 t6 0`;
  return (
    <g>
      <rect x={x0} y={y} width={x1 - x0} height={120 - y} fill={color} />
      <path d={d} fill="none" stroke={P.white} strokeWidth={1.1} opacity={0.8} />
      <path d={d} transform="translate(5 8)" fill="none" stroke={P.white} strokeWidth={0.9} opacity={0.5} />
      <path d={d} transform="translate(-3 16)" fill="none" stroke={P.white} strokeWidth={0.8} opacity={0.4} />
    </g>
  );
}

export function Wheat({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <G x={x} y={y} s={s}>
      <path d="M0 0 L0 -22" stroke={P.goldDark} strokeWidth={1.3} />
      {[-18, -14, -10, -6].map((yy) => (
        <g key={yy}>
          <ellipse cx={-2.4} cy={yy} rx={1.8} ry={3.2} transform={`rotate(-25 -2.4 ${yy})`} fill={P.gold} stroke={P.ink} strokeWidth={0.7} />
          <ellipse cx={2.4} cy={yy} rx={1.8} ry={3.2} transform={`rotate(25 2.4 ${yy})`} fill={P.gold} stroke={P.ink} strokeWidth={0.7} />
        </g>
      ))}
      <ellipse cx={0} cy={-22} rx={1.8} ry={3.2} fill={P.gold} stroke={P.ink} strokeWidth={0.7} />
    </G>
  );
}

export function Boat({ x, y, s = 1, sail = P.parchment }: { x: number; y: number; s?: number; sail?: string }) {
  return (
    <G x={x} y={y} s={s}>
      <path d="M-24 -6 Q0 6 24 -6 L18 -10 L-18 -10 Z" fill={P.wood} {...S} />
      <path d="M0 -10 L0 -42" {...S} />
      <path d="M1 -40 Q16 -28 1 -14 Z" fill={sail} {...S} />
      <path d="M-1 -38 Q-12 -28 -1 -16 Z" fill={sail} {...S} />
    </G>
  );
}

/** Landskapsbakgrund med himmel, avlägsna kullar och mark. */
export function Landscape({ era, ground = 92, sky, hill, far, water }: { era: number; ground?: number; sky: [string, string]; hill: string; far: string; water?: boolean }) {
  const id = `sky${era}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
      </defs>
      <rect width={200} height={120} fill={`url(#${id})`} />
      <path d={`M0 ${ground - 22} Q30 ${ground - 40} 60 ${ground - 26} T120 ${ground - 30} T200 ${ground - 24} L200 ${ground} L0 ${ground} Z`} fill={far} opacity={0.8} />
      <path d={`M0 ${ground - 8} Q40 ${ground - 20} 90 ${ground - 10} T200 ${ground - 12} L200 120 L0 120 Z`} fill={hill} stroke={P.ink} strokeWidth={1} />
      {water ? null : <rect y={ground} width={200} height={120 - ground} fill={hill} />}
      <path d={`M10 ${ground + 8} l6 0 M40 ${ground + 14} l8 0 M150 ${ground + 10} l7 0 M120 ${ground + 18} l5 0`} stroke={P.ink} strokeWidth={0.8} opacity={0.4} />
    </g>
  );
}

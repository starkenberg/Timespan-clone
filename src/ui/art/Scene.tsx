import { memo, useId } from 'react';
import { ERA_COLORS, P } from './palette';
import { MOTIFS } from './motifs';
import { Waves } from './primitives';

/** Komplett illustration: himmel, landskap och motiv i en sammanhållen stil. */
export const Scene = memo(function Scene({ motif, era = 1, className, title }: { motif: string; era?: number; className?: string; title?: string }) {
  const uid = useId().replace(/:/g, '');
  const m = MOTIFS[motif] ?? MOTIFS.field;
  const c = ERA_COLORS[era] ?? ERA_COLORS[1];
  const sky: [string, string] = m.night ? ['#2c3a52', '#5a6680'] : c.sky;
  const ground = 92;
  return (
    <svg viewBox="0 0 200 120" className={className} role="img" aria-label={title} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`s${uid}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
        <pattern id={`h${uid}`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <path d="M0 0 L0 4" stroke={P.ink} strokeWidth="0.5" opacity="0.18" />
        </pattern>
        <radialGradient id={`v${uid}`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#2b2118" stopOpacity="0.35" />
        </radialGradient>
      </defs>
      <rect width={200} height={120} fill={`url(#s${uid})`} />
      {!m.plain && !m.night && (
        <path d="M24 26 q8 -8 18 -2 q8 -6 14 2 q6 0 4 4 L22 30 Q18 28 24 26 Z" fill={P.white} opacity={0.7} />
      )}
      {!m.plain && (
        <>
          <path d={`M0 ${ground - 22} Q30 ${ground - 40} 60 ${ground - 26} T120 ${ground - 30} T200 ${ground - 24} L200 ${ground} L0 ${ground} Z`} fill={m.night ? '#3e4a5e' : c.far} opacity={0.85} />
          {m.water ? (
            <Waves y={ground - 8} />
          ) : (
            <path d={`M0 ${ground - 6} Q40 ${ground - 16} 90 ${ground - 8} T200 ${ground - 10} L200 120 L0 120 Z`} fill={m.night ? '#4d5a48' : c.hill} stroke={P.ink} strokeWidth={1} />
          )}
          <rect y={ground - 20} width={200} height={40} fill={`url(#h${uid})`} opacity={0.6} />
        </>
      )}
      {m.draw()}
      <rect width={200} height={120} fill={`url(#v${uid})`} />
    </svg>
  );
});

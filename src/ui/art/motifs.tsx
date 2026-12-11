/**
 * Motivbibliotek – en originalillustration per kort, händelse och mål.
 * Varje motiv ritas ovanpå ett landskap i erans färger.
 */
import type { ReactNode } from 'react';
import { P } from './palette';
import { Boat, Column, Hut, House, Person, Pine, Sun, Tree, Wheat, ink as S } from './primitives';

export interface Motif {
  draw: () => ReactNode;
  /** Vatten i förgrunden i stället för mark. */
  water?: boolean;
  /** Mörk himmel. */
  night?: boolean;
  /** Ingen sol/inga moln i bakgrunden. */
  plain?: boolean;
}

const rows = (y0: number, n: number, step: number, fn: (y: number, i: number) => ReactNode) =>
  Array.from({ length: n }, (_, i) => fn(y0 + i * step, i));

export const MOTIFS: Record<string, Motif> = {
  /* ------------------------------ Era I ------------------------------ */
  field: {
    draw: () => (
      <>
        <path d="M0 96 L200 88 L200 120 L0 120 Z" fill="#c9a24a" {...S} />
        {rows(94, 4, 7, (y, i) => <path key={i} d={`M0 ${y + 2} L200 ${y - 6}`} stroke={P.goldDark} strokeWidth={1} />)}
        {[20, 34, 48, 150, 164, 178].map((x) => <Wheat key={x} x={x} y={100 - (x > 100 ? 4 : 0)} s={1.1} />)}
        <Person x={98} y={98} s={1.2} color={P.green} arm={4} />
        <path d="M108 78 q8 -6 12 2" fill="none" {...S} />
      </>
    ),
  },
  boat: {
    water: true,
    draw: () => (
      <>
        <Boat x={96} y={98} s={1.1} />
        <path d="M60 104 q10 -8 22 -4" fill="none" {...S} strokeDasharray="2 3" />
        <path d="M140 92 l14 0 l-3 4 l-8 0 Z" fill={P.wood} {...S} />
        <Hut x={170} y={88} s={0.7} />
      </>
    ),
  },
  hut: {
    draw: () => (
      <>
        <Pine x={30} y={94} s={1.2} />
        <Pine x={170} y={95} s={1.1} />
        <Hut x={100} y={96} s={1.7} />
        <path d="M108 50 q-6 -8 2 -14 q6 -6 0 -14" fill="none" stroke={P.stoneDark} strokeWidth={2} opacity={0.6} />
        <path d="M140 96 l10 -2 l12 2 l-10 2 Z" fill={P.wood} {...S} />
      </>
    ),
  },
  flint: {
    draw: () => (
      <>
        <path d="M60 100 L80 72 L110 68 L134 82 L140 100 Z" fill={P.stone} {...S} />
        <path d="M88 74 L96 90 M110 70 L114 86" stroke={P.ink} strokeWidth={0.8} />
        <path d="M82 60 L100 38 L112 46 L96 66 Z" fill={P.stoneDark} {...S} />
        <path d="M104 46 L124 26 L130 32 L112 50" fill={P.wood} {...S} />
        {[[70, 64], [128, 60], [140, 70]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y} l3 -6 l3 6 Z`} fill={P.parchment} stroke={P.ink} strokeWidth={0.8} />
        ))}
      </>
    ),
  },
  fire: {
    night: true,
    draw: () => (
      <>
        <path d="M78 98 L122 90 M80 90 L120 98" stroke={P.woodDark} strokeWidth={5} strokeLinecap="round" />
        <path d="M100 42 C112 58 122 66 114 84 C110 94 90 94 86 84 C80 70 96 64 92 52 C100 58 102 52 100 42 Z" fill="#e0782a" {...S} />
        <path d="M100 62 C106 70 110 76 106 84 C102 90 96 88 94 84 C92 76 100 74 100 62 Z" fill="#f4c64e" />
        <Person x={56} y={100} s={1} color={P.rust} arm={-4} />
        <Person x={146} y={100} s={1} color={P.blue} arm={-4} />
      </>
    ),
  },
  petroglyph: {
    plain: true,
    draw: () => (
      <>
        <path d="M0 40 Q60 20 120 34 T200 30 L200 120 L0 120 Z" fill="#8f8577" {...S} />
        <g stroke="#7a2a1a" strokeWidth={2.4} fill="none" strokeLinecap="round">
          <path d="M30 70 Q60 86 90 70 M36 72 L36 62 M48 76 L48 62 M60 78 L60 62 M72 76 L72 62 M84 72 L84 62" />
          <circle cx={130} cy={62} r={10} />
          <path d="M130 48 L130 40 M144 62 L152 62 M116 62 L108 62 M140 52 L146 46 M120 52 L114 46" />
          <path d="M150 92 l0 -14 m-6 4 l12 0 m-6 10 l-5 8 m5 -8 l5 8" />
          <path d="M40 98 q10 -10 20 0 q10 10 20 0" />
        </g>
      </>
    ),
  },
  pot: {
    draw: () => (
      <>
        <path d="M70 100 C60 90 62 70 76 64 L74 56 L96 56 L94 64 C108 70 110 90 100 100 Z" fill={P.rust} {...S} />
        <path d="M66 80 Q85 88 104 80" stroke={P.parchment} strokeWidth={1.4} fill="none" />
        <path d="M118 100 C112 94 112 80 122 76 L122 70 L136 70 L136 76 C146 80 146 94 140 100 Z" fill={P.ochre} {...S} />
        <path d="M116 88 l26 0" stroke={P.ink} strokeWidth={1} strokeDasharray="3 2" />
        <ellipse cx={160} cy={96} rx={16} ry={4} fill={P.stoneDark} {...S} />
        <path d="M150 96 C150 84 170 84 170 96" fill={P.sand} {...S} />
        <Person x={40} y={100} s={1} color={P.green} arm={6} />
      </>
    ),
  },
  grove: {
    draw: () => (
      <>
        <Tree x={50} y={96} s={1.6} color={P.greenDark} />
        <Tree x={150} y={96} s={1.7} color={P.greenDark} />
        <Tree x={100} y={92} s={1.3} color={P.green} />
        <rect x={92} y={86} width={16} height={10} fill={P.stone} {...S} />
        <path d="M96 86 l0 -4 l8 0 l0 4" fill={P.rust} {...S} />
        <path d="M100 82 q-3 -6 0 -10 q3 4 0 10" fill="#f4c64e" stroke={P.ink} strokeWidth={0.8} />
      </>
    ),
  },
  spear: {
    draw: () => (
      <>
        <Pine x={20} y={94} />
        <Pine x={186} y={96} s={1.2} />
        <Person x={70} y={100} s={1.3} color={P.rust} arm={8} />
        <path d="M80 72 L126 40" stroke={P.woodDark} strokeWidth={2} />
        <path d="M126 40 l6 -6 l-2 8 Z" fill={P.stone} {...S} />
        <Person x={100} y={100} s={1.1} color={P.woodDark} arm={6} />
        <path d="M140 96 q6 -14 20 -12 q8 -6 12 2 l-2 10 Z" fill={P.woodDark} {...S} />
        <path d="M168 84 l6 -8 M170 84 l2 -10" {...S} />
      </>
    ),
  },
  stonecircle: {
    draw: () => (
      <>
        <Sun x={100} y={40} r={12} />
        {[30, 56, 82, 118, 144, 170].map((x, i) => (
          <path key={x} d={`M${x - 7} 100 L${x - 6} ${70 - (i % 2) * 6} Q${x} ${64 - (i % 2) * 6} ${x + 6} ${70 - (i % 2) * 6} L${x + 7} 100 Z`} fill={P.stone} {...S} />
        ))}
        <path d="M92 100 L92 74 L108 74 L108 100 M88 74 L112 74 L112 68 L88 68 Z" fill={P.stoneDark} {...S} />
      </>
    ),
  },
  tent: {
    draw: () => (
      <>
        <path d="M40 98 L70 58 L100 98 Z" fill="#c4874a" {...S} />
        <path d="M70 58 L70 98 M60 98 L70 78 L80 98" stroke={P.ink} strokeWidth={1} fill={P.inkSoft} />
        <path d="M106 98 L132 64 L158 98 Z" fill={P.parchmentDark} {...S} />
        <path d="M132 64 l0 -8 l8 3 l-8 3" fill={P.red} {...S} />
        <rect x={160} y={88} width={20} height={10} fill={P.wood} {...S} />
        <circle cx={166} cy={86} r={3} fill={P.gold} {...S} />
        <circle cx={174} cy={86} r={3} fill={P.ochre} {...S} />
        <Person x={22} y={100} s={0.9} color={P.blue} />
      </>
    ),
  },
  tally: {
    plain: true,
    draw: () => (
      <>
        <rect width={200} height={120} fill="#8b6a48" />
        <path d="M0 30 L200 26 M0 70 L200 66 M0 104 L200 100" stroke={P.woodDark} strokeWidth={0.8} opacity={0.6} />
        <path d="M40 50 L160 34 L168 46 L48 62 Z" fill={P.parchment} {...S} />
        {rows(0, 9, 1, (_, i) => <path key={i} d={`M${60 + i * 11} ${50 - i * 1.4} l2 7`} stroke={P.ink} strokeWidth={1.6} />)}
        <path d="M30 92 L150 78 L156 88 L36 102 Z" fill={P.parchmentDark} {...S} />
        {rows(0, 6, 1, (_, i) => <path key={i} d={`M${50 + i * 14} ${92 - i * 1.6} l2 6`} stroke={P.ink} strokeWidth={1.6} />)}
        <circle cx={172} cy={86} r={9} fill="#f0e4c2" {...S} />
        <path d="M168 80 a8 8 0 0 0 0 12 a6 6 0 0 1 0 -12" fill={P.inkSoft} />
      </>
    ),
  },

  /* ------------------------------ Era II ----------------------------- */
  canal: {
    draw: () => (
      <>
        <path d="M0 100 L200 92 L200 120 L0 120 Z" fill="#9ca85a" {...S} />
        <path d="M90 120 L104 92 L116 92 L118 120 Z" fill={P.water} {...S} />
        <path d="M0 106 L104 96 M116 96 L200 100" stroke={P.water} strokeWidth={4} />
        {[30, 60, 150, 178].map((x) => <Wheat key={x} x={x} y={102} />)}
        <path d="M120 60 L120 92 M120 60 L150 56 M150 56 L150 70" {...S} fill="none" />
        <path d="M146 70 l8 0 l-2 6 l-4 0 Z" fill={P.wood} {...S} />
      </>
    ),
  },
  forge: {
    draw: () => (
      <>
        <rect x={40} y={54} width={50} height={44} fill={P.stone} {...S} />
        <path d="M50 98 L50 76 Q65 64 80 76 L80 98 Z" fill="#e0782a" {...S} />
        <path d="M58 54 L58 30 L72 30 L72 54" fill={P.stoneDark} {...S} />
        <path d="M120 98 L124 84 L156 84 L160 98 Z M114 84 L166 84 L166 78 L114 78 Z" fill={P.inkSoft} {...S} />
        <Person x={142} y={78} s={0.9} color={P.rust} arm={6} />
        <path d="M150 54 l10 -6 l2 3 l-10 6 Z" fill={P.stoneDark} {...S} />
        <path d="M170 60 l6 -4 M172 68 l8 0 M168 52 l2 -6" stroke="#e0782a" strokeWidth={1.6} />
      </>
    ),
  },
  glyphs: {
    plain: true,
    draw: () => (
      <>
        <rect width={200} height={120} fill="#c8b48a" />
        <rect x={30} y={14} width={140} height={92} rx={4} fill="#b59a6a" {...S} />
        {rows(28, 5, 16, (y, r) =>
          rows(0, 8, 1, (_, c) => {
            const x = 44 + c * 15;
            const k = (r * 3 + c) % 5;
            const shapes = [
              `M${x} ${y} l6 0 l-3 -6 Z`,
              `M${x} ${y} l0 -8 m3 0 l0 8 m3 -8 l0 8`,
              `M${x + 3} ${y - 4} m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0`,
              `M${x} ${y - 8} l6 8 m0 -8 l-6 8`,
              `M${x} ${y} q3 -10 6 0`,
            ];
            return <path key={`${r}${c}`} d={shapes[k]} fill="none" stroke={P.ink} strokeWidth={1.4} />;
          }),
        )}
      </>
    ),
  },
  loom: {
    draw: () => (
      <>
        <path d="M60 100 L60 36 M140 100 L140 36 M54 40 L146 40 M56 92 L144 92" stroke={P.woodDark} strokeWidth={4} strokeLinecap="round" />
        {rows(0, 14, 1, (_, i) => <path key={i} d={`M${66 + i * 5} 42 L${66 + i * 5} 90`} stroke={i % 3 === 0 ? P.red : P.parchment} strokeWidth={2} />)}
        {rows(50, 6, 7, (y, i) => <path key={i} d={`M64 ${y} L136 ${y}`} stroke={i % 2 ? P.blue : P.ochre} strokeWidth={3} opacity={0.85} />)}
        <Person x={164} y={100} s={1} color={P.blue} arm={-6} />
      </>
    ),
  },
  wheel: {
    draw: () => (
      <>
        <circle cx={100} cy={70} r={28} fill="none" stroke={P.woodDark} strokeWidth={7} />
        <circle cx={100} cy={70} r={28} fill="none" {...S} />
        <circle cx={100} cy={70} r={6} fill={P.wood} {...S} />
        {rows(0, 8, 1, (_, i) => {
          const a = (i * Math.PI) / 4;
          return <path key={i} d={`M${100 + Math.cos(a) * 6} ${70 + Math.sin(a) * 6} L${100 + Math.cos(a) * 25} ${70 + Math.sin(a) * 25}`} stroke={P.woodDark} strokeWidth={3} />;
        })}
        <path d="M30 100 L170 100" stroke={P.woodDark} strokeWidth={2} strokeDasharray="6 4" />
      </>
    ),
  },
  tower: {
    draw: () => (
      <>
        <path d="M82 100 L86 40 L114 40 L118 100 Z" fill={P.stone} {...S} />
        <path d="M80 40 L80 30 L86 30 L86 34 L92 34 L92 30 L98 30 L98 34 L104 34 L104 30 L110 30 L110 34 L114 34 L114 30 L120 30 L120 40 Z" fill={P.stoneDark} {...S} />
        <rect x={96} y={56} width={8} height={12} fill={P.ink} />
        <path d="M100 30 L100 14 L114 18 L100 22" fill={P.red} {...S} />
        {rows(52, 5, 9, (y, i) => <path key={i} d={`M${86 + (i % 2) * 6} ${y} l8 0 M${104 - (i % 2) * 4} ${y + 4} l8 0`} stroke={P.ink} strokeWidth={0.7} opacity={0.5} />)}
        <Pine x={40} y={96} s={1.2} />
        <Pine x={160} y={96} s={1.3} />
      </>
    ),
  },
  temple: {
    draw: () => (
      <>
        <path d="M40 100 L60 70 L140 70 L160 100 Z" fill="#a49a7c" {...S} />
        <path d="M66 70 L66 44 L134 44 L134 70" fill={P.parchment} {...S} />
        <path d="M60 44 L100 24 L140 44 Z" fill={P.rust} {...S} />
        {[74, 88, 102, 116, 128].map((x) => <path key={x} d={`M${x} 46 L${x} 70`} stroke={P.ink} strokeWidth={1.2} />)}
        <path d="M100 24 l0 -8" {...S} />
        <path d="M96 16 q4 -8 8 0" fill="#f4c64e" stroke={P.ink} strokeWidth={0.8} />
      </>
    ),
  },
  granary: {
    draw: () => (
      <>
        <path d="M60 100 L60 60 Q60 40 80 40 Q100 40 100 60 L100 100 Z" fill={P.sand} {...S} />
        <path d="M110 100 L110 66 Q110 50 126 50 Q142 50 142 66 L142 100 Z" fill={P.parchmentDark} {...S} />
        <path d="M56 60 L104 60 M106 66 L146 66" {...S} />
        <rect x={74} y={84} width={12} height={16} fill={P.inkSoft} {...S} />
        <path d="M150 100 l6 -10 l8 0 l6 10 Z" fill="#c9a24a" {...S} />
        <Wheat x={40} y={100} />
        <Wheat x={176} y={100} />
      </>
    ),
  },
  road: {
    draw: () => (
      <>
        <path d="M70 120 L96 66 L104 66 L140 120 Z" fill={P.sand} {...S} />
        <path d="M100 120 L100 70" stroke={P.ink} strokeWidth={1} strokeDasharray="4 4" />
        <path d="M10 82 L50 50 L80 74 L110 40 L150 70 L190 46 L200 60 L200 92 L0 92 Z" fill={P.stone} opacity={0.6} />
        <path d="M120 84 l10 0 l2 -10 l-14 0 Z" fill={P.wood} {...S} />
        <circle cx={122} cy={86} r={3} fill={P.ink} />
        <circle cx={130} cy={86} r={3} fill={P.ink} />
        <Person x={142} y={92} s={0.8} color={P.ochre} />
      </>
    ),
  },
  chief: {
    draw: () => (
      <>
        <Person x={100} y={102} s={2} color={P.red} arm={-2} />
        <path d="M92 52 l4 -8 l4 6 l4 -6 l4 8 Z" fill={P.gold} {...S} />
        <path d="M120 64 L120 104" stroke={P.woodDark} strokeWidth={2.4} />
        <circle cx={120} cy={60} r={4} fill={P.gold} {...S} />
        <Person x={50} y={100} s={0.9} color={P.green} />
        <Person x={150} y={100} s={0.9} color={P.blue} />
        <Person x={170} y={100} s={0.8} color={P.ochre} />
      </>
    ),
  },
  mound: {
    draw: () => (
      <>
        <path d="M20 100 Q100 20 180 100 Z" fill="#7c8a4e" {...S} />
        <path d="M60 80 q20 -10 40 -4 M110 70 q20 0 30 10" stroke={P.ink} strokeWidth={0.8} opacity={0.5} fill="none" />
        <path d="M90 100 L90 84 Q100 76 110 84 L110 100 Z" fill={P.inkSoft} {...S} />
        <path d="M86 84 L114 84" stroke={P.stone} strokeWidth={3} />
        <path d="M100 46 L100 34" {...S} />
        <rect x={96} y={28} width={8} height={6} fill={P.stone} {...S} />
      </>
    ),
  },
  stars: {
    night: true,
    draw: () => (
      <>
        {[[30, 20], [56, 34], [80, 16], [120, 24], [150, 14], [172, 34], [140, 44], [44, 50]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y - 4} L${x + 1.2} ${y - 1.2} L${x + 4} ${y} L${x + 1.2} ${y + 1.2} L${x} ${y + 4} L${x - 1.2} ${y + 1.2} L${x - 4} ${y} L${x - 1.2} ${y - 1.2} Z`} fill="#f4dc8a" />
        ))}
        <path d="M30 20 L56 34 L80 16 M120 24 L150 14 L172 34 L140 44 Z" stroke="#f4dc8a" strokeWidth={0.6} opacity={0.6} fill="none" />
        <Person x={84} y={100} s={1.1} color={P.blueDark} arm={14} />
        <path d="M112 100 L112 76 L118 76 L118 100" fill={P.stone} {...S} />
      </>
    ),
  },

  /* ------------------------------ Era III ---------------------------- */
  aqueduct: {
    draw: () => (
      <>
        <rect x={0} y={34} width={200} height={10} fill={P.parchmentDark} {...S} />
        <path d="M0 34 L200 34" stroke={P.water} strokeWidth={3} />
        {[0, 40, 80, 120, 160].map((x) => (
          <path key={x} d={`M${x} 44 L${x + 40} 44 L${x + 40} 100 L${x + 34} 100 L${x + 34} 66 Q${x + 20} 50 ${x + 6} 66 L${x + 6} 100 L${x} 100 Z`} fill={P.parchment} {...S} />
        ))}
      </>
    ),
  },
  coins: {
    plain: true,
    draw: () => (
      <>
        <rect width={200} height={120} fill="#6e4a2c" />
        {[[60, 70, 22], [110, 54, 26], [150, 80, 18], [84, 96, 16], [134, 104, 12]].map(([x, y, r], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill={P.gold} {...S} />
            <circle cx={x} cy={y} r={r * 0.75} fill="none" stroke={P.goldDark} strokeWidth={1.2} />
            <path d={`M${x - r * 0.3} ${y + r * 0.3} L${x} ${y - r * 0.4} L${x + r * 0.3} ${y + r * 0.3}`} fill="none" stroke={P.goldDark} strokeWidth={1.6} />
          </g>
        ))}
      </>
    ),
  },
  books: {
    plain: true,
    draw: () => (
      <>
        <rect width={200} height={120} fill="#5e3b20" />
        {rows(0, 3, 1, (_, r) => (
          <g key={r}>
            <rect x={10} y={36 + r * 30} width={180} height={4} fill={P.woodDark} />
            {rows(0, 14, 1, (_, i) => {
              const h = 18 + ((i * 7 + r * 3) % 7);
              const colors = [P.red, P.blueDark, P.greenDark, P.ochre, P.parchment];
              return <rect key={i} x={14 + i * 12.6} y={36 + r * 30 - h} width={10} height={h} fill={colors[(i + r) % 5]} stroke={P.ink} strokeWidth={0.8} />;
            })}
          </g>
        ))}
        <rect x={10} y={96} width={180} height={4} fill={P.woodDark} />
      </>
    ),
  },
  scales: {
    draw: () => (
      <>
        <path d="M100 30 L100 96 M80 100 L120 100 L110 96 L90 96 Z" stroke={P.ink} strokeWidth={2.4} fill={P.goldDark} />
        <path d="M60 38 L140 38" stroke={P.goldDark} strokeWidth={3} />
        <path d="M60 38 L48 66 M60 38 L72 66 M140 38 L128 62 M140 38 L152 62" {...S} />
        <path d="M44 66 Q60 78 76 66 Z" fill={P.gold} {...S} />
        <path d="M124 62 Q140 74 156 62 Z" fill={P.gold} {...S} />
        <rect x={20} y={70} width={18} height={24} fill={P.red} {...S} />
        <path d="M24 76 l10 0 M24 82 l10 0" stroke={P.parchment} strokeWidth={1} />
      </>
    ),
  },
  harbor: {
    water: true,
    draw: () => (
      <>
        <path d="M0 84 L70 84 L70 120 L0 120 Z" fill={P.stone} {...S} />
        <House x={20} y={84} s={0.9} />
        <House x={50} y={84} s={0.8} roof={P.red} />
        <Boat x={120} y={104} s={1} sail={P.parchment} />
        <Boat x={172} y={96} s={0.7} sail="#d9c49a" />
        <path d="M70 92 L96 92" stroke={P.woodDark} strokeWidth={3} />
      </>
    ),
  },
  theater: {
    draw: () => (
      <>
        <path d="M20 100 Q100 20 180 100 Z" fill={P.parchmentDark} {...S} />
        {rows(0, 5, 1, (_, i) => <path key={i} d={`M${34 + i * 8} 100 Q100 ${34 + i * 12} ${166 - i * 8} 100`} fill="none" stroke={P.ink} strokeWidth={0.9} />)}
        <path d="M74 100 L74 92 L126 92 L126 100 Z" fill={P.stone} {...S} />
        <Person x={100} y={92} s={0.8} color={P.purple} arm={10} />
      </>
    ),
  },
  shield: {
    draw: () => (
      <>
        {[40, 70, 100, 130, 160].map((x, i) => (
          <g key={x}>
            <path d={`M${x} ${30 + (i % 2) * 4} L${x} 50`} stroke={P.woodDark} strokeWidth={2} />
            <path d={`M${x - 2} ${30 + (i % 2) * 4} l2 -8 l2 8 Z`} fill={P.stone} {...S} />
            <path d={`M${x - 13} 56 L${x + 13} 56 L${x + 13} 80 Q${x} 98 ${x - 13} 80 Z`} fill={i % 2 ? P.red : P.ochre} {...S} />
            <circle cx={x} cy={70} r={4} fill={P.gold} {...S} />
          </g>
        ))}
      </>
    ),
  },
  compass: {
    plain: true,
    draw: () => (
      <>
        <rect width={200} height={120} fill="#e8dcbc" />
        <circle cx={100} cy={64} r={40} fill="none" {...S} />
        <path d="M60 64 L140 64 M100 24 L100 104 M72 36 L128 92 M128 36 L72 92" stroke={P.ink} strokeWidth={0.7} opacity={0.5} />
        <path d="M62 94 L100 26 L138 94" fill="none" stroke={P.ink} strokeWidth={1} />
        <path d="M100 18 L86 96 M100 18 L118 96" stroke={P.goldDark} strokeWidth={3} />
        <circle cx={100} cy={18} r={4} fill={P.gold} {...S} />
        <path d="M86 96 l-2 6 M118 96 l2 6" {...S} />
      </>
    ),
  },
  watermill: {
    draw: () => (
      <>
        <path d="M0 100 L200 100 L200 120 L0 120 Z" fill={P.water} />
        <path d="M0 104 q10 -3 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke={P.white} fill="none" />
        <House x={128} y={100} s={2} roof={P.woodDark} />
        <circle cx={80} cy={84} r={22} fill="none" stroke={P.woodDark} strokeWidth={5} />
        {rows(0, 8, 1, (_, i) => {
          const a = (i * Math.PI) / 4;
          return <path key={i} d={`M80 84 L${80 + Math.cos(a) * 26} ${84 + Math.sin(a) * 26}`} stroke={P.woodDark} strokeWidth={2.4} />;
        })}
        <circle cx={80} cy={84} r={4} fill={P.wood} {...S} />
      </>
    ),
  },
  columns: {
    draw: () => (
      <>
        <path d="M40 100 L160 100 L160 94 L40 94 Z" fill={P.parchmentDark} {...S} />
        {[56, 84, 116, 144].map((x) => <Column key={x} x={x} y={94} h={56} w={10} />)}
        <path d="M40 34 L160 34 L100 16 Z" fill={P.parchment} {...S} />
        <Person x={92} y={92} s={0.8} color={P.parchmentDark} arm={6} />
        <Person x={108} y={92} s={0.8} color={P.blue} arm={-4} />
      </>
    ),
  },
  lighthouse: {
    water: true,
    draw: () => (
      <>
        <path d="M60 120 L70 90 L130 90 L140 120 Z" fill={P.stone} {...S} />
        <path d="M80 90 L86 30 L114 30 L120 90 Z" fill={P.parchment} {...S} />
        <path d="M84 60 L116 60 M82 76 L118 76" stroke={P.ink} strokeWidth={1} />
        <rect x={88} y={18} width={24} height={12} fill="#f4c64e" {...S} />
        <path d="M86 18 L100 8 L114 18 Z" fill={P.red} {...S} />
        <path d="M112 22 L196 6 L196 40 Z M88 22 L4 6 L4 40 Z" fill="#f4dc8a" opacity={0.4} />
        <Boat x={170} y={104} s={0.5} />
      </>
    ),
  },
  milestone: {
    draw: () => (
      <>
        <path d="M0 108 L200 96 L200 104 L0 116 Z" fill={P.stone} {...S} />
        <path d="M0 112 L200 100" stroke={P.ink} strokeWidth={0.7} strokeDasharray="10 4" />
        <path d="M86 98 L86 54 Q100 42 114 54 L114 98 Z" fill={P.parchmentDark} {...S} />
        <text x={100} y={78} textAnchor="middle" fontFamily="serif" fontSize={14} fill={P.ink}>XII</text>
        <path d="M150 90 L150 66 M146 66 L174 66" {...S} />
        <path d="M174 66 l-4 -4 m4 4 l-4 4" {...S} />
      </>
    ),
  },

  /* ------------------------------ Era IV ----------------------------- */
  cathedral: {
    draw: () => (
      <>
        <path d="M50 100 L50 56 L150 56 L150 100 Z" fill={P.parchmentDark} {...S} />
        <path d="M84 100 L84 30 L100 6 L116 30 L116 100 Z" fill={P.parchment} {...S} />
        <path d="M46 58 L100 34 L154 58 Z" fill={P.blueDark} {...S} />
        <circle cx={100} cy={46} r={7} fill="#c46a2a" {...S} />
        <path d="M93 46 L107 46 M100 39 L100 53" stroke={P.ink} strokeWidth={0.8} />
        <path d="M94 100 L94 80 Q100 72 106 80 L106 100 Z" fill={P.inkSoft} {...S} />
        {[60, 72, 128, 140].map((x) => <path key={x} d={`M${x} 92 L${x} 74 Q${x + 4} 68 ${x + 8} 74 L${x + 8} 92 Z`} fill={P.blue} {...S} />)}
        <path d="M100 6 L100 -2" {...S} />
      </>
    ),
  },
  university: {
    draw: () => (
      <>
        <rect x={30} y={50} width={140} height={50} fill={P.rust} {...S} />
        <path d="M26 52 L100 24 L174 52 Z" fill={P.blueDark} {...S} />
        {rows(0, 6, 1, (_, i) => <rect key={i} x={40 + i * 22} y={60} width={10} height={14} fill={P.parchment} {...S} />)}
        <rect x={90} y={80} width={20} height={20} fill={P.inkSoft} {...S} />
        <path d="M94 20 L106 20 L106 10 L94 10 Z" fill={P.parchment} {...S} />
        <circle cx={100} cy={15} r={3} fill={P.ink} />
      </>
    ),
  },
  press: {
    plain: true,
    draw: () => (
      <>
        <rect width={200} height={120} fill="#7a5a3a" />
        <path d="M50 104 L50 20 M150 104 L150 20 M44 22 L156 22" stroke={P.woodDark} strokeWidth={8} strokeLinecap="round" />
        <path d="M100 22 L100 54" stroke={P.ink} strokeWidth={4} />
        <path d="M80 34 L120 34" stroke={P.ink} strokeWidth={3} />
        <rect x={70} y={54} width={60} height={10} fill={P.stoneDark} {...S} />
        <rect x={60} y={76} width={80} height={8} fill={P.woodDark} {...S} />
        <rect x={68} y={66} width={64} height={10} fill={P.parchment} {...S} />
        <path d="M74 70 l20 0 M98 70 l28 0 M74 73 l40 0" stroke={P.ink} strokeWidth={0.8} />
      </>
    ),
  },
  ship: {
    water: true,
    draw: () => (
      <>
        <path d="M40 96 Q100 116 160 96 L170 84 L30 84 Z" fill={P.woodDark} {...S} />
        <path d="M30 84 L170 84" stroke={P.gold} strokeWidth={2} />
        {[70, 100, 130].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 84 L${x} ${18 + i * 4}`} {...S} />
            <path d={`M${x - 16} ${28 + i * 4} Q${x} ${34 + i * 4} ${x + 16} ${28 + i * 4} L${x + 14} ${52 + i * 4} Q${x} ${58 + i * 4} ${x - 14} ${52 + i * 4} Z`} fill={P.white} {...S} />
            <path d={`M${x - 12} ${58 + i * 4} Q${x} ${62 + i * 4} ${x + 12} ${58 + i * 4} L${x + 10} ${76} L${x - 10} ${76} Z`} fill={P.white} {...S} />
          </g>
        ))}
        <path d="M130 22 l12 3 l-12 3" fill={P.red} {...S} />
      </>
    ),
  },
  observatory: {
    night: true,
    draw: () => (
      <>
        <rect x={70} y={64} width={60} height={36} fill={P.parchmentDark} {...S} />
        <path d="M66 66 Q100 22 134 66 Z" fill={P.stone} {...S} />
        <path d="M100 52 L140 22" stroke={P.goldDark} strokeWidth={6} strokeLinecap="round" />
        <path d="M100 52 L140 22" {...S} />
        {[[30, 20], [56, 40], [170, 30], [180, 60], [150, 12]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.8} fill="#f4dc8a" />)}
        <circle cx={40} cy={30} r={8} fill="#f0e4c2" {...S} />
      </>
    ),
  },
  guild: {
    draw: () => (
      <>
        <House x={60} y={100} s={2.2} wall={P.parchment} roof={P.woodDark} />
        <path d="M100 50 L124 50 M112 50 L112 40" stroke={P.woodDark} strokeWidth={2} />
        <rect x={102} y={52} width={20} height={14} fill={P.gold} {...S} />
        <path d="M106 62 l12 -8 M106 54 l12 8" stroke={P.ink} strokeWidth={1.4} />
        <Person x={150} y={100} s={1.1} color={P.woodDark} arm={6} />
        <Person x={170} y={100} s={0.9} color={P.green} />
      </>
    ),
  },
  fortress: {
    draw: () => (
      <>
        <path d="M20 100 L40 60 L160 60 L180 100 Z" fill={P.stoneDark} {...S} />
        <path d="M44 60 L44 40 L156 40 L156 60" fill={P.stone} {...S} />
        {rows(0, 9, 1, (_, i) => <rect key={i} x={44 + i * 13} y={34} width={7} height={6} fill={P.stone} {...S} />)}
        <path d="M30 100 L30 30 L56 30 L56 100 M144 100 L144 30 L170 30 L170 100" fill={P.stone} {...S} />
        <path d="M86 100 L86 72 Q100 60 114 72 L114 100 Z" fill={P.inkSoft} {...S} />
        <path d="M43 30 L43 16 L56 20 L43 24" fill={P.red} {...S} />
      </>
    ),
  },
  crops: {
    draw: () => (
      <>
        <path d="M0 92 L200 86 L200 120 L0 120 Z" fill="#9ca85a" {...S} />
        <path d="M0 92 L66 90 L60 120 L0 120 Z" fill="#c9a24a" {...S} />
        <path d="M66 90 L134 88 L138 120 L60 120 Z" fill="#6b8a3a" {...S} />
        <path d="M134 88 L200 86 L200 120 L138 120 Z" fill="#8b6a48" {...S} />
        {rows(96, 3, 8, (y, i) => <path key={i} d={`M140 ${y} L200 ${y - 2}`} stroke={P.woodDark} strokeWidth={1} />)}
        {[16, 34, 50].map((x) => <Wheat key={x} x={x} y={104} />)}
        {[80, 96, 112, 124].map((x) => <circle key={x} cx={x} cy={100} r={4} fill="#4d7030" {...S} />)}
        <House x={170} y={74} s={0.8} />
      </>
    ),
  },
  easel: {
    draw: () => (
      <>
        <path d="M80 104 L96 30 M120 104 L104 30 M100 30 L100 104" stroke={P.woodDark} strokeWidth={3} />
        <rect x={70} y={34} width={60} height={46} fill={P.parchment} {...S} />
        <path d="M74 72 Q90 50 104 62 T126 52 L126 76 L74 76 Z" fill={P.green} />
        <circle cx={112} cy={46} r={5} fill="#f2c45a" />
        <path d="M150 90 q-10 -10 4 -16 q16 -4 18 8 q0 8 -10 8 q-6 0 -6 4 Z" fill={P.sand} {...S} />
        <circle cx={156} cy={80} r={2} fill={P.red} />
        <circle cx={164} cy={78} r={2} fill={P.blue} />
      </>
    ),
  },
  sextant: {
    plain: true,
    draw: () => (
      <>
        <rect width={200} height={120} fill="#2f4d66" />
        {[[30, 20], [60, 14], [160, 24], [176, 70], [24, 80], [140, 10]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.6} fill="#f4dc8a" />)}
        <path d="M100 22 L56 96 A52 52 0 0 0 144 96 Z" fill="none" stroke={P.gold} strokeWidth={3} />
        <path d="M56 96 A52 52 0 0 0 144 96" fill="none" stroke={P.goldDark} strokeWidth={6} />
        <path d="M100 22 L124 98" stroke={P.gold} strokeWidth={2} />
        <circle cx={100} cy={22} r={4} fill={P.gold} {...S} />
        <rect x={76} y={50} width={16} height={8} fill={P.goldDark} {...S} />
      </>
    ),
  },
  chronicle: {
    plain: true,
    draw: () => (
      <>
        <rect width={200} height={120} fill="#6e4a2c" />
        <path d="M30 100 L100 92 L170 100 L170 30 L100 22 L30 30 Z" fill={P.parchment} {...S} />
        <path d="M100 22 L100 92" {...S} />
        {rows(38, 6, 8, (y, i) => (
          <g key={i}>
            <path d={`M40 ${y} L${92 - (i % 2) * 8} ${y - 1}`} stroke={P.ink} strokeWidth={1} />
            <path d={`M108 ${y - 1} L${160 - (i % 3) * 6} ${y}`} stroke={P.ink} strokeWidth={1} />
          </g>
        ))}
        <rect x={40} y={34} width={10} height={10} fill={P.red} />
        <path d="M150 90 L182 30 L186 32 L156 92 Z" fill={P.parchmentDark} {...S} />
      </>
    ),
  },
  cityhall: {
    draw: () => (
      <>
        <rect x={40} y={52} width={120} height={48} fill={P.parchment} {...S} />
        <path d="M36 54 L164 54 L156 44 L44 44 Z" fill={P.red} {...S} />
        <rect x={88} y={20} width={24} height={26} fill={P.parchment} {...S} />
        <path d="M86 22 L100 6 L114 22 Z" fill={P.blueDark} {...S} />
        <circle cx={100} cy={32} r={6} fill={P.white} {...S} />
        <path d="M100 32 l0 -4 M100 32 l3 0" stroke={P.ink} strokeWidth={1} />
        {rows(0, 5, 1, (_, i) => <path key={i} d={`M${50 + i * 24} 92 L${50 + i * 24} 66 Q${56 + i * 24} 60 ${62 + i * 24} 66 L${62 + i * 24} 92 Z`} fill={P.blue} {...S} />)}
      </>
    ),
  },

  /* ----------------------------- Händelser --------------------------- */
  drought: {
    draw: () => (
      <>
        <Sun x={150} y={30} r={16} color="#f0a038" />
        <path d="M0 92 L200 92 L200 120 L0 120 Z" fill="#c9a774" />
        <path d="M20 100 l10 6 l-4 8 M60 96 l6 10 l10 2 M120 100 l-6 8 l8 6 M160 98 l10 6" stroke={P.ink} strokeWidth={1} fill="none" />
        <path d="M70 92 l4 -12 m-2 6 l-6 -4 M100 92 l-2 -10 m0 4 l6 -4" stroke={P.goldDark} strokeWidth={1.4} />
      </>
    ),
  },
  wolf: {
    night: true,
    draw: () => (
      <>
        <circle cx={150} cy={30} r={14} fill="#f0e4c2" {...S} />
        <Pine x={30} y={96} s={1.4} />
        <Pine x={180} y={98} s={1.2} />
        <path d="M70 100 L76 84 Q80 70 96 70 L120 70 Q130 70 134 62 L132 52 L138 58 L142 50 L144 62 Q150 72 140 78 L134 84 L136 100 L130 100 L128 88 L100 88 L94 100 L88 100 L88 88 L80 100 Z" fill={P.stoneDark} {...S} />
        <circle cx={140} cy={62} r={1.4} fill="#f4dc8a" />
      </>
    ),
  },
  spring: {
    draw: () => (
      <>
        <Sun x={40} y={30} r={10} />
        <Tree x={120} y={94} s={1.6} color="#7f9b4e" />
        {[[30, 100], [60, 104], [90, 98], [150, 104], [180, 100]].map(([x, y], i) => (
          <g key={i}>
            <path d={`M${x} ${y} l0 -8`} stroke={P.green} strokeWidth={1.4} />
            <circle cx={x} cy={y - 10} r={3} fill={i % 2 ? '#e8a0a0' : '#f4dc8a'} {...S} />
          </g>
        ))}
        <path d="M110 70 q4 -4 8 0 M126 66 q4 -4 8 0" stroke={P.ink} fill="none" />
      </>
    ),
  },
  caravan: {
    draw: () => (
      <>
        <Sun x={170} y={26} r={9} />
        {[50, 110].map((x) => (
          <g key={x}>
            <path d={`M${x - 20} 86 Q${x - 18} 70 ${x} 72 Q${x + 18} 70 ${x + 18} 82 L${x + 24} 70 L${x + 30} 72 L${x + 24} 88 L${x + 16} 88 L${x + 16} 100 M${x - 16} 88 L${x - 16} 100`} fill={P.sand} {...S} />
            <rect x={x - 10} y={62} width={20} height={10} fill={P.red} {...S} />
          </g>
        ))}
        <Person x={160} y={100} s={1} color={P.blue} />
      </>
    ),
  },
  flood: {
    water: true,
    draw: () => (
      <>
        <House x={60} y={92} s={1.2} />
        <Tree x={140} y={88} s={1.2} />
        <path d="M0 80 q20 -10 40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke={P.white} strokeWidth={1.4} />
        <path d="M120 40 q10 -14 28 -6 q14 -8 22 6 Z" fill={P.stoneDark} />
        <path d="M130 46 l-4 10 M144 46 l-4 12 M158 46 l-4 10" stroke={P.blueDark} strokeWidth={1.2} />
      </>
    ),
  },
  torch: {
    night: true,
    draw: () => (
      <>
        <House x={140} y={96} s={1.6} roof={P.rust} />
        <path d="M130 50 C136 40 150 36 146 22 C156 30 160 40 154 52 Z" fill="#e0782a" {...S} />
        <Person x={60} y={100} s={1.3} color={P.ink} arm={8} />
        <path d="M70 72 L80 52" stroke={P.woodDark} strokeWidth={2.4} />
        <path d="M80 52 q-4 -8 2 -14 q6 8 0 14 Z" fill="#f4c64e" {...S} />
      </>
    ),
  },
  feast: {
    draw: () => (
      <>
        <path d="M30 80 L170 80 L170 88 L30 88 Z" fill={P.wood} {...S} />
        <path d="M40 88 L40 100 M160 88 L160 100" {...S} />
        <ellipse cx={70} cy={76} rx={12} ry={5} fill={P.rust} {...S} />
        <circle cx={100} cy={74} r={6} fill="#c4504a" {...S} />
        <path d="M120 80 L124 64 L134 64 L138 80 Z" fill={P.gold} {...S} />
        {[50, 80, 110, 140].map((x, i) => <Person key={x} x={x} y={74} s={0.8} color={[P.red, P.blue, P.green, P.ochre][i]} arm={8} />)}
        <path d="M30 30 L170 30" stroke={P.red} strokeWidth={1} />
        {rows(0, 8, 1, (_, i) => <path key={i} d={`M${36 + i * 18} 30 l6 10 l6 -10`} fill={i % 2 ? P.gold : P.red} stroke={P.ink} strokeWidth={0.7} />)}
      </>
    ),
  },
  rockfall: {
    draw: () => (
      <>
        <path d="M20 100 L60 30 L120 24 L180 100 Z" fill={P.stone} {...S} />
        <path d="M90 100 L90 70 Q100 60 110 70 L110 100 Z" fill={P.ink} />
        {[[86, 62, 8], [104, 58, 10], [96, 76, 7], [114, 80, 6]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={P.stoneDark} {...S} />)}
        <path d="M60 40 L70 56 L64 70 M140 50 L130 64" stroke={P.ink} strokeWidth={1.2} fill="none" />
      </>
    ),
  },
  crow: {
    draw: () => (
      <>
        <path d="M0 40 L200 40 L200 0 L0 0 Z" fill="#9a8f7a" opacity={0.5} />
        <House x={70} y={96} s={1.4} roof={P.stoneDark} />
        <House x={130} y={96} s={1.2} roof={P.stoneDark} />
        <path d="M90 40 q8 -8 16 0 q8 -8 16 0 q-8 2 -16 4 q-8 -2 -16 -4 Z" fill={P.ink} />
        <path d="M40 30 q6 -6 12 0 q6 -6 12 0 q-6 2 -12 3 q-6 -1 -12 -3 Z" fill={P.ink} />
        <path d="M150 54 q5 -5 10 0 q5 -5 10 0 q-5 2 -10 3 q-5 -1 -10 -3 Z" fill={P.ink} />
      </>
    ),
  },
  swords: {
    draw: () => (
      <>
        <path d="M50 100 L140 20 M150 100 L60 20" stroke={P.stone} strokeWidth={6} strokeLinecap="round" />
        <path d="M50 100 L140 20 M150 100 L60 20" stroke={P.ink} strokeWidth={1} />
        <path d="M60 80 L78 98 M140 80 L122 98" stroke={P.gold} strokeWidth={5} strokeLinecap="round" />
        <circle cx={100} cy={64} r={10} fill={P.red} {...S} />
      </>
    ),
  },
  nugget: {
    draw: () => (
      <>
        <path d="M0 96 Q100 84 200 96 L200 120 L0 120 Z" fill={P.water} {...S} />
        <path d="M60 104 l10 -10 l14 2 l6 10 l-12 6 Z" fill={P.gold} {...S} />
        <path d="M110 108 l8 -8 l10 2 l2 8 l-10 4 Z" fill={P.gold} {...S} />
        <Person x={150} y={96} s={1.1} color={P.woodDark} arm={-10} />
        <ellipse cx={136} cy={92} rx={12} ry={3} fill={P.wood} {...S} />
      </>
    ),
  },
  blight: {
    draw: () => (
      <>
        <path d="M0 96 L200 90 L200 120 L0 120 Z" fill="#8b7a4a" {...S} />
        {[20, 46, 72, 98, 124, 150, 176].map((x) => (
          <path key={x} d={`M${x} 100 l0 -12 q2 -6 8 -4 M${x} 94 q-4 -2 -6 2`} stroke="#5e4a2a" strokeWidth={1.4} fill="none" />
        ))}
        <path d="M30 30 q30 -16 60 0 q30 -16 60 0 q20 -6 30 4 L180 46 L30 46 Z" fill="#9a8f7a" {...S} />
      </>
    ),
  },
  storm: {
    water: true,
    night: true,
    draw: () => (
      <>
        <path d="M0 60 q25 -20 50 0 t50 0 t50 0 t50 0 L200 120 L0 120 Z" fill={P.blueDark} {...S} />
        <path d="M100 6 L90 30 L102 30 L92 54" fill="none" stroke="#f4dc8a" strokeWidth={2.4} />
        <Boat x={150} y={80} s={0.6} />
        <path d="M10 20 q20 -14 50 -4 q30 -10 40 4 Z" fill={P.stoneDark} />
      </>
    ),
  },
  lyre: {
    draw: () => (
      <>
        <path d="M80 100 Q60 70 72 40 Q76 30 84 36 Q76 60 92 90 L108 90 Q124 60 116 36 Q124 30 128 40 Q140 70 120 100 Z" fill={P.gold} {...S} />
        <path d="M84 40 L116 40" stroke={P.woodDark} strokeWidth={3} />
        {[92, 98, 104, 110].map((x) => <path key={x} d={`M${x} 40 L${x} 92`} stroke={P.ink} strokeWidth={0.8} />)}
        <path d="M150 40 q6 -6 4 4 l0 18 q-6 -2 -6 4 q0 6 6 2" fill="none" {...S} />
        <path d="M40 54 q6 -6 4 4 l0 14 q-6 -2 -6 4 q0 6 6 2" fill="none" {...S} />
      </>
    ),
  },
  siege: {
    draw: () => (
      <>
        <path d="M110 100 L110 40 L190 40 L190 100 Z" fill={P.stone} {...S} />
        {rows(0, 6, 1, (_, i) => <rect key={i} x={110 + i * 14} y={34} width={8} height={6} fill={P.stone} {...S} />)}
        <path d="M20 100 L40 70 L70 70 L80 100 Z" fill={P.wood} {...S} />
        <path d="M50 70 L80 30" stroke={P.woodDark} strokeWidth={3} />
        <circle cx={82} cy={28} r={4} fill={P.stoneDark} {...S} />
        <path d="M86 26 Q100 14 110 30" fill="none" stroke={P.ink} strokeDasharray="2 3" />
      </>
    ),
  },
  voyage: {
    water: true,
    draw: () => (
      <>
        <Sun x={160} y={70} r={16} />
        <Boat x={80} y={98} s={1.2} sail={P.parchment} />
        <path d="M0 76 L200 76" stroke={P.ink} strokeWidth={0.8} opacity={0.4} />
        <path d="M120 40 q4 -4 8 0 M136 34 q4 -4 8 0" stroke={P.ink} fill="none" />
      </>
    ),
  },
  family: {
    draw: () => (
      <>
        <Hut x={150} y={96} s={1.4} />
        <Person x={60} y={100} s={1.3} color={P.rust} />
        <Person x={82} y={100} s={1.2} color={P.green} />
        <Person x={100} y={100} s={0.8} color={P.blue} />
        <Person x={114} y={100} s={0.7} color={P.ochre} />
      </>
    ),
  },
};

export const SITE_MOTIF: Record<string, string> = {
  fields: 'field',
  forest: 'forestSite',
  quarry: 'quarrySite',
  academy: 'tally',
  market: 'tent',
  workshop: 'workshopSite',
  home: 'family',
  council: 'councilSite',
};

MOTIFS.forestSite = {
  draw: () => (
    <>
      {[20, 46, 72, 128, 154, 180].map((x, i) => <Pine key={x} x={x} y={96 + (i % 2) * 2} s={1.3 + (i % 3) * 0.2} />)}
      <path d="M92 98 L120 92 M94 92 L118 98" stroke={P.woodDark} strokeWidth={5} strokeLinecap="round" />
      <Person x={104} y={88} s={0.9} color={P.rust} arm={6} />
    </>
  ),
};
MOTIFS.quarrySite = {
  draw: () => (
    <>
      <path d="M0 50 L60 40 L80 70 L120 64 L140 40 L200 48 L200 100 L0 100 Z" fill={P.stone} {...S} />
      <path d="M60 40 L60 70 M140 40 L140 66 M20 60 L50 60 M150 70 L190 70" stroke={P.ink} strokeWidth={1} />
      <rect x={86} y={80} width={20} height={14} fill={P.parchmentDark} {...S} />
      <rect x={110} y={84} width={16} height={10} fill={P.parchmentDark} {...S} />
      <Person x={70} y={100} s={1} color={P.ochre} arm={8} />
    </>
  ),
};
MOTIFS.workshopSite = {
  draw: () => (
    <>
      <path d="M50 100 L50 50 L130 50 L130 100" fill="none" stroke={P.woodDark} strokeWidth={3} />
      <path d="M46 52 L90 30 L134 52" fill="none" stroke={P.woodDark} strokeWidth={3} />
      <path d="M50 70 L130 70 M70 50 L70 100 M110 50 L110 100" stroke={P.wood} strokeWidth={2} />
      <path d="M50 100 L90 100 L90 74 L50 74 Z" fill={P.parchmentDark} {...S} />
      <Person x={150} y={100} s={1.1} color={P.rust} arm={10} />
      <path d="M160 74 L172 64 M168 60 l8 8" stroke={P.ink} strokeWidth={2.4} />
    </>
  ),
};
MOTIFS.councilSite = {
  draw: () => (
    <>
      <ellipse cx={100} cy={92} rx={50} ry={10} fill={P.woodDark} {...S} />
      {[56, 78, 100, 122, 144].map((x, i) => <Person key={x} x={x} y={88} s={0.9} color={[P.red, P.blue, P.gold, P.green, P.purple][i]} />)}
      <Column x={30} y={100} h={60} />
      <Column x={170} y={100} h={60} />
    </>
  ),
};

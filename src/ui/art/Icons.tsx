/**
 * Symbolsystem: resurser, symboler (taggar), korttyper och spelbegrepp.
 * Alla ikoner är runda brickor (som spelmarkörer) med ett vitt tecken.
 */
import { P, RESOURCE_COLORS, TAG_COLORS, TYPE_COLORS } from './palette';

const glyphs: Record<string, JSX.Element> = {
  food: (
    <g fill="#fff8e6" stroke="none">
      <path d="M12 19 L12 7" stroke="#fff8e6" strokeWidth={1.3} />
      {[8, 10.5, 13].map((y) => (
        <g key={y}>
          <ellipse cx={10.3} cy={y} rx={1.3} ry={2.2} transform={`rotate(-28 10.3 ${y})`} />
          <ellipse cx={13.7} cy={y} rx={1.3} ry={2.2} transform={`rotate(28 13.7 ${y})`} />
        </g>
      ))}
      <ellipse cx={12} cy={5.6} rx={1.2} ry={2} />
    </g>
  ),
  wood: (
    <g fill="#fff8e6">
      <rect x={5} y={12} width={14} height={4} rx={2} />
      <rect x={6} y={7.5} width={12} height={4} rx={2} />
      <circle cx={17} cy={14} r={1.2} fill={RESOURCE_COLORS.wood} />
      <circle cx={16} cy={9.5} r={1.2} fill={RESOURCE_COLORS.wood} />
    </g>
  ),
  stone: (
    <g fill="#fff8e6">
      <path d="M5 16 L7 10 L12 8 L17 10 L19 16 L12 18 Z" />
      <path d="M7 10 L12 12 L17 10 M12 12 L12 18" stroke={RESOURCE_COLORS.stone} strokeWidth={1} fill="none" />
    </g>
  ),
  knowledge: (
    <g fill="#fff8e6">
      <path d="M6 7 Q9 6 12 8 Q15 6 18 7 L18 17 Q15 16 12 18 Q9 16 6 17 Z" />
      <path d="M12 8 L12 18 M8 10 l2.5 0.5 M8 12.5 l2.5 0.5 M13.5 10.5 l2.5 -0.5 M13.5 13 l2.5 -0.5" stroke={RESOURCE_COLORS.knowledge} strokeWidth={0.8} fill="none" />
    </g>
  ),
  gold: (
    <g>
      <circle cx={12} cy={12} r={6.4} fill="#fff4cc" />
      <circle cx={12} cy={12} r={4.6} fill="none" stroke={RESOURCE_COLORS.gold} strokeWidth={1} />
      <path d="M10.4 14 L12 9.6 L13.6 14" fill="none" stroke={RESOURCE_COLORS.gold} strokeWidth={1.3} />
    </g>
  ),
  glory: (
    <g fill="none" stroke="#fff8e6" strokeWidth={1.3} strokeLinecap="round">
      <path d="M8 18 Q4 12 8 6 M16 18 Q20 12 16 6" />
      <path d="M7 15 l-2 -1 M6.2 12 l-2 -0.6 M6.6 9 l-1.8 -1.2 M17 15 l2 -1 M17.8 12 l2 -0.6 M17.4 9 l1.8 -1.2" />
      <path d="M12 9.5 l1 2 l2.2 .3 l-1.6 1.5 l.4 2.2 l-2 -1 l-2 1 l.4 -2.2 l-1.6 -1.5 l2.2 -.3 Z" fill="#fff8e6" stroke="none" />
    </g>
  ),
  folk: (
    <g fill="#fff8e6">
      <circle cx={12} cy={7.6} r={2.6} />
      <path d="M7.5 18 L8.5 12.5 Q9 10.8 12 10.8 Q15 10.8 15.5 12.5 L16.5 18 Z" />
    </g>
  ),
  farming: (
    <g fill="none" stroke="#fff8e6" strokeWidth={1.5} strokeLinecap="round">
      <path d="M7 17 Q14 17 16 9 Q17 6 14 6" />
      <path d="M7 17 L5.5 18.5" strokeWidth={2.2} />
    </g>
  ),
  craft: (
    <g fill="#fff8e6">
      <rect x={6} y={6} width={10} height={4.4} rx={0.8} transform="rotate(-35 11 8)" />
      <path d="M11.5 10.5 L17.5 18.5" stroke="#fff8e6" strokeWidth={2} strokeLinecap="round" />
    </g>
  ),
  learning: (
    <g fill="#fff8e6">
      <path d="M12 6 a4.5 4.5 0 0 1 4.5 4.5 c0 2 -1.5 3 -2 4.5 l-5 0 c-0.5 -1.5 -2 -2.5 -2 -4.5 A4.5 4.5 0 0 1 12 6 Z" />
      <rect x={9.6} y={15.6} width={4.8} height={1.4} />
      <rect x={10.2} y={17.6} width={3.6} height={1.2} />
    </g>
  ),
  trade: (
    <g fill="none" stroke="#fff8e6" strokeWidth={1.3} strokeLinecap="round">
      <path d="M12 6 L12 18 M7 8 L17 8 M9 18 L15 18" />
      <path d="M7 8 L5 13 Q7 15 9 13 Z M17 8 L15 13 Q17 15 19 13 Z" fill="#fff8e6" />
    </g>
  ),
  faith: (
    <g fill="#fff8e6">
      <circle cx={12} cy={12} r={3.2} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <path key={i} d={`M${12 + Math.cos(a) * 4.6} ${12 + Math.sin(a) * 4.6} L${12 + Math.cos(a) * 6.8} ${12 + Math.sin(a) * 6.8}`} stroke="#fff8e6" strokeWidth={1.4} strokeLinecap="round" />;
      })}
    </g>
  ),
  power: (
    <g>
      <path d="M12 5.5 L17.5 7.5 L17 13 Q15.5 17 12 18.6 Q8.5 17 7 13 L6.5 7.5 Z" fill="#fff8e6" />
      <path d="M12 7.5 L12 16.5" stroke={TAG_COLORS.power} strokeWidth={1.2} />
    </g>
  ),
  building: (
    <g fill="#fff8e6">
      <path d="M5.5 11 L12 5.5 L18.5 11 Z" />
      <rect x={7} y={11} width={10} height={7} />
      <rect x={10.6} y={13.5} width={2.8} height={4.5} fill={TYPE_COLORS.building} />
    </g>
  ),
  technology: (
    <g>
      <circle cx={12} cy={12} r={5} fill="none" stroke="#fff8e6" strokeWidth={2.4} strokeDasharray="2.2 1.7" />
      <circle cx={12} cy={12} r={3.4} fill="none" stroke="#fff8e6" strokeWidth={1.4} />
    </g>
  ),
  culture: (
    <g fill="none" stroke="#fff8e6" strokeWidth={1.3}>
      <path d="M8 18 Q5 12 8 7 Q9.5 6 10 8 Q8.5 12 10.5 16 L13.5 16 Q15.5 12 14 8 Q14.5 6 16 7 Q19 12 16 18 Z" fill="#fff8e6" />
    </g>
  ),
  monument: (
    <g fill="#fff8e6">
      <path d="M10 18 L10.8 8 L12 5.5 L13.2 8 L14 18 Z" />
      <rect x={7.5} y={18} width={9} height={1.6} />
    </g>
  ),
  rest: (
    <g fill="none" stroke="#fff8e6" strokeWidth={1.4} strokeLinecap="round">
      <path d="M8 8 l4 0 l-4 5 l4 0 M13 12 l3 0 l-3 4 l3 0" />
    </g>
  ),
  blocked: (
    <g fill="none" stroke="#fff8e6" strokeWidth={2} strokeLinecap="round">
      <circle cx={12} cy={12} r={5.5} />
      <path d="M8 16 L16 8" />
    </g>
  ),
  event: (
    <g fill="#fff8e6">
      <path d="M12 5 L13.6 10.4 L19 12 L13.6 13.6 L12 19 L10.4 13.6 L5 12 L10.4 10.4 Z" />
    </g>
  ),
  objective: (
    <g fill="none" stroke="#fff8e6" strokeWidth={1.4}>
      <circle cx={12} cy={12} r={6} />
      <circle cx={12} cy={12} r={3} />
      <circle cx={12} cy={12} r={0.8} fill="#fff8e6" />
    </g>
  ),
  upkeep: (
    <g fill="#fff8e6">
      <path d="M6 11 L18 11 Q18 17 12 17 Q6 17 6 11 Z" />
      <path d="M10 9 q-1 -2 0 -3 M13 9 q-1 -2 0 -3" stroke="#fff8e6" fill="none" strokeWidth={1} />
    </g>
  ),
  harvest: (
    <g fill="none" stroke="#fff8e6" strokeWidth={1.4} strokeLinecap="round">
      <path d="M12 18 L12 9 M12 12 Q8 12 7 8 Q11 8 12 12 M12 10 Q16 10 17 6 Q13 6 12 10" />
    </g>
  ),
};

const colorFor = (name: string): string =>
  RESOURCE_COLORS[name] ??
  TAG_COLORS[name] ??
  TYPE_COLORS[name] ??
  ({ rest: P.green, blocked: P.red, event: P.rust, objective: P.blueDark, upkeep: P.woodDark, harvest: P.green } as Record<string, string>)[name] ??
  P.inkSoft;

export function Icon({ name, size = 22, className, title }: { name: string; size?: number; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={`icon ${className ?? ''}`} role={title ? 'img' : 'presentation'} aria-label={title} aria-hidden={title ? undefined : true}>
      <circle cx={12} cy={12} r={11} fill={colorFor(name)} stroke="#2b2118" strokeWidth={1.2} />
      <circle cx={12} cy={12} r={9.4} fill="none" stroke="#fff8e6" strokeWidth={0.5} opacity={0.5} />
      {glyphs[name] ?? null}
    </svg>
  );
}

/** Arbetarfigur (meeple) för platser. */
export function Worker({ size = 26, color = '#8e2f1f', ghost = false }: { size?: number; color?: string; ghost?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={`worker ${ghost ? 'ghost' : ''}`} aria-hidden>
      <path
        d="M12 2.5 a3.6 3.6 0 0 1 3.6 3.6 c0 1.3 -0.6 2.2 -1.2 2.8 L20 11 c1.2 0.5 1.4 2.2 0.2 2.8 L16 14.6 L18.5 20.5 c0.3 0.8 -0.2 1.5 -1 1.5 L14 22 L12 18 L10 22 L6.5 22 c-0.8 0 -1.3 -0.7 -1 -1.5 L8 14.6 L3.8 13.8 c-1.2 -0.6 -1 -2.3 0.2 -2.8 L9.6 8.9 C9 8.3 8.4 7.4 8.4 6.1 A3.6 3.6 0 0 1 12 2.5 Z"
        fill={ghost ? 'none' : color}
        stroke={ghost ? '#6d5a44' : '#2b2118'}
        strokeWidth={ghost ? 1 : 1.2}
        strokeDasharray={ghost ? '2 1.6' : undefined}
      />
      {!ghost && <path d="M9.5 6 q2.5 -2.4 5 0" stroke="#fff" strokeWidth={0.8} opacity={0.45} fill="none" />}
    </svg>
  );
}

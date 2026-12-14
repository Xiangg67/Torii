import type { ReactNode } from "react";
import type { ThemeId } from "./themes";

/**
 * Flat, poster-like placeholder scenes drawn in the Theme's accent, shown
 * until a real image fills the Theme's image slot. Decorative only.
 */
const A = "var(--accent)";
const INK = "var(--ink)";
const PAPER = "var(--paper-raised)";

function Torii({ x, y, w, opacity = 1 }: { x: number; y: number; w: number; opacity?: number }) {
  const h = w * 1.05;
  const p = w * 0.09; // pillar width
  return (
    <g fill={A} opacity={opacity}>
      <path d={`M${x - w * 0.62} ${y} Q${x} ${y + h * 0.06} ${x + w * 0.62} ${y} L${x + w * 0.58} ${y + h * 0.1} Q${x} ${y + h * 0.14} ${x - w * 0.58} ${y + h * 0.1} Z`} />
      <rect x={x - w * 0.5} y={y + h * 0.22} width={w} height={h * 0.06} />
      <rect x={x - w * 0.36 - p / 2} y={y + h * 0.1} width={p} height={h * 0.9} />
      <rect x={x + w * 0.36 - p / 2} y={y + h * 0.1} width={p} height={h * 0.9} />
      <rect x={x - p * 0.3} y={y + h * 0.1} width={p * 0.6} height={h * 0.12} />
    </g>
  );
}

function Water({ from, rows = 6 }: { from: number; rows?: number }) {
  return (
    <g stroke={INK} strokeOpacity={0.18} strokeWidth={2} strokeLinecap="round">
      {Array.from({ length: rows }, (_, i) => (
        <line key={i} x1={40 + (i % 2) * 30} x2={360 - (i % 3) * 25} y1={from + i * 14} y2={from + i * 14} />
      ))}
    </g>
  );
}

const scenes: Record<ThemeId, ReactNode> = {
  home: (
    <>
      <circle cx={290} cy={130} r={62} fill={A} opacity={0.22} />
      <path d="M0 330 Q90 250 170 300 T400 290 V360 H0 Z" fill={INK} opacity={0.12} />
      <Torii x={200} y={190} w={170} />
      <rect y={370} width={400} height={130} fill={A} opacity={0.06} />
      <Water from={392} rows={7} />
    </>
  ),
  kana: (
    <>
      <path d="M170 500 L190 250 H210 L230 500 Z" fill={INK} opacity={0.1} />
      {Array.from({ length: 7 }, (_, i) => {
        const s = 1 - i * 0.13;
        return <Torii key={i} x={200} y={250 - 210 * s} w={300 * s} opacity={0.35 + 0.65 * s} />;
      }).reverse()}
    </>
  ),
  vocab: (
    <>
      <rect width={400} height={500} fill={A} opacity={0.1} />
      <circle cx={110} cy={110} r={34} fill={A} opacity={0.35} />
      {/* pagoda */}
      <g fill={INK} opacity={0.82}>
        <rect x={198} y={40} width={4} height={60} />
        {[0, 1, 2, 3, 4].map((i) => {
          const w = 70 + i * 16;
          const y = 95 + i * 42;
          return (
            <g key={i}>
              <path d={`M${200 - w} ${y + 18} Q200 ${y - 6} ${200 + w} ${y + 18} L${200 + w - 12} ${y + 22} H${200 - w + 12} Z`} />
              <rect x={200 - w * 0.42} y={y + 20} width={w * 0.84} height={22} />
            </g>
          );
        })}
      </g>
      {/* street houses */}
      <path d="M0 300 L120 330 V500 H0 Z" fill={INK} opacity={0.9} />
      <path d="M400 290 L280 330 V500 H400 Z" fill={INK} opacity={0.9} />
      {[360, 395, 430].map((y, i) => (
        <g key={y} fill={A}>
          <ellipse cx={104 - i * 14} cy={y} rx={9} ry={12} />
          <ellipse cx={296 + i * 14} cy={y - 6} rx={9} ry={12} />
        </g>
      ))}
      <path d="M120 500 L180 330 H220 L280 500 Z" fill={INK} opacity={0.08} />
    </>
  ),
  kanji: (
    <>
      <circle cx={200} cy={150} r={70} fill={A} />
      <path d="M0 370 L160 190 Q200 170 240 190 L400 370 Z" fill={INK} opacity={0.8} />
      <path d="M160 190 Q200 170 240 190 L272 226 L250 218 L232 236 L212 220 L192 240 L172 220 L150 232 L128 226 Z" fill={PAPER} />
      <rect y={370} width={400} height={130} fill={A} opacity={0.08} />
      <Water from={392} rows={7} />
    </>
  ),
  grammar: (
    <>
      <circle cx={300} cy={110} r={40} fill={A} opacity={0.25} />
      <g fill={INK} opacity={0.85}>
        <path d="M40 210 Q200 150 360 210 L340 222 H60 Z" />
        <rect x={190} y={168} width={20} height={14} />
        <rect x={90} y={222} width={220} height={40} opacity={0.75} />
        <path d="M20 280 Q200 236 380 280 L360 292 H40 Z" />
        <rect x={60} y={292} width={280} height={88} opacity={0.75} />
      </g>
      <g fill={PAPER} opacity={0.5}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={78 + i * 38} y={300} width={6} height={80} />
        ))}
      </g>
      <rect x={170} y={330} width={60} height={50} fill={A} />
      <rect y={380} width={400} height={120} fill={A} opacity={0.18} />
    </>
  ),
};

export function ThemePlaceholder({ theme }: { theme: ThemeId }) {
  return (
    <svg viewBox="0 0 400 500" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden focusable="false">
      <rect width={400} height={500} fill={PAPER} />
      {scenes[theme]}
    </svg>
  );
}

/**
 * The ink kit: colours, screentones and brush filters shared by every
 * illustration and by the inked puzzle reveal. Using these keeps all art in
 * the same manga ink style.
 *
 *   const id = useId(); const u = (n: string) => `${id}-${n}`;
 *   <defs><InkDefs u={u} /></defs>
 *   <path fill={tone(u)} … />   <g filter={rough(u)}>…</g>
 */

import { seeded } from "@/lib/format";

// CSS variables (with the classic values as fallback), so the Studio's
// paper themes and accent inks recolour the art too. The fallback keeps
// static renders (level previews, postcards) correct.
export const INK = "var(--color-ink, #161412)";
export const PAPER = "var(--color-paper, #f7f3ea)";
export const RED = "var(--color-red, #d23a2f)";
export const GRAPHITE = "var(--color-graphite, #8b857a)";

type U = (name: string) => string;

/** Screentone / hatching patterns + hand-drawn wobble filter (illustration scale: 400×400). */
export function InkDefs({ u, scale = 1 }: { u: U; scale?: number }) {
  const s = scale;
  return (
    <>
      <pattern id={u("tone")} width={8 * s} height={8 * s} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={8 * s} height={8 * s} fill={PAPER} />
        <circle cx={4 * s} cy={4 * s} r={1.85 * s} fill={INK} />
      </pattern>
      <pattern id={u("tone-light")} width={8 * s} height={8 * s} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={8 * s} height={8 * s} fill={PAPER} />
        <circle cx={4 * s} cy={4 * s} r={1.15 * s} fill={INK} />
      </pattern>
      <pattern id={u("tone-dense")} width={7 * s} height={7 * s} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={7 * s} height={7 * s} fill={PAPER} />
        <circle cx={3.5 * s} cy={3.5 * s} r={2.6 * s} fill={INK} />
      </pattern>
      <pattern id={u("hatch")} width={6 * s} height={6 * s} patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
        <rect width={6 * s} height={6 * s} fill={PAPER} />
        <rect width={6 * s} height={1.3 * s} fill={INK} />
      </pattern>
      <pattern id={u("tone-red")} width={7 * s} height={7 * s} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width={7 * s} height={7 * s} fill={PAPER} />
        <circle cx={3.5 * s} cy={3.5 * s} r={1.8 * s} fill={RED} />
      </pattern>
      {/* Wobbly, slightly ragged edges like a dip pen on rough paper */}
      <filter id={u("rough")} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency={0.035 / s} numOctaves={2} seed={7} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={2.6 * s} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      {/* Dry-brush texture for big solid blacks */}
      <filter id={u("brush")} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency={`${0.06 / s} ${0.6 / s}`} numOctaves={2} seed={3} result="grain" />
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3 0 0 0 2.75" result="mask" />
        <feComposite in="SourceGraphic" in2="mask" operator="in" result="textured" />
        <feTurbulence type="fractalNoise" baseFrequency={0.05 / s} numOctaves={2} seed={11} result="w" />
        <feDisplacementMap in="textured" in2="w" scale={2.2 * s} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </>
  );
}

export const tone = (u: U) => `url(#${u("tone")})`;
export const toneLight = (u: U) => `url(#${u("tone-light")})`;
export const toneDense = (u: U) => `url(#${u("tone-dense")})`;
export const hatch = (u: U) => `url(#${u("hatch")})`;
export const toneRed = (u: U) => `url(#${u("tone-red")})`;
export const rough = (u: U) => `url(#${u("rough")})`;
export const brush = (u: U) => `url(#${u("brush")})`;

/** Resolves a level palette value to an SVG fill. */
export function paletteFill(value: string | undefined, u: U): string {
  switch (value) {
    case undefined:
    case "paper":
      return PAPER;
    case "ink":
      return INK;
    case "red":
      return RED;
    case "tone":
      return tone(u);
    case "tone-light":
      return toneLight(u);
    case "tone-dense":
      return toneDense(u);
    case "hatch":
      return hatch(u);
    default:
      return value;
  }
}

/** Draw order for the inked reveal: light areas first, solid ink last. */
export function paletteLayer(value: string | undefined): number {
  switch (value) {
    case "paper":
      return 0;
    case "tone-light":
      return 1;
    case "tone":
    case "hatch":
      return 2;
    case "tone-dense":
      return 3;
    case "red":
      return 4;
    case "ink":
      return 6;
    default:
      return 5;
  }
}

/** A four-point sparkle centred on (x, y). */
export function Sparkle({ x, y, r = 10, className = "a-twinkle", fill = INK }: { x: number; y: number; r?: number; className?: string; fill?: string }) {
  const k = r * 0.22;
  return (
    <path
      className={className}
      d={`M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`}
      fill={fill}
    />
  );
}

/** Manga "focus lines" radiating from a centre — use behind a character. */
export function FocusLines({ cx = 200, cy = 200, r1 = 150, r2 = 260, count = 48, seed = 1, opacity = 0.18 }: { cx?: number; cy?: number; r1?: number; r2?: number; count?: number; seed?: number; opacity?: number }) {
  const rand = seeded(seed);
  const lines = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + rand() * 0.05;
    const inner = r1 + rand() * 40;
    const w = 1.5 + rand() * 3.5;
    const x1 = cx + Math.cos(a) * inner;
    const y1 = cy + Math.sin(a) * inner;
    const x2 = cx + Math.cos(a - w / r2) * r2;
    const y2 = cy + Math.sin(a - w / r2) * r2;
    const x3 = cx + Math.cos(a + w / r2) * r2;
    const y3 = cy + Math.sin(a + w / r2) * r2;
    return `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${x3.toFixed(1)} ${y3.toFixed(1)}Z`;
  });
  return <path d={lines.join("")} fill={INK} opacity={opacity} />;
}

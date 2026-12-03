"use client";

import { useId, type CSSProperties, type ReactNode } from "react";

import { ELEMENTS } from "@/content/elements";
import { INK, InkDefs, PAPER, RED, Sparkle } from "@/content/ink";
import type { ElementId, Scenery } from "@/content/types";
import { seeded } from "@/lib/format";

import { MapProp, type PropKind } from "../map/props";

/**
 * Where a board sits on the artboard. Every puzzle gets its chapter's
 * scenery; a charm brings its own element's world along instead (embers for
 * ember, snow for frost, tide pools for pearl…). The daily is an ink-splashed
 * sheet. Two layers: a screen-space ambience (a faint wash of the colour and
 * drifting particles) and world-space scenery drawn around the board, which
 * pans and zooms with it.
 */
export type EnvId = Scenery | ElementId | "inkblot";

type Particle = "leaf" | "petal" | "ember" | "snow" | "bubble" | "star" | "rain" | "mote" | "drop" | "mist";
type Motion = "fall" | "rise" | "drift" | "twinkle" | "rain";

export interface Environment {
  /** Ink colour the paper is washed with (a few percent). */
  tint: string;
  wash: number;
  particle: Particle;
  motion: Motion;
  count: number;
}

const el = (id: ElementId, particle: Particle, motion: Motion, count: number, wash = 9): Environment => ({
  tint: ELEMENTS[id].accent,
  wash,
  particle,
  motion,
  count,
});

export const ENVIRONMENTS: Record<EnvId, Environment> = {
  forest: { tint: "#3d7a4f", wash: 7, particle: "leaf", motion: "fall", count: 12 },
  mountain: { tint: "#4f86a3", wash: 8, particle: "mist", motion: "drift", count: 6 },
  shrine: { tint: "#c03a5a", wash: 6, particle: "petal", motion: "fall", count: 14 },
  abyss: { tint: "#1f3a4a", wash: 15, particle: "bubble", motion: "rise", count: 14 },
  harbor: { tint: "#1f6a86", wash: 8, particle: "mote", motion: "drift", count: 14 },
  verdant: el("verdant", "leaf", "fall", 16, 10),
  bloom: el("bloom", "petal", "fall", 20),
  ember: el("ember", "ember", "rise", 24, 10),
  lunar: el("lunar", "star", "twinkle", 28, 11),
  astral: el("astral", "star", "twinkle", 36, 11),
  tide: el("tide", "bubble", "rise", 18, 10),
  frost: el("frost", "snow", "fall", 28, 9),
  shadow: el("shadow", "drop", "fall", 12, 8),
  storm: el("storm", "rain", "rain", 42, 12),
  earth: el("earth", "mote", "drift", 18, 10),
  pearl: el("pearl", "bubble", "rise", 18, 10),
  inkblot: { tint: "#161412", wash: 3, particle: "drop", motion: "fall", count: 10 },
};

/* ── particles (screen space) ──────────────────────────────────────── */

function Glyph({ kind }: { kind: Particle }) {
  const p = { viewBox: "0 0 24 24", className: "block size-full", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  switch (kind) {
    case "leaf":
      return (
        <svg {...p}>
          <path d="M3 21C3 11 10 4 21 3C20 14 13 21 3 21Z" fill={PAPER} />
          <path d="M3 21C8 15 12 11 17 7" />
        </svg>
      );
    case "petal":
      return (
        <svg {...p}>
          <path d="M12 21C5 15 5 7 9 3L12 6L15 3C19 7 19 15 12 21Z" fill={RED} fillOpacity="0.55" />
        </svg>
      );
    case "ember":
      return (
        <svg {...p} stroke="none">
          <circle cx="12" cy="12" r="5" fill={RED} />
          <circle cx="12" cy="12" r="2" fill={PAPER} />
        </svg>
      );
    case "snow":
      return (
        <svg {...p} strokeWidth="1.6">
          <path d="M12 2V22M3.3 7L20.7 17M3.3 17L20.7 7M12 2L9.5 4.5M12 2L14.5 4.5M12 22L9.5 19.5M12 22L14.5 19.5" />
        </svg>
      );
    case "bubble":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="8.5" fill={PAPER} fillOpacity="0.6" />
          <path d="M8 9C8.6 7.6 9.8 6.7 11 6.4" />
        </svg>
      );
    case "star":
      return (
        <svg {...p} stroke="none">
          <path d="M12 1Q13.6 10.4 23 12Q13.6 13.6 12 23Q10.4 13.6 1 12Q10.4 10.4 12 1Z" fill="currentColor" />
        </svg>
      );
    case "rain":
      return (
        <svg {...p} strokeWidth="1.5">
          <path d="M16 1L8 23" />
        </svg>
      );
    case "mote":
      return (
        <svg {...p} stroke="none">
          <circle cx="12" cy="12" r="3.2" fill="currentColor" />
        </svg>
      );
    case "drop":
      return (
        <svg {...p} stroke="none">
          <path d="M12 2C15 8 18 11 18 15A6 6 0 0 1 6 15C6 11 9 8 12 2Z" fill="currentColor" />
        </svg>
      );
    case "mist":
      return (
        <svg viewBox="0 0 60 24" className="block size-full" fill={PAPER} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M6 20C1 20 1 12 8 12C9 5 20 3 24 9C28 2 42 3 42 11C50 9 57 14 53 20Z" />
        </svg>
      );
  }
}

const MOTION_SPEED: Record<Motion, [number, number]> = {
  fall: [14, 26],
  rise: [10, 20],
  drift: [28, 50],
  twinkle: [2.4, 5],
  rain: [0.9, 1.5],
};

const PARTICLE_SIZE: Record<Particle, [number, number]> = {
  leaf: [12, 20],
  petal: [10, 16],
  ember: [5, 10],
  snow: [9, 16],
  bubble: [8, 18],
  star: [6, 15],
  rain: [12, 22],
  mote: [4, 7],
  drop: [7, 12],
  mist: [60, 110],
};

/** The screen-space layer: a faint wash of the environment's colour and its drifting particles. */
export function Ambience({ env, seed }: { env: EnvId; seed: number }) {
  const e = ENVIRONMENTS[env];
  const rand = seeded(seed * 9301 + 49297);
  const [d0, d1] = MOTION_SPEED[e.motion];
  const [s0, s1] = PARTICLE_SIZE[e.particle];
  const round = (n: number) => Math.round(n * 100) / 100;
  const items = Array.from({ length: e.count }, () => {
    const d = d0 + rand() * (d1 - d0);
    return {
      x: round(rand() * 104 - 2),
      y: round(rand() * 100),
      d: round(d),
      delay: round(-rand() * d),
      size: round(s0 + rand() * (s1 - s0)),
      rot: Math.round(rand() * 360),
      sway: Math.round((rand() - 0.5) * 120),
    };
  });
  return (
    <div
      aria-hidden
      className="ambience pointer-events-none absolute inset-0 overflow-hidden"
      data-env={env}
      style={{ backgroundColor: `color-mix(in oklab, ${e.tint} ${e.wash}%, var(--color-paper))`, color: e.particle === "star" || e.particle === "mote" ? e.tint : undefined }}
    >
      {items.map((p, i) => (
        <span
          key={i}
          className={`ambience-p m-${e.motion}`}
          style={
            {
              "--x": `${p.x}%`,
              "--y": `${p.y}%`,
              "--d": `${p.d}s`,
              "--delay": `${p.delay}s`,
              "--sz": `${p.size}px`,
              "--rot": `${p.rot}deg`,
              "--sway": `${p.sway}px`,
            } as CSSProperties
          }
        >
          <Glyph kind={e.particle} />
        </span>
      ))}
    </div>
  );
}

/* ── scenery (world space, around the board) ────────────────────────── */

interface Ctx {
  bw: number;
  bh: number;
  /** One "map unit" at this board's size. */
  U: number;
  /** Ground line, just under the board. */
  G: number;
  rand: () => number;
  ink: { fg: string; bg: string; toneFill: string; red: string };
  tone: string;
  toneLight: string;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

function ground(c: Ctx, fill?: string) {
  const { bw, G, U } = c;
  const x0 = -0.62 * bw;
  const x1 = 1.62 * bw;
  return (
    <>
      {fill && <path d={`M${x0} ${G} L${x1} ${G} L${x1} ${G + 60 * U} L${x0} ${G + 60 * U} Z`} fill={fill} opacity="0.7" />}
      <path d={`M${x0} ${G + 2 * U} Q${r1(bw * 0.25)} ${r1(G - 5 * U)} ${r1(bw * 0.5)} ${G} T${x1} ${G + U}`} fill="none" stroke={INK} strokeWidth={3 * U} strokeLinecap="round" />
    </>
  );
}

/** Props scattered along the ground on both sides of the board (and a few small ones in front). */
function sides(c: Ctx, kinds: PropKind[], { n = 4, s = 2.6, small = [] as PropKind[], y = c.G } = {}) {
  const out: ReactNode[] = [];
  const { bw, U, rand, ink } = c;
  for (let i = 0; i < n; i++) {
    for (const side of [0, 1]) {
      const t = (i + 0.3 + rand() * 0.5) / n;
      const x = side === 0 ? -0.06 * bw - t * 0.5 * bw : 1.06 * bw + t * 0.5 * bw;
      const k = kinds[Math.floor(rand() * kinds.length)]!;
      out.push(<MapProp key={`${side}-${i}`} kind={k} x={x} y={y} s={(s + rand() * 0.9) * U} flip={rand() < 0.5} ink={ink} />);
    }
  }
  small.forEach((k, i) => {
    const x = (i + 0.5) * (bw / small.length) + (rand() - 0.5) * 30 * U;
    out.push(<MapProp key={`s-${i}`} kind={k} x={x} y={y} s={(1.3 + rand() * 0.5) * U} flip={rand() < 0.5} ink={ink} />);
  });
  return out;
}

function sparkles(c: Ctx, n: number, fill = INK) {
  const { bw, bh, U, rand } = c;
  return Array.from({ length: n }, (_, i) => {
    const side = i % 3;
    const x = side === 0 ? -0.05 * bw - rand() * 0.5 * bw : side === 1 ? 1.05 * bw + rand() * 0.5 * bw : rand() * bw;
    const y = side === 2 ? -0.08 * bh - rand() * 0.4 * bh : -0.3 * bh + rand() * 1.2 * bh;
    return <Sparkle key={i} x={r1(x)} y={r1(y)} r={r1((5 + rand() * 9) * U)} className={`a-twinkle d${(i % 5) + 1}`} fill={fill} />;
  });
}

const leafPath = (x: number, y: number, len: number, angle: number) => {
  const a = (angle * Math.PI) / 180;
  const tx = x + Math.cos(a) * len;
  const ty = y + Math.sin(a) * len;
  const nx = -Math.sin(a) * len * 0.32;
  const ny = Math.cos(a) * len * 0.32;
  const mx = (x + tx) / 2;
  const my = (y + ty) / 2;
  return `M${r1(x)} ${r1(y)}Q${r1(mx + nx)} ${r1(my + ny)} ${r1(tx)} ${r1(ty)}Q${r1(mx - nx)} ${r1(my - ny)} ${r1(x)} ${r1(y)}Z`;
};

function vine(c: Ctx, x: number, dir: 1 | -1) {
  const { bh, U, G, rand, tone } = c;
  const top = bh * 0.08;
  const pts: [number, number][] = [];
  for (let y = G; y > top; y -= 34 * U) pts.push([x + dir * Math.sin(y / (40 * U)) * 9 * U, y]);
  const d = pts.map(([px, py], i) => `${i ? "L" : "M"}${r1(px)} ${r1(py)}`).join("");
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={3 * U} strokeLinecap="round" strokeLinejoin="round" />
      {pts.slice(1).map(([px, py], i) => (
        <path key={i} d={leafPath(px, py, (16 + rand() * 9) * U, i % 2 ? -150 + dir * 20 : -30 + dir * 20)} fill={i % 3 === 0 ? tone : PAPER} stroke={INK} strokeWidth={2 * U} />
      ))}
      <circle cx={r1(pts[pts.length - 1]![0])} cy={r1(pts[pts.length - 1]![1])} r={3 * U} fill={INK} />
    </g>
  );
}

function flower(c: Ctx, x: number, y: number, size: number, key: string) {
  const { U } = c;
  const petals = Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    return <circle key={i} cx={r1(x + Math.cos(a) * size * 0.62)} cy={r1(y - size * 2 + Math.sin(a) * size * 0.62)} r={r1(size * 0.5)} fill={PAPER} stroke={INK} strokeWidth={1.8 * U} />;
  });
  return (
    <g key={key}>
      <path d={`M${r1(x)} ${r1(y)}Q${r1(x + size * 0.4)} ${r1(y - size)} ${r1(x)} ${r1(y - size * 2)}`} fill="none" stroke={INK} strokeWidth={2.2 * U} />
      <path d={leafPath(x, y - size * 0.7, size * 0.9, -20)} fill={c.tone} stroke={INK} strokeWidth={1.6 * U} />
      {petals}
      <circle cx={r1(x)} cy={r1(y - size * 2)} r={r1(size * 0.34)} fill={RED} stroke={INK} strokeWidth={1.6 * U} />
    </g>
  );
}

function flame(x: number, y: number, h: number, U: number, key: string) {
  const w = h * 0.42;
  return (
    <g key={key}>
      <path
        d={`M${r1(x)} ${r1(y - h)}C${r1(x + w * 0.4)} ${r1(y - h * 0.62)} ${r1(x + w)} ${r1(y - h * 0.5)} ${r1(x + w * 0.8)} ${r1(y - h * 0.18)}C${r1(x + w * 0.66)} ${r1(y + h * 0.02)} ${r1(x - w * 0.66)} ${r1(y + h * 0.02)} ${r1(x - w * 0.8)} ${r1(y - h * 0.18)}C${r1(x - w)} ${r1(y - h * 0.48)} ${r1(x - w * 0.2)} ${r1(y - h * 0.6)} ${r1(x)} ${r1(y - h)}Z`}
        fill={RED}
        stroke={INK}
        strokeWidth={2.2 * U}
        strokeLinejoin="round"
      />
      <path
        d={`M${r1(x)} ${r1(y - h * 0.55)}C${r1(x + w * 0.35)} ${r1(y - h * 0.35)} ${r1(x + w * 0.4)} ${r1(y - h * 0.12)} ${r1(x)} ${r1(y - h * 0.06)}C${r1(x - w * 0.4)} ${r1(y - h * 0.12)} ${r1(x - w * 0.3)} ${r1(y - h * 0.35)} ${r1(x)} ${r1(y - h * 0.55)}Z`}
        fill={PAPER}
      />
    </g>
  );
}

function splat(x: number, y: number, r: number, rand: () => number, key: string) {
  const n = 9;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (0.7 + rand() * 0.5);
    return [x + Math.cos(a) * rr, y + Math.sin(a) * rr] as const;
  });
  const d = pts.map(([px, py], i) => {
    const [nx, ny] = pts[(i + 1) % n]!;
    return `${i ? "" : `M${r1(px)} ${r1(py)}`}Q${r1(px + (nx - x) * 0.25)} ${r1(py + (ny - y) * 0.25)} ${r1((px + nx) / 2)} ${r1((py + ny) / 2)}`;
  });
  return (
    <g key={key} fill={INK}>
      <path d={`${d.join("")}Z`} />
      {Array.from({ length: 5 }, (_, i) => {
        const a = rand() * Math.PI * 2;
        const dist = r * (1.3 + rand() * 0.9);
        return <circle key={i} cx={r1(x + Math.cos(a) * dist)} cy={r1(y + Math.sin(a) * dist)} r={r1(r * (0.08 + rand() * 0.14))} />;
      })}
    </g>
  );
}

function waves(c: Ctx, y: number, rows = 2) {
  const { bw, U, ink } = c;
  const out: ReactNode[] = [];
  for (let row = 0; row < rows; row++) {
    for (let x = -0.6 * bw + (row % 2) * 30 * U; x < 1.6 * bw; x += 62 * U) {
      out.push(<MapProp key={`${row}-${r1(x)}`} kind="wave" x={x} y={y + row * 26 * U} s={2.1 * U} flip={row % 2 === 1} ink={ink} />);
    }
  }
  return out;
}

function bubbles(c: Ctx, n: number) {
  const { bw, bh, U, rand } = c;
  return Array.from({ length: n }, (_, i) => {
    const x = i % 2 ? -0.08 * bw - rand() * 0.45 * bw : 1.08 * bw + rand() * 0.45 * bw;
    const y = -0.2 * bh + rand() * 1.2 * bh;
    const r = (4 + rand() * 9) * U;
    return (
      <g key={i} className={`a-drift d${(i % 5) + 1}`}>
        <circle cx={r1(x)} cy={r1(y)} r={r1(r)} fill={PAPER} stroke={INK} strokeWidth={1.8 * U} />
        <path d={`M${r1(x - r * 0.5)} ${r1(y - r * 0.1)}A${r1(r * 0.55)} ${r1(r * 0.55)} 0 0 1 ${r1(x - r * 0.05)} ${r1(y - r * 0.55)}`} fill="none" stroke={INK} strokeWidth={1.4 * U} />
      </g>
    );
  });
}

function drawScenery(env: EnvId, c: Ctx): ReactNode {
  const { bw, bh, U, G, rand, ink, tone, toneLight } = c;
  switch (env) {
    case "forest":
      return (
        <>
          {ground(c)}
          {sides(c, ["pine", "pine", "oak", "pine"], { n: 4, s: 2.8, small: ["grass", "mushroom", "bush", "grass", "mushroom"] })}
        </>
      );
    case "mountain":
      return (
        <>
          <MapProp kind="peak" x={-0.32 * bw} y={G} s={7 * U} ink={ink} />
          <MapProp kind="peak" x={1.3 * bw} y={G} s={6 * U} flip ink={ink} />
          <MapProp kind="cloud" x={-0.25 * bw} y={-0.05 * bh} s={3.4 * U} ink={ink} />
          <MapProp kind="cloud" x={1.25 * bw} y={0.15 * bh} s={2.8 * U} flip ink={ink} />
          {ground(c)}
          {sides(c, ["pine", "rock", "pine"], { n: 3, s: 2.2, small: ["rock", "grass", "rock"] })}
        </>
      );
    case "shrine":
      return (
        <>
          <circle cx={1.02 * bw} cy={-0.04 * bh} r={0.26 * Math.max(bw, bh)} fill={RED} />
          {ground(c)}
          <MapProp kind="torii" x={-0.3 * bw} y={G} s={4.4 * U} ink={ink} />
          <MapProp kind="sakura" x={-0.5 * bw} y={G} s={3.4 * U} ink={ink} />
          <MapProp kind="bamboo" x={1.22 * bw} y={G} s={4 * U} ink={ink} />
          <MapProp kind="bamboo" x={1.42 * bw} y={G} s={3.2 * U} flip ink={ink} />
          <MapProp kind="lantern" x={-0.08 * bw} y={G} s={2.4 * U} ink={ink} />
          <MapProp kind="lantern" x={1.08 * bw} y={G} s={2.4 * U} ink={ink} />
        </>
      );
    case "abyss":
      return (
        <>
          {ground(c, tone)}
          {Array.from({ length: 9 }, (_, i) => {
            const x = i < 5 ? -0.08 * bw - i * 0.11 * bw : 1.08 * bw + (i - 5) * 0.12 * bw;
            return <MapProp key={i} kind="kelp" x={x} y={G} s={(3.4 + rand() * 1.6) * U} flip={i % 2 === 0} ink={ink} />;
          })}
          <MapProp kind="swirl" x={-0.3 * bw} y={0.2 * bh} s={3 * U} ink={ink} />
          <MapProp kind="swirl" x={1.3 * bw} y={0.45 * bh} s={2.6 * U} ink={ink} />
          {sides(c, ["rock"], { n: 2, s: 2.2 })}
          {bubbles(c, 6)}
        </>
      );
    case "harbor":
      return (
        <>
          <MapProp kind="lighthouse" x={-0.3 * bw} y={G} s={4 * U} ink={ink} />
          <MapProp kind="boat" x={1.3 * bw} y={G - 2 * U} s={3 * U} flip ink={ink} />
          <MapProp kind="buoy" x={1.08 * bw} y={G} s={2 * U} ink={ink} />
          <MapProp kind="gull" x={-0.18 * bw} y={-0.12 * bh} s={2.4 * U} ink={ink} />
          <MapProp kind="gull" x={1.2 * bw} y={-0.02 * bh} s={2 * U} flip ink={ink} />
          {waves(c, G + 8 * U, 3)}
        </>
      );
    case "verdant":
      return (
        <>
          {ground(c)}
          {vine(c, -14 * U, -1)}
          {vine(c, bw + 14 * U, 1)}
          {Array.from({ length: 8 }, (_, i) => {
            const x = i < 4 ? -0.12 * bw - i * 0.12 * bw : 1.12 * bw + (i - 4) * 0.12 * bw;
            const h = (14 + rand() * 12) * U;
            return (
              <g key={i}>
                <path d={`M${r1(x)} ${r1(G)}L${r1(x)} ${r1(G - h)}`} stroke={INK} strokeWidth={2.4 * U} />
                <path d={leafPath(x, G - h, h * 0.8, -150)} fill={PAPER} stroke={INK} strokeWidth={1.8 * U} />
                <path d={leafPath(x, G - h, h * 0.8, -30)} fill={tone} stroke={INK} strokeWidth={1.8 * U} />
              </g>
            );
          })}
        </>
      );
    case "bloom":
      return (
        <>
          {ground(c)}
          {Array.from({ length: 10 }, (_, i) => {
            const x = i < 5 ? -0.06 * bw - i * 0.1 * bw : 1.06 * bw + (i - 5) * 0.1 * bw;
            return flower(c, x, G, (9 + rand() * 8) * U, `f${i}`);
          })}
          {Array.from({ length: 4 }, (_, i) => flower(c, (0.15 + i * 0.23) * bw, G, (6 + rand() * 3) * U, `s${i}`))}
        </>
      );
    case "ember":
      return (
        <>
          {ground(c, tone)}
          {Array.from({ length: 16 }, (_, i) => {
            const x = -0.55 * bw + (i / 15) * 2.1 * bw + (rand() - 0.5) * 20 * U;
            const h = (x > -10 * U && x < bw + 10 * U ? 22 : 34 + rand() * 34) * U;
            return flame(x, G, h, U, `fl${i}`);
          })}
        </>
      );
    case "lunar": {
      const R = 0.24 * Math.max(bw, bh);
      const cx = 1.12 * bw;
      const cy = -0.1 * bh;
      return (
        <>
          <circle cx={cx} cy={cy} r={R} fill={PAPER} stroke={INK} strokeWidth={3 * U} />
          <path d={`M${r1(cx - R * 0.2)} ${r1(cy - R * 0.98)}A${R} ${R} 0 0 1 ${r1(cx - R * 0.2)} ${r1(cy + R * 0.98)}A${r1(R * 0.82)} ${r1(R * 0.82)} 0 0 0 ${r1(cx - R * 0.2)} ${r1(cy - R * 0.98)}Z`} fill={toneLight} />
          <circle cx={r1(cx + R * 0.35)} cy={r1(cy - R * 0.25)} r={r1(R * 0.1)} fill="none" stroke={INK} strokeWidth={1.8 * U} />
          <circle cx={r1(cx + R * 0.5)} cy={r1(cy + R * 0.3)} r={r1(R * 0.07)} fill="none" stroke={INK} strokeWidth={1.8 * U} />
          {sparkles(c, 12)}
          <MapProp kind="cloud" x={-0.3 * bw} y={0.9 * bh} s={3.4 * U} ink={ink} />
          <MapProp kind="cloud" x={1.25 * bw} y={1.02 * bh} s={2.8 * U} flip ink={ink} />
        </>
      );
    }
    case "astral": {
      const constellation = (ox: number, oy: number, key: string) => {
        const pts = Array.from({ length: 5 }, () => [ox + (rand() - 0.5) * 0.4 * bw, oy + (rand() - 0.5) * 0.5 * bh] as const);
        return (
          <g key={key}>
            <path d={pts.map(([x, y], i) => `${i ? "L" : "M"}${r1(x)} ${r1(y)}`).join("")} fill="none" stroke={INK} strokeWidth={1.4 * U} strokeDasharray={`${4 * U} ${4 * U}`} />
            {pts.map(([x, y], i) => (
              <Sparkle key={i} x={r1(x)} y={r1(y)} r={r1((5 + rand() * 6) * U)} className={`a-twinkle d${(i % 5) + 1}`} />
            ))}
          </g>
        );
      };
      return (
        <>
          {constellation(-0.3 * bw, 0.2 * bh, "a")}
          {constellation(1.3 * bw, 0.55 * bh, "b")}
          {constellation(0.5 * bw, -0.3 * bh, "c")}
          <path d={`M${r1(1.45 * bw)} ${r1(-0.32 * bh)}L${r1(1.05 * bw)} ${r1(-0.08 * bh)}`} stroke={INK} strokeWidth={2.4 * U} strokeLinecap="round" />
          <Sparkle x={r1(1.05 * bw)} y={r1(-0.08 * bh)} r={9 * U} fill={RED} className="a-twinkle d2" />
          {sparkles(c, 10)}
        </>
      );
    }
    case "tide":
      return (
        <>
          {waves(c, G + 6 * U, 3)}
          {bubbles(c, 12)}
        </>
      );
    case "frost":
      return (
        <>
          {/* icicles hanging from the board's bottom edge */}
          {Array.from({ length: Math.max(6, Math.round(bw / (24 * U))) }, (_, i) => {
            const x = ((i + 0.5) / Math.max(6, Math.round(bw / (24 * U)))) * bw;
            const h = (12 + rand() * 30) * U;
            const w = (6 + rand() * 4) * U;
            return <path key={i} d={`M${r1(x - w)} ${bh}L${r1(x + w)} ${bh}L${r1(x + rand() * 3 * U)} ${r1(bh + h)}Z`} fill={PAPER} stroke={INK} strokeWidth={1.8 * U} strokeLinejoin="round" />;
          })}
          {Array.from({ length: 7 }, (_, i) => {
            const x = -0.6 * bw + (i / 6) * 2.2 * bw;
            const w = (60 + rand() * 50) * U;
            return <path key={`d${i}`} d={`M${r1(x - w)} ${r1(G + 20 * U)}Q${r1(x)} ${r1(G - (24 + rand() * 18) * U)} ${r1(x + w)} ${r1(G + 20 * U)}Z`} fill={PAPER} stroke={INK} strokeWidth={2.4 * U} />;
          })}
          {sparkles(c, 8)}
        </>
      );
    case "shadow":
    case "inkblot":
      return (
        <>
          {splat(-0.22 * bw, 0.05 * bh, 34 * U, rand, "a")}
          {splat(1.2 * bw, 0.72 * bh, 44 * U, rand, "b")}
          {splat(-0.34 * bw, 0.95 * bh, 22 * U, rand, "c")}
          {splat(1.32 * bw, -0.1 * bh, 18 * U, rand, "d")}
          {env === "shadow" && <MapProp kind="swirl" x={-0.28 * bw} y={0.6 * bh} s={3.2 * U} ink={ink} />}
          {env === "shadow" && <MapProp kind="swirl" x={1.26 * bw} y={0.25 * bh} s={2.6 * U} flip ink={ink} />}
        </>
      );
    case "storm":
      return (
        <>
          {Array.from({ length: 6 }, (_, i) => (
            <MapProp key={i} kind="cloud" x={-0.4 * bw + i * 0.36 * bw} y={-0.02 * bh + (i % 2) * 18 * U} s={(4.2 + rand()) * U} flip={i % 2 === 1} ink={{ ...ink, bg: tone }} />
          ))}
          <path
            d={`M${r1(-0.2 * bw)} ${r1(0.06 * bh)}L${r1(-0.28 * bw)} ${r1(0.3 * bh)}L${r1(-0.2 * bw)} ${r1(0.3 * bh)}L${r1(-0.3 * bw)} ${r1(0.58 * bh)}L${r1(-0.12 * bw)} ${r1(0.24 * bh)}L${r1(-0.2 * bw)} ${r1(0.24 * bh)}L${r1(-0.12 * bw)} ${r1(0.06 * bh)}Z`}
            fill={RED}
            stroke={INK}
            strokeWidth={2.4 * U}
            strokeLinejoin="round"
          />
          {ground(c)}
          {sides(c, ["grass", "rock"], { n: 2, s: 1.8 })}
        </>
      );
    case "earth":
      return (
        <>
          <MapProp kind="peak" x={-0.36 * bw} y={G} s={5.4 * U} ink={ink} />
          <MapProp kind="peak" x={1.36 * bw} y={G} s={6.2 * U} flip ink={ink} />
          {ground(c, toneLight)}
          {sides(c, ["rock", "rock", "bush"], { n: 4, s: 2.4, small: ["rock", "grass", "rock", "rock"] })}
        </>
      );
    case "pearl": {
      const shell = (x: number, s: number, key: string, open = false) => (
        <g key={key}>
          <path d={`M${r1(x - s)} ${r1(G)}Q${r1(x - s)} ${r1(G - s * 1.3)} ${r1(x)} ${r1(G - s * 1.35)}Q${r1(x + s)} ${r1(G - s * 1.3)} ${r1(x + s)} ${r1(G)}Z`} fill={PAPER} stroke={INK} strokeWidth={2 * U} />
          {[-0.6, -0.2, 0.2, 0.6].map((k) => (
            <path key={k} d={`M${r1(x)} ${r1(G)}L${r1(x + k * s)} ${r1(G - s * 1.2)}`} stroke={INK} strokeWidth={1.4 * U} />
          ))}
          {open && <circle cx={r1(x + s * 1.35)} cy={r1(G - s * 0.45)} r={r1(s * 0.42)} fill={PAPER} stroke={INK} strokeWidth={2 * U} />}
        </g>
      );
      return (
        <>
          {ground(c, toneLight)}
          {Array.from({ length: 8 }, (_, i) => shell(i < 4 ? -0.1 * bw - i * 0.13 * bw : 1.1 * bw + (i - 4) * 0.13 * bw, (10 + rand() * 9) * U, `sh${i}`, i === 1 || i === 6))}
          {bubbles(c, 10)}
        </>
      );
    }
  }
}

/** World-space scenery around the board: it pans and zooms with it, and sits behind it. */
export function SceneryLayer({ env, bw, bh, seed }: { env: EnvId; bw: number; bh: number; seed: number }) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  // Props are drawn in map units; this keeps them a frame around the board, never bigger than it.
  const U = Math.max(bw, bh) / 620;
  const padX = bw * 0.7;
  const padY = bh * 0.7;
  const c: Ctx = {
    bw,
    bh,
    U,
    G: bh + 22 * U,
    rand: seeded(seed * 31 + 7),
    ink: { fg: INK, bg: PAPER, toneFill: `url(#${u("tone")})`, red: RED },
    tone: `url(#${u("tone")})`,
    toneLight: `url(#${u("tone-light")})`,
  };
  return (
    <svg
      aria-hidden
      className="art scenery pointer-events-none absolute"
      style={{ left: -padX, top: -padY, width: bw + 2 * padX, height: bh + 2 * padY }}
      viewBox={`${r1(-padX)} ${r1(-padY)} ${r1(bw + 2 * padX)} ${r1(bh + 2 * padY)}`}
    >
      <defs>
        <InkDefs u={u} scale={U} />
      </defs>
      {drawScenery(env, c)}
    </svg>
  );
}

/** A small still of an environment (charm cards): its wash and a few of its particles. */
export function EnvSwatch({ env, seed = 1, className = "" }: { env: EnvId; seed?: number; className?: string }) {
  const e = ENVIRONMENTS[env];
  const rand = seeded(seed * 131 + env.length * 17);
  const [s0, s1] = PARTICLE_SIZE[e.particle];
  const scale = e.particle === "mist" ? 0.35 : 0.75;
  return (
    <span
      aria-hidden
      className={`art pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{ backgroundColor: `color-mix(in oklab, ${e.tint} ${Math.round(e.wash * 2.2)}%, var(--color-paper))`, color: e.particle === "star" || e.particle === "mote" ? e.tint : "var(--color-ink)" }}
    >
      {Array.from({ length: 6 }, (_, i) => {
        const size = Math.round((s0 + rand() * (s1 - s0)) * scale);
        return (
          <span
            key={i}
            className={`absolute opacity-55 ${e.motion === "twinkle" ? `a-twinkle d${(i % 5) + 1}` : ""}`}
            style={{ left: `${Math.round(rand() * 86)}%`, top: `${Math.round(rand() * 80)}%`, width: size, height: size, rotate: `${Math.round(rand() * 360)}deg` }}
          >
            <Glyph kind={e.particle} />
          </span>
        );
      })}
    </span>
  );
}

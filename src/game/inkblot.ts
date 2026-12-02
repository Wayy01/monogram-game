import { BLANK } from "./art";
import { uniquify } from "./uniquify";

/**
 * Procedural "inkblot" pictures for the daily puzzle: a mirror-symmetric
 * blot (like a Rorschach card), smoothed into soft shapes, then nudged by
 * `uniquify` until it has exactly one solution reachable by line logic.
 *
 * Everything is driven by a seed, so every player gets the same picture.
 */

/** Characters used in generated art (see `INKBLOT_PALETTE` in content). */
export const BLOT = { INK: "k", TONE: "t", RED: "r" } as const;

/** Small fast deterministic PRNG (mulberry32). */
export function prng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable 32-bit hash of a string (FNV-1a), used to turn a date into a seed. */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

type Mask = boolean[][];

function mirror(mask: Mask): Mask {
  const w = mask[0]!.length;
  return mask.map((row) => row.map((_, c) => row[Math.min(c, w - 1 - c)]!));
}

function smooth(mask: Mask): Mask {
  return mask.map((row, r) =>
    row.map((on, c) => {
      let n = 0;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (mask[r + dr]?.[c + dc]) n++;
      // Majority vote, but a filled cell needs real support to survive (removes lone specks inside the blot).
      return on ? n >= 4 : n >= 6;
    }),
  );
}

/**
 * A symmetric blot built from metaballs on the left half: one lobe on the
 * spine, a few spreading wings, a couple of holes, a dash of splatter.
 */
export function blotMask(rand: () => number, width: number, height: number): Mask {
  const half = width / 2;
  const size = Math.min(width, height);
  const between = (a: number, b: number) => a + rand() * (b - a);
  type Ball = { r: number; c: number; rad: number; sy: number };
  const balls: Ball[] = [{ r: between(0.3, 0.6) * height, c: half - 0.5, rad: between(0.16, 0.24) * size, sy: between(1.2, 1.9) }];
  const wings = 2 + Math.floor(rand() * 3);
  for (let i = 0; i < wings; i++) {
    balls.push({ r: between(0.12, 0.88) * height, c: between(0.12, 0.85) * half, rad: between(0.09, 0.19) * size, sy: between(0.6, 1.5) });
  }
  const holes: Ball[] = Array.from({ length: Math.floor(rand() * 3) }, () => ({
    r: between(0.25, 0.75) * height,
    c: between(0.35, 0.85) * half,
    rad: between(0.05, 0.09) * size,
    sy: 1,
  }));
  const field = (r: number, c: number, set: Ball[]) =>
    set.reduce((sum, b) => sum + (b.rad * b.rad) / (((r - b.r) * (r - b.r)) / (b.sy * b.sy) + (c - b.c) * (c - b.c) + 0.01), 0);

  let mask: Mask = Array.from({ length: height }, (_, r) =>
    Array.from({ length: width }, (_, c) => {
      if (c >= Math.ceil(half)) return false;
      const v = field(r, c, balls) + (rand() - 0.5) * 0.35;
      return v > 1 && field(r, c, holes) < 0.9;
    }),
  );
  mask = mirror(smooth(mirror(mask)));
  // Splatter: a few drops flung off the edges of the blot.
  const drops = Math.floor(rand() * (size / 6));
  for (let i = 0; i < drops; i++) {
    const r = Math.floor(rand() * height);
    const c = Math.floor(rand() * Math.ceil(half));
    if (!mask[r]![c] && mask.some((row, rr) => Math.abs(rr - r) <= 2 && row.slice(Math.max(0, c - 2), c + 3).some(Boolean))) mask[r]![c] = true;
  }
  return mirror(mask);
}

function fillRatio(mask: Mask): number {
  const total = mask.length * mask[0]!.length;
  return mask.flat().filter(Boolean).length / total;
}

/** Turns a final mask into art: ink rims, screentone hearts, a red splash low down. */
function colorize(mask: Mask, rand: () => number): string[] {
  const h = mask.length;
  const w = mask[0]!.length;
  const at = (r: number, c: number) => mask[r]?.[c] ?? false;
  // A second small symmetric field picks where the red splash lands.
  let splash = mirror(Array.from({ length: h }, () => Array.from({ length: w }, () => rand() < 0.4)));
  splash = mirror(smooth(mirror(smooth(splash))));
  const redRow = Math.floor(h * (0.55 + rand() * 0.15));
  const art = mask.map((row, r) =>
    row.map((on, c) => {
      if (!on) return BLANK;
      let ring = true;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (!at(r + dr, c + dc)) ring = false;
      if (r >= redRow && splash[r]![c] && !ring) return BLOT.RED;
      return ring ? BLOT.TONE : BLOT.INK;
    }),
  );
  // Red is an accent: if the splash got greedy, ink it instead.
  const filled = art.flat().filter((ch) => ch !== BLANK).length;
  const red = art.flat().filter((ch) => ch === BLOT.RED).length;
  const out = red > filled * 0.12 ? art.map((row) => row.map((ch) => (ch === BLOT.RED ? BLOT.INK : ch))) : art;
  return out.map((row) => row.join(""));
}

/** Rows and columns the blot touches, as a share of the canvas. */
function span(mask: Mask): { rows: number; cols: number } {
  const rows = mask.filter((row) => row.some(Boolean)).length / mask.length;
  const w = mask[0]!.length;
  const cols = Array.from({ length: w }, (_, c) => mask.some((row) => row[c])).filter(Boolean).length / w;
  return { rows, cols };
}

export interface Inkblot {
  art: string[];
  /** How many candidate blots were tried before one had a single solution. */
  attempts: number;
}

/**
 * Generates a uniquely solvable inkblot. Deterministic for a given seed and size.
 * Falls back to the best effort after `maxAttempts` (never seen in tests).
 */
export function generateInkblot(seed: number, width: number, height = width, maxAttempts = 40): Inkblot {
  const rand = prng(seed);
  let last: string[] | null = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const mask = blotMask(rand, width, height);
    const ratio = fillRatio(mask);
    const { rows, cols } = span(mask);
    // Reject blots that are too faint, too solid, or huddled in one corner of the canvas.
    if (ratio < 0.3 || ratio > 0.62 || rows < 0.7 || cols < 0.6) continue;
    const plain = mask.map((row) => row.map((on) => (on ? "#" : BLANK)).join(""));
    const fixed = uniquify(plain, Math.ceil((width * height) / 18));
    last = fixed.art;
    if (!fixed.solved) continue;
    const finalMask = fixed.art.map((row) => [...row].map((ch) => ch !== BLANK));
    return { art: colorize(finalMask, rand), attempts: attempt };
  }
  const fallback = last ?? Array.from({ length: height }, () => "#".repeat(width));
  return { art: colorize(fallback.map((row) => [...row].map((ch) => ch !== BLANK)), rand), attempts: maxAttempts };
}

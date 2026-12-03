import type { PuzzleSpec } from "./engine";

/**
 * What a familiar charm does to a puzzle. Board effects wait until the player
 * drops the familiar onto the board (`castCharm` in the store); bonuses are
 * folded into the puzzle spec from the start.
 *
 *  - row / column / twin  ink the fullest row, column, or both
 *  - blanks               cross the blank cells of the emptiest row and column
 *  - edges                cross the blank cells around the border
 *  - patch                reveal a square at the centre
 *  - corners              reveal a small square in each corner
 *  - stars                ink a few scattered picture cells
 *  - heart / hint / boost +1 heart (Guided), +1 hint, or both
 */
export type CharmEffect = "row" | "column" | "twin" | "blanks" | "edges" | "patch" | "corners" | "stars" | "heart" | "hint" | "boost";

export const CHARM_EFFECTS: readonly CharmEffect[] = ["row", "column", "twin", "blanks", "edges", "patch", "corners", "stars", "heart", "hint", "boost"];

/** Effects that do nothing in classic mode (there are no hearts). */
export function isGuidedOnly(effect: CharmEffect): boolean {
  return effect === "heart";
}

export function charmBonus(effect: CharmEffect | null): { hearts: number; hints: number } {
  return {
    hearts: effect === "heart" || effect === "boost" ? 1 : 0,
    hints: effect === "hint" || effect === "boost" ? 1 : 0,
  };
}

const filledAt = (spec: PuzzleSpec, r: number, c: number) => spec.solution[r]?.[c] ?? false;

function lineCounts(spec: PuzzleSpec) {
  const rows = Array.from({ length: spec.height }, (_, r) => spec.solution[r]!.filter(Boolean).length);
  const cols = Array.from({ length: spec.width }, (_, c) => spec.solution.filter((row) => row[c]).length);
  return { rows, cols };
}

/** Index of the largest (or smallest non-zero) count; ties go to the first. */
function pick(counts: number[], want: "max" | "min"): number {
  let best = -1;
  counts.forEach((n, i) => {
    if (want === "min" && n === 0) return; // empty lines are crossed for free anyway
    if (best < 0 || (want === "max" ? n > counts[best]! : n < counts[best]!)) best = i;
  });
  return best;
}

/**
 * Cells a charm reveals at the start of a puzzle, as true facts
 * (1 = picture cell, 0 = blank). Deterministic for a given puzzle.
 */
export function charmReveal(spec: PuzzleSpec, effect: CharmEffect | null): { index: number; value: 0 | 1 }[] {
  if (!effect) return [];
  const { width: w, height: h } = spec;
  const out = new Map<number, 0 | 1>();
  const truth = (r: number, c: number) => out.set(r * w + c, filledAt(spec, r, c) ? 1 : 0);
  const blank = (r: number, c: number) => {
    if (!filledAt(spec, r, c)) out.set(r * w + c, 0);
  };
  const { rows, cols } = lineCounts(spec);

  switch (effect) {
    case "row":
    case "column":
    case "twin": {
      if (effect !== "column") {
        const r = pick(rows, "max");
        for (let c = 0; c < w; c++) truth(r, c);
      }
      if (effect !== "row") {
        const c = pick(cols, "max");
        for (let r = 0; r < h; r++) truth(r, c);
      }
      break;
    }
    case "blanks": {
      const r = pick(rows, "min");
      const c = pick(cols, "min");
      if (r >= 0) for (let x = 0; x < w; x++) blank(r, x);
      if (c >= 0) for (let y = 0; y < h; y++) blank(y, c);
      break;
    }
    case "edges": {
      for (let c = 0; c < w; c++) {
        blank(0, c);
        blank(h - 1, c);
      }
      for (let r = 0; r < h; r++) {
        blank(r, 0);
        blank(r, w - 1);
      }
      break;
    }
    case "patch": {
      const k = Math.max(3, Math.round(Math.min(w, h) / 4));
      const r0 = Math.floor((h - k) / 2);
      const c0 = Math.floor((w - k) / 2);
      for (let r = r0; r < r0 + k; r++) for (let c = c0; c < c0 + k; c++) truth(r, c);
      break;
    }
    case "corners": {
      const k = Math.max(2, Math.round(Math.min(w, h) / 8));
      for (const [r0, c0] of [[0, 0], [0, w - k], [h - k, 0], [h - k, w - k]] as const) {
        for (let r = r0; r < r0 + k; r++) for (let c = c0; c < c0 + k; c++) truth(r, c);
      }
      break;
    }
    case "stars": {
      const filled: number[] = [];
      for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) if (filledAt(spec, r, c)) filled.push(r * w + c);
      const n = Math.min(filled.length, Math.max(3, Math.round(filled.length * 0.06)));
      // Spread them out: walk the picture cells with a fixed golden-ratio stride.
      const step = filled.length * 0.618;
      for (let i = 0; out.size < n && i < filled.length * 2; i++) out.set(filled[Math.floor(i * step) % filled.length]!, 1);
      break;
    }
    case "heart":
    case "hint":
    case "boost":
      break;
  }
  return [...out].map(([index, value]) => ({ index, value }));
}

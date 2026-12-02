import { artToSolution, BLANK } from "./art";
import { computeClues } from "./clues";
import { solveByLines } from "./solver";

export interface Flip {
  row: number;
  col: number;
  from: string;
  to: string;
}

function unknownCount(art: readonly string[]): number {
  const res = solveByLines(computeClues(artToSolution(art)));
  if (res.contradiction) return Number.POSITIVE_INFINITY;
  return res.grid.reduce((n, row) => n + row.filter((v) => v === null).length, 0);
}

function setCell(art: readonly string[], r: number, c: number, ch: string): string[] {
  const out = [...art];
  const row = [...out[r]!];
  row[c] = ch;
  out[r] = row.join("");
  return out;
}

/** Most common filled character around (r, c), used when a blank becomes filled. */
function neighbourInk(art: readonly string[], r: number, c: number): string {
  const counts = new Map<string, number>();
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]] as const) {
    const ch = art[r + dr]?.[c + dc];
    if (ch && ch !== BLANK) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  }
  let best = "#";
  let n = 0;
  for (const [ch, k] of counts) {
    if (k > n) {
      best = ch;
      n = k;
    }
  }
  return best;
}

/** How much a flip would change the look: prefer flips on shape edges. */
function visualCost(art: readonly string[], r: number, c: number): number {
  const filled = art[r]![c] !== BLANK;
  let same = 0;
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
    const ch = art[r + dr]?.[c + dc] ?? BLANK;
    if ((ch !== BLANK) === filled) same++;
  }
  return same; // 0..4 — flipping a cell surrounded by its own kind changes the picture most
}

/**
 * Greedily flips cells until the picture is uniquely solvable by line logic.
 * Each step tries every ambiguous cell and keeps the flip that removes the
 * most ambiguity (ties broken by the smallest visual change).
 */
export function uniquify(art: readonly string[], maxFlips = 16): { art: string[]; flips: Flip[]; solved: boolean } {
  let current = [...art];
  const flips: Flip[] = [];
  for (let step = 0; step < maxFlips; step++) {
    const res = solveByLines(computeClues(artToSolution(current)));
    if (res.solved) return { art: current, flips, solved: true };
    const unknown = res.grid.flatMap((row, r) => row.map((v, c) => (v === null ? ([r, c] as const) : null)).filter(Boolean)) as [number, number][];
    let best: { art: string[]; score: number; flip: Flip } | null = null;
    for (const [r, c] of unknown) {
      const from = current[r]![c]!;
      const to = from === BLANK ? neighbourInk(current, r, c) : BLANK;
      const next = setCell(current, r, c, to);
      const score = unknownCount(next) * 10 + visualCost(current, r, c);
      if (!best || score < best.score) best = { art: next, score, flip: { row: r, col: c, from, to } };
    }
    if (!best) break;
    current = best.art;
    flips.push(best.flip);
  }
  const solved = solveByLines(computeClues(artToSolution(current))).solved;
  return { art: current, flips, solved };
}

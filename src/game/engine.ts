import { lineClues, satisfiedClues } from "./clues";
import { bestHintLine, solveLine, type LineDeduction } from "./solver";
import { Cell, type CellValue, type Clues, type GameMode, type Knowledge, type Solution, type StrokeMode } from "./types";

/** Static description of a puzzle (derived from level art). */
export interface PuzzleSpec {
  width: number;
  height: number;
  solution: Solution;
  clues: Clues;
  hearts: number;
  hints: number;
}

export type GameStatus = "playing" | "won" | "lost";

/** The serialisable part of a game; saved to the database between sessions. */
export interface GameSnapshot {
  mode: GameMode;
  cells: CellValue[];
  heartsLeft: number;
  mistakes: number;
  hintsUsed: number;
  elapsedMs: number;
  /** Id of the familiar charm in play (opaque to the engine), or null. */
  charm: string | null;
  /**
   * Whether the charm's board gift has been given. Board-changing charms wait
   * until the player drops the familiar onto the board; bonus charms (and
   * boards without a charm) count as cast from the start.
   */
  charmCast: boolean;
}

export interface SavedGame {
  v: 2;
  mode: GameMode;
  /** One digit per cell, row-major (see `Cell`). */
  cells: string;
  heartsLeft: number;
  mistakes: number;
  hintsUsed: number;
  elapsedMs: number;
  /** Familiar charm id, when one was used. */
  charm?: string;
  /** Present (false) only while a charm is still waiting to be dropped on the board. */
  cast?: false;
}

const CHARM_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function newSnapshot(spec: PuzzleSpec, mode: GameMode, charm: string | null = null): GameSnapshot {
  return {
    mode,
    cells: new Array<CellValue>(spec.width * spec.height).fill(Cell.EMPTY),
    heartsLeft: spec.hearts,
    mistakes: 0,
    hintsUsed: 0,
    elapsedMs: 0,
    charm,
    charmCast: true,
  };
}

export function encodeSnapshot(s: GameSnapshot): SavedGame {
  return {
    v: 2,
    mode: s.mode,
    cells: s.cells.join(""),
    heartsLeft: s.heartsLeft,
    mistakes: s.mistakes,
    hintsUsed: s.hintsUsed,
    elapsedMs: Math.round(s.elapsedMs),
    ...(s.charm ? { charm: s.charm } : {}),
    ...(s.charm && !s.charmCast ? { cast: false as const } : {}),
  };
}

/** Restores a saved game, returning `null` if it does not fit this puzzle. */
export function decodeSnapshot(spec: PuzzleSpec, saved: unknown): GameSnapshot | null {
  if (!saved || typeof saved !== "object") return null;
  const s = saved as Omit<Partial<SavedGame>, "v"> & { v?: unknown };
  if ((s.v !== 1 && s.v !== 2) || typeof s.cells !== "string" || s.cells.length !== spec.width * spec.height) return null;
  // v1 saves predate classic mode and are always guided.
  const mode: GameMode = s.v === 2 && s.mode === "classic" ? "classic" : "guided";
  if (!(mode === "classic" ? /^[0-2]+$/ : /^[0-4]+$/).test(s.cells)) return null;
  const cells = [...s.cells].map((ch) => Number(ch) as CellValue);
  if (mode === "guided") {
    // Guided boards only ever contain true facts; reject anything else (e.g. an edited level).
    const consistent = cells.every((v, i) => {
      const filled = isFilledInSolution(spec, i);
      if (v === Cell.FILLED || v === Cell.WRONG_CROSS) return filled;
      if (v === Cell.CROSSED || v === Cell.WRONG_FILL) return !filled;
      return true;
    });
    if (!consistent) return null;
  }
  const clamp = (n: unknown, max: number) => (typeof n === "number" && Number.isFinite(n) ? Math.min(Math.max(0, n), max) : 0);
  const charm = typeof s.charm === "string" && s.charm.length <= 64 && CHARM_ID.test(s.charm) ? s.charm : null;
  return {
    mode,
    cells,
    heartsLeft: clamp(s.heartsLeft, spec.hearts),
    mistakes: clamp(s.mistakes, 999),
    hintsUsed: clamp(s.hintsUsed, 999),
    elapsedMs: clamp(s.elapsedMs, 1000 * 60 * 60 * 24),
    charm,
    // Saves from before drag-to-cast had the gift applied when the board started.
    charmCast: !(charm && (s as { cast?: unknown }).cast === false),
  };
}

export function isFilledInSolution(spec: PuzzleSpec, index: number): boolean {
  const r = Math.floor(index / spec.width);
  const c = index % spec.width;
  return spec.solution[r]?.[c] ?? false;
}

/** What the player's mark says about a cell. */
export function knowledgeOf(v: CellValue): Knowledge {
  if (v === Cell.FILLED || v === Cell.WRONG_CROSS) return 1;
  if (v === Cell.CROSSED || v === Cell.WRONG_FILL) return 0;
  return null;
}

export function knowledgeGrid(spec: PuzzleSpec, cells: readonly CellValue[]): Knowledge[][] {
  return Array.from({ length: spec.height }, (_, r) =>
    Array.from({ length: spec.width }, (_, c) => knowledgeOf(cells[r * spec.width + c]!)),
  );
}

export function rowIndices(spec: PuzzleSpec, r: number): number[] {
  return Array.from({ length: spec.width }, (_, c) => r * spec.width + c);
}

export function colIndices(spec: PuzzleSpec, c: number): number[] {
  return Array.from({ length: spec.height }, (_, r) => r * spec.width + c);
}

export function lineOf(spec: PuzzleSpec, axis: "row" | "col", index: number) {
  return {
    indices: axis === "row" ? rowIndices(spec, index) : colIndices(spec, index),
    clues: axis === "row" ? spec.clues.rows[index]! : spec.clues.cols[index]!,
  };
}

function sameRuns(a: readonly number[], b: readonly number[]) {
  return a.length === b.length && a.every((n, i) => n === b[i]);
}

/**
 * A line is complete when the runs of filled cells the player has drawn equal
 * its clues. In guided mode marks are always correct, so this is the same as
 * "every picture cell found"; in classic mode it only uses what is visible.
 */
export function isLineComplete(cells: readonly CellValue[], indices: readonly number[], clues: readonly number[]): boolean {
  return sameRuns(
    lineClues(indices.map((i) => knowledgeOf(cells[i]!) === 1)),
    clues,
  );
}

export function isSolved(spec: PuzzleSpec, cells: readonly CellValue[], mode: GameMode): boolean {
  if (mode === "guided") return cells.every((v, i) => !isFilledInSolution(spec, i) || knowledgeOf(v) === 1);
  return cells.every((v, i) => (v === Cell.FILLED) === isFilledInSolution(spec, i));
}

export type PaintOutcome = "filled" | "crossed" | "erased" | "mistake" | "noop";

/**
 * Applies one stroke step to one cell. Pure: returns the new cell value and
 * what happened. In guided mode moves are checked against the solution.
 */
export function paint(
  spec: PuzzleSpec,
  mode: GameMode,
  current: CellValue,
  index: number,
  stroke: StrokeMode,
): { value: CellValue; outcome: PaintOutcome } {
  const target = stroke.tool === "fill" ? Cell.FILLED : Cell.CROSSED;
  if (stroke.action === "clear") {
    // Guided fills are confirmed facts and cannot be erased.
    if (mode === "guided" && stroke.tool === "fill") return { value: current, outcome: "noop" };
    return current === target ? { value: Cell.EMPTY, outcome: "erased" } : { value: current, outcome: "noop" };
  }
  if (current !== Cell.EMPTY) return { value: current, outcome: "noop" };
  if (mode === "classic") return { value: target, outcome: stroke.tool === "fill" ? "filled" : "crossed" };
  const filled = isFilledInSolution(spec, index);
  if (stroke.tool === "fill") return filled ? { value: Cell.FILLED, outcome: "filled" } : { value: Cell.WRONG_FILL, outcome: "mistake" };
  return filled ? { value: Cell.WRONG_CROSS, outcome: "mistake" } : { value: Cell.CROSSED, outcome: "crossed" };
}

export interface LineRef {
  axis: "row" | "col";
  index: number;
}

/**
 * After cells change, any row/column through them whose drawn runs now match
 * its clues gets its remaining empty cells crossed (mutates `cells`).
 * Returns the completed lines and the cells that were auto-crossed.
 */
export function autoCrossAround(
  spec: PuzzleSpec,
  cells: CellValue[],
  touched: Iterable<number>,
): { lines: LineRef[]; crossed: number[] } {
  const rows = new Set<number>();
  const cols = new Set<number>();
  for (const i of touched) {
    rows.add(Math.floor(i / spec.width));
    cols.add(i % spec.width);
  }
  const lines: LineRef[] = [];
  const crossed: number[] = [];
  const process = (axis: "row" | "col", index: number) => {
    const { indices, clues } = lineOf(spec, axis, index);
    if (!isLineComplete(cells, indices, clues)) return;
    let changed = false;
    for (const i of indices) {
      if (cells[i] === Cell.EMPTY) {
        cells[i] = Cell.CROSSED;
        crossed.push(i);
        changed = true;
      }
    }
    if (changed) lines.push({ axis, index });
  };
  for (const r of rows) process("row", r);
  for (const c of cols) process("col", c);
  return { lines, crossed };
}

/** How a previewed cell differs from the board: painted by the stroke, erased by it, or auto-crossed. */
export type GhostKind = "paint" | "erase" | "auto";

export interface StrokePreview {
  /** The board as it would look once the stroke is let go (auto-cross included). */
  view: CellValue[];
  /** Only the cells that would change, and how. */
  ghost: Record<number, GhostKind>;
  /** Cells the stroke itself would change, in stroke order. */
  painted: number[];
}

/**
 * What a drag would do if it were let go now, without committing anything.
 * Mirrors `paint` + auto-cross, but never looks at the solution: in guided
 * mode the marks are shown as the player meant them, and only checked (and
 * charged for) when the stroke is committed. Pure.
 */
export function previewStroke(
  spec: PuzzleSpec,
  mode: GameMode,
  cells: readonly CellValue[],
  indices: readonly number[],
  stroke: StrokeMode,
  autoCross: boolean,
): StrokePreview {
  const view = [...cells] as CellValue[];
  const ghost: Record<number, GhostKind> = {};
  const painted: number[] = [];
  const target = stroke.tool === "fill" ? Cell.FILLED : Cell.CROSSED;
  for (const index of indices) {
    const current = view[index];
    if (current === undefined) continue;
    if (stroke.action === "clear") {
      if (mode === "guided" && stroke.tool === "fill") continue;
      if (stroke.tool === "cross" && autoCross && inCompleteLine(spec, view, index)) continue;
      if (current !== target) continue;
      view[index] = Cell.EMPTY;
      ghost[index] = "erase";
    } else {
      if (current !== Cell.EMPTY) continue;
      view[index] = target;
      ghost[index] = "paint";
    }
    painted.push(index);
  }
  if (autoCross && painted.length) {
    for (const i of autoCrossAround(spec, view, painted).crossed) ghost[i] = "auto";
  }
  return { view, ghost, painted };
}

/** True if the row or column through `index` is already complete. */
export function inCompleteLine(spec: PuzzleSpec, cells: readonly CellValue[], index: number): boolean {
  const r = lineOf(spec, "row", Math.floor(index / spec.width));
  const c = lineOf(spec, "col", index % spec.width);
  return isLineComplete(cells, r.indices, r.clues) || isLineComplete(cells, c.indices, c.clues);
}

/** Lines that contain no filled cells at all — crossed for free at the start. */
export function emptyLines(spec: PuzzleSpec): number[] {
  const out: number[] = [];
  for (let r = 0; r < spec.height; r++) if ((spec.clues.rows[r]?.length ?? 0) === 0) out.push(...rowIndices(spec, r));
  for (let c = 0; c < spec.width; c++) if ((spec.clues.cols[c]?.length ?? 0) === 0) out.push(...colIndices(spec, c));
  return [...new Set(out)];
}

export interface ClueState {
  /** Per clue number: satisfied (can be faded). */
  done: boolean[];
  /** Whole line's runs match the clues. */
  complete: boolean;
  /** The marks in this line cannot satisfy the clues (classic mode helper). */
  error: boolean;
}

/** Visual state of a row/column's clues, derived only from the player's marks. */
export function clueState(spec: PuzzleSpec, cells: readonly CellValue[], axis: "row" | "col", index: number): ClueState {
  const { indices, clues } = lineOf(spec, axis, index);
  const knowledge = indices.map((i) => knowledgeOf(cells[i]!));
  const complete = isLineComplete(cells, indices, clues);
  const error = solveLine(clues, knowledge) === null;
  return {
    done: complete ? clues.map(() => true) : satisfiedClues(clues, knowledge),
    complete,
    error,
  };
}

/** Cells whose marks disagree with the solution (classic mode). */
export function wrongCells(spec: PuzzleSpec, cells: readonly CellValue[]): number[] {
  const out: number[] = [];
  cells.forEach((v, i) => {
    const filled = isFilledInSolution(spec, i);
    if ((v === Cell.FILLED && !filled) || (v === Cell.CROSSED && filled)) out.push(i);
  });
  return out;
}

/** Finds the next hint: the line where logic reveals the most new cells. */
export function findHint(spec: PuzzleSpec, cells: readonly CellValue[]): LineDeduction | null {
  const deduction = bestHintLine(spec.clues, knowledgeGrid(spec, cells));
  if (deduction) {
    // Never hint something false (marks could be wrong in classic mode).
    const safe = deduction.cells.filter(({ index, value }) => (value === 1) === isFilledInSolution(spec, index));
    if (safe.length) return { ...deduction, cells: safe };
  }
  const index = cells.findIndex((v, i) => v === Cell.EMPTY && isFilledInSolution(spec, i));
  if (index < 0) return null;
  return { axis: "row", index: Math.floor(index / spec.width), cells: [{ index, value: 1 }] };
}

/**
 * Star rating.
 *  - guided: 3 for a flawless solve, 2 for one slip, 1 otherwise
 *  - classic: 3 without hints, 2 with one hint, 1 otherwise
 */
export function starsFor(mode: GameMode, mistakes: number, hintsUsed: number): 1 | 2 | 3 {
  const n = mode === "guided" ? mistakes + hintsUsed : hintsUsed;
  if (n <= 0) return 3;
  if (n === 1) return 2;
  return 1;
}

export function progressRatio(spec: PuzzleSpec, cells: readonly CellValue[]): number {
  let total = 0;
  let found = 0;
  cells.forEach((v, i) => {
    if (!isFilledInSolution(spec, i)) return;
    total++;
    if (knowledgeOf(v) === 1) found++;
  });
  return total === 0 ? 1 : found / total;
}

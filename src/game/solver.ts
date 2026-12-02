import type { Clues, Knowledge, LineClues } from "./types";

/**
 * Exact single-line solver. Given the clues and what is already known about a
 * line, returns the most complete knowledge that follows from that line alone,
 * or `null` if the known cells contradict the clues.
 *
 * Works by enumerating every legal block placement with memoised DP and
 * recording which cells can be filled / blank in at least one placement.
 */
export function solveLine(clues: LineClues, known: readonly Knowledge[]): Knowledge[] | null {
  const n = known.length;
  const k = clues.length;
  const memo = new Map<number, boolean>();
  const key = (i: number, j: number) => i * (k + 1) + j;

  const blockFits = (i: number, len: number) => {
    if (i + len > n) return false;
    for (let x = i; x < i + len; x++) if (known[x] === 0) return false;
    return i + len === n || known[i + len] !== 1;
  };

  const possible = (i: number, j: number): boolean => {
    if (i >= n) return j === k;
    const id = key(i, j);
    const cached = memo.get(id);
    if (cached !== undefined) return cached;
    let ok = false;
    if (known[i] !== 1 && possible(i + 1, j)) ok = true;
    if (!ok && j < k) {
      const len = clues[j]!;
      if (blockFits(i, len) && possible(Math.min(i + len + 1, n), j + 1)) ok = true;
    }
    memo.set(id, ok);
    return ok;
  };

  if (!possible(0, 0)) return null;

  const canFill = new Array<boolean>(n).fill(false);
  const canBlank = new Array<boolean>(n).fill(false);
  const seen = new Set<number>();
  const stack: [number, number][] = [[0, 0]];

  while (stack.length) {
    const [i, j] = stack.pop()!;
    if (i >= n) continue;
    const id = key(i, j);
    if (seen.has(id)) continue;
    seen.add(id);

    if (known[i] !== 1 && possible(i + 1, j)) {
      canBlank[i] = true;
      stack.push([i + 1, j]);
    }
    if (j < k) {
      const len = clues[j]!;
      const next = Math.min(i + len + 1, n);
      if (blockFits(i, len) && possible(next, j + 1)) {
        for (let x = i; x < i + len; x++) canFill[x] = true;
        if (i + len < n) canBlank[i + len] = true;
        stack.push([next, j + 1]);
      }
    }
  }

  return known.map((_, i) => (canFill[i] && !canBlank[i] ? 1 : canBlank[i] && !canFill[i] ? 0 : null));
}

export interface GridSolveResult {
  /** Knowledge grid `[row][col]` after line-solving to a fixed point. */
  grid: Knowledge[][];
  /** True when every cell is decided (⇒ the puzzle has a unique solution). */
  solved: boolean;
  /** True when the clues are contradictory. */
  contradiction: boolean;
  /** Number of full sweeps needed — a rough difficulty signal. */
  passes: number;
}

/**
 * Repeatedly applies `solveLine` to every row and column until nothing
 * changes. If this fully solves the grid, the puzzle is uniquely solvable
 * without guessing — the standard we hold every level to.
 */
export function solveByLines(clues: Clues, start?: Knowledge[][]): GridSolveResult {
  const height = clues.rows.length;
  const width = clues.cols.length;
  const grid: Knowledge[][] =
    start?.map((r) => [...r]) ?? Array.from({ length: height }, () => new Array<Knowledge>(width).fill(null));

  let passes = 0;
  let changed = true;
  while (changed) {
    changed = false;
    passes++;
    for (let r = 0; r < height; r++) {
      const solved = solveLine(clues.rows[r]!, grid[r]!);
      if (!solved) return { grid, solved: false, contradiction: true, passes };
      for (let c = 0; c < width; c++) {
        if (grid[r]![c] === null && solved[c] !== null) {
          grid[r]![c] = solved[c]!;
          changed = true;
        }
      }
    }
    for (let c = 0; c < width; c++) {
      const col = grid.map((row) => row[c]!);
      const solved = solveLine(clues.cols[c]!, col);
      if (!solved) return { grid, solved: false, contradiction: true, passes };
      for (let r = 0; r < height; r++) {
        if (grid[r]![c] === null && solved[r] !== null) {
          grid[r]![c] = solved[r]!;
          changed = true;
        }
      }
    }
  }

  const solved = grid.every((row) => row.every((v) => v !== null));
  return { grid, solved, contradiction: false, passes };
}

export interface LineDeduction {
  axis: "row" | "col";
  index: number;
  /** Cells that become known: flat indices into the board plus the value. */
  cells: { index: number; value: 0 | 1 }[];
}

/**
 * Finds the single row or column where the current knowledge lets the player
 * deduce the most new cells. Powers the in-game hint, so a hint always shows
 * something the player *could* have worked out from that line.
 */
export function bestHintLine(clues: Clues, knowledge: Knowledge[][]): LineDeduction | null {
  const height = clues.rows.length;
  const width = clues.cols.length;
  let best: LineDeduction | null = null;

  const consider = (deduction: LineDeduction) => {
    if (deduction.cells.length === 0) return;
    // Prefer lines that reveal filled cells; then the most cells.
    const score = (d: LineDeduction) => d.cells.length + d.cells.filter((c) => c.value === 1).length * 0.5;
    if (!best || score(deduction) > score(best)) best = deduction;
  };

  for (let r = 0; r < height; r++) {
    const line = knowledge[r]!;
    const solved = solveLine(clues.rows[r]!, line);
    if (!solved) continue;
    const cells: LineDeduction["cells"] = [];
    for (let c = 0; c < width; c++) {
      if (line[c] === null && solved[c] !== null) cells.push({ index: r * width + c, value: solved[c]! });
    }
    consider({ axis: "row", index: r, cells });
  }
  for (let c = 0; c < width; c++) {
    const line = knowledge.map((row) => row[c]!);
    const solved = solveLine(clues.cols[c]!, line);
    if (!solved) continue;
    const cells: LineDeduction["cells"] = [];
    for (let r = 0; r < height; r++) {
      if (line[r] === null && solved[r] !== null) cells.push({ index: r * width + c, value: solved[r]! });
    }
    consider({ axis: "col", index: c, cells });
  }
  return best;
}

export interface DifficultyReport {
  /** Unique solution reachable by line logic. */
  solved: boolean;
  /** Full row+column sweeps until the fixed point. */
  passes: number;
  /** Share of cells decidable in the very first sweep (low = no easy entry). */
  openingRatio: number;
  /** Individual line deductions a solver had to make. */
  steps: number;
  /** 1 (gentle) … 5 (expert), a rough rating to sanity-check authored difficulty. */
  rating: 1 | 2 | 3 | 4 | 5;
}

/**
 * Simulates a line-by-line solver and rates how demanding the puzzle is. Big
 * grids with few opening deductions and long chains of small steps rate highest.
 */
export function rateDifficulty(clues: Clues): DifficultyReport {
  const height = clues.rows.length;
  const width = clues.cols.length;
  const grid: Knowledge[][] = Array.from({ length: height }, () => new Array<Knowledge>(width).fill(null));
  const total = width * height;
  let steps = 0;
  let passes = 0;
  let opening = 0;
  let changed = true;
  while (changed) {
    changed = false;
    passes++;
    for (let r = 0; r < height; r++) {
      const solved = solveLine(clues.rows[r]!, grid[r]!);
      if (!solved) break;
      let n = 0;
      for (let c = 0; c < width; c++) {
        if (grid[r]![c] === null && solved[c] !== null) {
          grid[r]![c] = solved[c]!;
          n++;
        }
      }
      if (n) {
        steps++;
        changed = true;
      }
    }
    for (let c = 0; c < width; c++) {
      const solved = solveLine(clues.cols[c]!, grid.map((row) => row[c]!));
      if (!solved) break;
      let n = 0;
      for (let r = 0; r < height; r++) {
        if (grid[r]![c] === null && solved[r] !== null) {
          grid[r]![c] = solved[r]!;
          n++;
        }
      }
      if (n) {
        steps++;
        changed = true;
      }
    }
    if (passes === 1) opening = grid.flat().filter((v) => v !== null).length / total;
  }
  const solved = grid.every((row) => row.every((v) => v !== null));
  const score = Math.log2(total) * 0.9 + passes * 0.55 + (1 - opening) * 3 + steps / Math.max(width, height) / 3;
  const rating = (score < 7.5 ? 1 : score < 10 ? 2 : score < 12.5 ? 3 : score < 15 ? 4 : 5) as DifficultyReport["rating"];
  return { solved, passes, openingRatio: opening, steps, rating };
}

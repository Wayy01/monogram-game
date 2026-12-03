import type { Clues, LineClues, Solution } from "./types";

/** Run-length clues for one line: `[true,true,false,true]` → `[2,1]`. */
export function lineClues(line: readonly boolean[]): number[] {
  const clues: number[] = [];
  let run = 0;
  for (const filled of line) {
    if (filled) run++;
    else if (run > 0) {
      clues.push(run);
      run = 0;
    }
  }
  if (run > 0) clues.push(run);
  return clues;
}

export function column(solution: Solution, col: number): boolean[] {
  return solution.map((row) => row[col] ?? false);
}

export function computeClues(solution: Solution): Clues {
  const width = solution[0]?.length ?? 0;
  return {
    rows: solution.map((row) => lineClues(row)),
    cols: Array.from({ length: width }, (_, c) => lineClues(column(solution, c))),
  };
}

/**
 * Which clue numbers are already satisfied, scanning in from both ends of the
 * line. A run counts once it is closed off (by a blank or the edge) and every
 * cell before it is decided. Used to fade individual clue numbers.
 */
export function satisfiedClues(clues: LineClues, line: readonly (0 | 1 | null)[]): boolean[] {
  const done = clues.map(() => false);
  if (clues.length === 0) return done;

  const scan = (cells: readonly (0 | 1 | null)[], order: readonly number[]) => {
    let clueIdx = 0;
    let run = 0;
    for (let i = 0; i <= cells.length; i++) {
      const v = i < cells.length ? cells[i] : 0; // the edge acts as a blank
      if (v === null) return; // undecided cell: stop scanning
      if (v === 1) {
        run++;
        continue;
      }
      if (run > 0) {
        const target = order[clueIdx];
        if (target === undefined || clues[target] !== run) return;
        done[target] = true;
        clueIdx++;
        run = 0;
      }
    }
  };

  const idx = clues.map((_, i) => i);
  scan(line, idx);
  scan([...line].reverse(), [...idx].reverse());
  return done;
}

/**
 * Rows and columns that are filled edge to edge. Every story level offers at
 * least one, so there is always an obvious first stroke to guide the rest.
 */
export function fullLines(clues: Clues): { rows: number[]; cols: number[] } {
  const width = clues.cols.length;
  const height = clues.rows.length;
  const full = (lines: readonly LineClues[], size: number) =>
    lines.flatMap((c, i) => (c.length === 1 && c[0] === size ? [i] : []));
  return { rows: full(clues.rows, width), cols: full(clues.cols, height) };
}

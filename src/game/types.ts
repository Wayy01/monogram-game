/**
 * Core nonogram types. Everything in `src/game` is pure TypeScript with no
 * React / DOM dependencies so it can be unit-tested and reused by scripts
 * (e.g. `npm run levels:check`).
 */

/** A solved picture: `true` = filled cell. Indexed `[row][col]`. */
export type Solution = readonly (readonly boolean[])[];

/** Clues for one line (row or column). An empty line has clues `[]`. */
export type LineClues = readonly number[];

export interface Clues {
  rows: readonly LineClues[];
  cols: readonly LineClues[];
}

/**
 * How a puzzle is played.
 *  - classic: nothing is checked until the picture is complete (with undo/redo).
 *    The way experienced solvers play.
 *  - guided: every move is checked immediately and mistakes cost hearts.
 */
export type GameMode = "classic" | "guided";

/**
 * State of a single cell on the player's board.
 *  - EMPTY       nothing placed yet
 *  - FILLED      player filled the cell
 *  - CROSSED     player (or auto-cross) marked the cell blank
 *  - WRONG_FILL  guided only: tried to fill a blank cell → shown as a red cross
 *  - WRONG_CROSS guided only: tried to cross a picture cell → shown filled, red mark
 */
export const Cell = {
  EMPTY: 0,
  FILLED: 1,
  CROSSED: 2,
  WRONG_FILL: 3,
  WRONG_CROSS: 4,
} as const;
export type CellValue = (typeof Cell)[keyof typeof Cell];

/** Tri-state knowledge used by the solver: 1 filled, 0 blank, null unknown. */
export type Knowledge = 0 | 1 | null;

export type Tool = "fill" | "cross";

/**
 * What a drag stroke does, decided by the cell the stroke started on:
 * `set` paints empty cells with the tool, `clear` removes that tool's marks.
 */
export interface StrokeMode {
  tool: Tool;
  action: "set" | "clear";
}

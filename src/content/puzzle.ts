import { artToSolution, BLANK } from "@/game/art";
import { computeClues } from "@/game/clues";
import type { Clues, Solution } from "@/game/types";

import type { Difficulty } from "./types";

export const DEFAULT_HEARTS = 3;
export const DEFAULT_HINTS = 3;

/** The art-side description of any puzzle: a story level, a manga panel or a daily inkblot. */
export interface PuzzleDefinition {
  /** Database key. Story levels use their slug, panels `pg-…`, dailies `daily-…`. */
  id: string;
  art: readonly string[];
  palette: Readonly<Record<string, string>>;
  difficulty: Difficulty;
  hearts?: number;
  hints?: number;
}

/** Everything the board needs to play a picture, derived from its art. */
export interface Puzzle extends PuzzleDefinition {
  width: number;
  height: number;
  solution: Solution;
  clues: Clues;
  hearts: number;
  hints: number;
  /** Palette value behind the picture ("paper" unless the art says otherwise). */
  background: string;
}

export function buildPuzzle<T extends PuzzleDefinition>(def: T): T & Puzzle {
  const solution = artToSolution(def.art);
  return {
    ...def,
    width: solution[0]?.length ?? 0,
    height: solution.length,
    solution,
    clues: computeClues(solution),
    hearts: def.hearts ?? DEFAULT_HEARTS,
    hints: def.hints ?? DEFAULT_HINTS,
    background: def.palette[BLANK] ?? "paper",
  };
}

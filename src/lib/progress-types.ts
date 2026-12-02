import type { SavedGame } from "@/game/engine";

/** Progress for one level, as sent to the client. */
export interface LevelProgress {
  levelId: string;
  completed: boolean;
  bestStars: number;
  bestTimeMs: number | null;
  fewestMistakes: number | null;
  fewestHints: number | null;
  timesCompleted: number;
  savedGame: SavedGame | null;
}

export type ProgressMap = Record<string, LevelProgress>;

export interface CompletionResult {
  stars: 1 | 2 | 3;
  newBestTime: boolean;
  newBestStars: boolean;
  firstClear: boolean;
}

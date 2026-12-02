import type { SavedGame } from "@/game/engine";

/** Progress for one puzzle (level, manga panel or daily), as sent to the client. */
export interface LevelProgress {
  levelId: string;
  completed: boolean;
  bestStars: number;
  bestTimeMs: number | null;
  fewestMistakes: number | null;
  fewestHints: number | null;
  timesCompleted: number;
  savedGame: SavedGame | null;
  /** Familiar charm used on the latest charmed clear. Shown as a seal while bestStars is 0. */
  charmId: string | null;
}

export type ProgressMap = Record<string, LevelProgress>;

/** Where today's result stands among everyone who solved the same daily. */
export interface DailyStanding {
  /** 1-based; ties share a rank. */
  rank: number;
  solvers: number;
  /** Time plus the hint penalty, which is what the ranking uses. */
  scoreMs: number;
  bestScoreMs: number;
  streak: number;
}

/** A familiar's affection after something changed it. */
export interface BondChange {
  familiarId: string;
  affection: number;
  hearts: number;
  gained: number;
  /** A new heart was filled. */
  heartUp: boolean;
}

export interface CompletionResult {
  /** 0 for a charmed clear (it earns a seal instead of stars). */
  stars: 0 | 1 | 2 | 3;
  charmed: boolean;
  newBestTime: boolean;
  newBestStars: boolean;
  firstClear: boolean;
  /** This clear earned the first 3 stars, so the familiar's tale just unlocked. */
  taleUnlocked: boolean;
  /** Daily puzzles only. */
  daily?: DailyStanding;
  /** Familiars who grew fonder (own puzzle, charm, companion). */
  bonds?: BondChange[];
  /** Stickers earned by this clear. */
  stickers?: string[];
}

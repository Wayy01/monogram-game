import type { ProgressMap } from "@/lib/progress-types";

import { heartsFor, type BondMap } from "./bonds";
import { CHAPTERS } from "./chapters";
import { dailyStreak, parseDailyId, shiftKey } from "./daily";
import { isTaleUnlocked, LEVELS, PAGES } from "./registry";

/**
 * Everything unlocks and stickers are measured against. Computed from a
 * player's progress, bonds and sticker count; all of it only ever grows
 * (until a full reset), so unlocks stay unlocked.
 */
export interface PlayerStats {
  /** Best stars across levels and manga panels. */
  stars: number;
  awake: number;
  /** 3-star clears. */
  tripleStars: number;
  tales: number;
  chaptersDone: number;
  pagesDone: number;
  dailies: number;
  /** Longest run of consecutive daily solves ever. */
  bestStreak: number;
  /** Current daily streak. */
  streak: number;
  /** Puzzles cleared with a charm's help. */
  charmClears: number;
  pets: number;
  /** Most hearts any familiar has. */
  maxHearts: number;
  stickers: number;
}

export const EMPTY_STATS: PlayerStats = {
  stars: 0,
  awake: 0,
  tripleStars: 0,
  tales: 0,
  chaptersDone: 0,
  pagesDone: 0,
  dailies: 0,
  bestStreak: 0,
  streak: 0,
  charmClears: 0,
  pets: 0,
  maxHearts: 0,
  stickers: 0,
};

export function longestStreak(days: ReadonlySet<string>): number {
  let best = 0;
  for (const day of days) {
    if (days.has(shiftKey(day, -1))) continue; // only count from the start of each run
    let n = 1;
    while (days.has(shiftKey(day, n))) n++;
    best = Math.max(best, n);
  }
  return best;
}

export function computeStats(progress: ProgressMap, bonds: BondMap, stickerCount: number, today: string): PlayerStats {
  const done = (id: string) => Boolean(progress[id]?.completed);
  const panels = PAGES.flatMap((p) => p.panels);
  const days = new Set(
    Object.values(progress)
      .filter((p) => p.completed)
      .map((p) => parseDailyId(p.levelId))
      .filter((k): k is string => k !== null),
  );
  const bondList = Object.values(bonds);
  return {
    stars: [...LEVELS, ...panels].reduce((n, p) => n + (progress[p.id]?.bestStars ?? 0), 0),
    awake: LEVELS.filter((l) => done(l.id)).length,
    tripleStars: [...LEVELS, ...panels].filter((p) => (progress[p.id]?.bestStars ?? 0) >= 3).length,
    tales: LEVELS.filter((l) => isTaleUnlocked(progress[l.id]?.bestStars)).length,
    chaptersDone: CHAPTERS.filter((c) => {
      const levels = LEVELS.filter((l) => l.chapter === c.id);
      return levels.length > 0 && levels.every((l) => done(l.id));
    }).length,
    pagesDone: PAGES.filter((p) => p.panels.every((x) => done(x.id))).length,
    dailies: days.size,
    bestStreak: longestStreak(days),
    streak: dailyStreak(days, today),
    charmClears: Object.values(progress).filter((p) => p.completed && p.charmId).length,
    pets: bondList.reduce((n, b) => n + b.pets, 0),
    maxHearts: bondList.reduce((n, b) => Math.max(n, heartsFor(b.affection)), 0),
    stickers: stickerCount,
  };
}

/** A goal measured on one stat, e.g. "30 stars". */
export interface StatGoal {
  stat: keyof PlayerStats;
  at: number;
  /** Shown while locked, e.g. "Earn 30 stars". */
  label?: string;
}

export function goalMet(goal: StatGoal | null, stats: PlayerStats): boolean {
  return !goal || stats[goal.stat] >= goal.at;
}

export function goalProgress(goal: StatGoal, stats: PlayerStats): { have: number; want: number } {
  return { have: Math.min(stats[goal.stat], goal.at), want: goal.at };
}

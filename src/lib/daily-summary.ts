import { dailyId, dailyName, dailyNumber, dailySize, dailyStreak, dateKey, parseDailyId } from "@/content/daily";

import type { ProgressMap } from "./progress-types";

export interface DailySummary {
  number: number;
  size: number;
  /** Revealed once solved ("what do you see?" until then). */
  name: string;
  solved: boolean;
  inProgress: boolean;
  streak: number;
}

/** Today's daily, as the title screen and map show it. Cheap: no inkblot is generated. */
export function dailySummary(progress: ProgressMap, now: Date = new Date()): DailySummary {
  const today = dateKey(now);
  const mine = progress[dailyId(today)];
  const solved = new Set(
    Object.values(progress)
      .filter((p) => p.completed)
      .map((p) => parseDailyId(p.levelId))
      .filter((k): k is string => k !== null),
  );
  return {
    number: dailyNumber(today),
    size: dailySize(today),
    name: dailyName(today),
    solved: Boolean(mine?.completed),
    inProgress: Boolean(mine?.savedGame),
    streak: dailyStreak(solved, today),
  };
}

import type { Metadata } from "next";

import { GameScreen } from "@/components/game/game-screen";
import { PageTransition } from "@/components/page-transition";
import { buildDaily, dateKey } from "@/content/daily";
import { LEVELS } from "@/content/registry";
import { loadProgress } from "@/lib/progress";

export const metadata: Metadata = { title: "Daily Inkblot" };

/** Today's inkblot (UTC). Generated here once per day and handed to the client as art. */
export default async function DailyPage() {
  const today = dateKey();
  const daily = buildDaily(today);
  const { progress } = await loadProgress();
  return (
    <PageTransition>
      <GameScreen
        key={daily.id}
        target={{ kind: "daily", dateKey: today, art: [...daily.art] }}
        progress={progress[daily.id] ?? null}
        awakened={LEVELS.filter((l) => progress[l.id]?.completed).map((l) => l.id)}
      />
    </PageTransition>
  );
}

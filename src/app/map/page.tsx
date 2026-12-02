import type { Metadata } from "next";

import { DailyCard } from "@/components/daily-card";
import { MailCard } from "@/components/letters";
import { WorldMap } from "@/components/map/world-map";
import { PageTransition } from "@/components/page-transition";
import { SettingsButton } from "@/components/settings-button";
import { IconLink } from "@/components/ui/button";
import { BackIcon, BookIcon, StarGem } from "@/components/ui/icons";
import { LEVELS } from "@/content/registry";
import { dailySummary } from "@/lib/daily-summary";
import { loadProgress } from "@/lib/progress";

export const metadata: Metadata = { title: "World Map" };

export default async function MapPage() {
  const { progress, online } = await loadProgress();
  const stars = LEVELS.reduce((sum, l) => sum + (progress[l.id]?.bestStars ?? 0), 0);

  return (
    <PageTransition>
      <div className="relative min-h-dvh">
        <header className="sticky top-0 z-30 border-b-[3px] border-ink bg-paper/95 px-3 pb-2 pt-[max(10px,var(--safe-top))] backdrop-blur-sm">
          <div className="mx-auto flex max-w-[470px] items-center gap-2">
            <IconLink href="/" transitionTypes={["nav-back"]} label="Title screen">
              <BackIcon size={22} />
            </IconLink>
            <h1 className="min-w-0 flex-1 truncate font-display text-lg">MAP</h1>
            <div className="flex h-10 items-center gap-1.5 border-[2.5px] border-ink bg-paper px-2.5" aria-label={`${stars} of ${LEVELS.length * 3} stars`}>
              <StarGem size={18} />
              <span className="font-display text-sm tabular-nums">
                {stars}
                <span className="text-ink-3">/{LEVELS.length * 3}</span>
              </span>
            </div>
            <IconLink href="/grimoire" transitionTypes={["nav-forward"]} label="Grimoire">
              <BookIcon size={21} />
            </IconLink>
            <SettingsButton />
          </div>
          {!online && (
            <p role="status" className="mx-auto mt-2 max-w-[470px] border-2 border-ink bg-red px-3 py-1.5 text-center text-xs font-bold text-paper">
              The archive is unreachable — progress won&apos;t be saved right now.
            </p>
          )}
        </header>

        <main className="relative pt-6">
          <div className="mx-auto mb-10 flex max-w-[470px] flex-col gap-4 px-3">
            <DailyCard daily={dailySummary(progress)} />
            <MailCard awakened={LEVELS.filter((l) => progress[l.id]?.completed).map((l) => l.id)} />
          </div>
          <WorldMap progress={progress} />
        </main>
      </div>
    </PageTransition>
  );
}

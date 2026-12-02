import type { Metadata } from "next";

import { PageTransition } from "@/components/page-transition";
import { Studio } from "@/components/studio/studio";
import { IconLink } from "@/components/ui/button";
import { BackIcon, BookIcon } from "@/components/ui/icons";
import { loadPlayer } from "@/lib/progress";

export const metadata: Metadata = { title: "Studio" };

export default async function StudioPage() {
  const { stats } = await loadPlayer();
  return (
    <PageTransition>
      <div className="relative min-h-dvh">
        <header className="sticky top-0 z-30 border-b-[3px] border-ink bg-paper/95 px-3 pb-2 pt-[max(10px,var(--safe-top))] backdrop-blur-sm">
          <div className="mx-auto flex max-w-3xl items-center gap-2">
            <IconLink href="/" transitionTypes={["nav-back"]} label="Title screen">
              <BackIcon size={22} />
            </IconLink>
            <h1 className="flex-1 font-display text-lg">STUDIO</h1>
            <IconLink href="/grimoire" transitionTypes={["nav-forward"]} label="Grimoire">
              <BookIcon size={21} />
            </IconLink>
          </div>
        </header>
        <main className="relative px-4 pb-16 pt-6">
          <Studio stats={stats} />
        </main>
      </div>
    </PageTransition>
  );
}

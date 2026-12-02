import type { Metadata } from "next";

import { Grimoire } from "@/components/grimoire/grimoire";
import { PageTransition } from "@/components/page-transition";
import { IconLink } from "@/components/ui/button";
import { BackIcon, BrushIcon, MapIcon } from "@/components/ui/icons";
import { loadPlayer } from "@/lib/progress";

export const metadata: Metadata = { title: "Grimoire" };

export default async function GrimoirePage({ searchParams }: PageProps<"/grimoire">) {
  const { tale } = await searchParams;
  const { progress, bonds, stickers } = await loadPlayer();
  return (
    <PageTransition>
      <div className="relative min-h-dvh">
        <header className="sticky top-0 z-30 border-b-[3px] border-ink bg-paper/95 px-3 pb-2 pt-[max(10px,var(--safe-top))] backdrop-blur-sm">
          <div className="mx-auto flex max-w-4xl items-center gap-2">
            <IconLink href="/" transitionTypes={["nav-back"]} label="Title screen">
              <BackIcon size={22} />
            </IconLink>
            <h1 className="flex-1 font-display text-lg">GRIMOIRE</h1>
            <IconLink href="/studio" transitionTypes={["nav-forward"]} label="Studio">
              <BrushIcon size={21} />
            </IconLink>
            <IconLink href="/map" transitionTypes={["nav-back"]} label="World map">
              <MapIcon size={21} />
            </IconLink>
          </div>
        </header>
        <main className="relative mx-auto max-w-4xl px-4 pb-16 pt-6">
          <Grimoire progress={progress} bonds={bonds} stickers={stickers} initialTale={typeof tale === "string" ? tale : undefined} />
        </main>
      </div>
    </PageTransition>
  );
}

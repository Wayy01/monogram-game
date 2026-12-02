import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MangaPageView } from "@/components/page/manga-page";
import { PageTransition } from "@/components/page-transition";
import { IconLink } from "@/components/ui/button";
import { BackIcon, BookIcon } from "@/components/ui/icons";
import { getPage, isPageUnlocked } from "@/content/registry";
import { loadProgress } from "@/lib/progress";

export async function generateMetadata({ params }: PageProps<"/page/[pageId]">): Promise<Metadata> {
  const { pageId } = await params;
  return { title: getPage(pageId)?.title ?? "Lost in the woods" };
}

export default async function MangaPageRoute({ params }: PageProps<"/page/[pageId]">) {
  const { pageId } = await params;
  const page = getPage(pageId);
  if (!page) notFound();
  const { progress } = await loadProgress();
  const completed = new Set(Object.values(progress).filter((p) => p.completed).map((p) => p.levelId));

  return (
    <PageTransition>
      <div className="relative min-h-dvh">
        <header className="sticky top-0 z-30 border-b-[3px] border-ink bg-paper/95 px-3 pb-2 pt-[max(10px,var(--safe-top))] backdrop-blur-sm">
          <div className="mx-auto flex max-w-[560px] items-center gap-2">
            <IconLink href="/map" transitionTypes={["nav-back"]} label="World map">
              <BackIcon size={22} />
            </IconLink>
            <h1 className="min-w-0 flex-1 truncate font-display text-lg">MANGA PAGE</h1>
            <IconLink href="/grimoire" transitionTypes={["nav-forward"]} label="Grimoire">
              <BookIcon size={21} />
            </IconLink>
          </div>
        </header>
        <main className="relative px-4 pb-16 pt-6">
          <MangaPageView page={page} progress={progress} unlocked={isPageUnlocked(page, completed)} />
        </main>
      </div>
    </PageTransition>
  );
}

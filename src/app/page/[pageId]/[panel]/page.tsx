import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { GameScreen } from "@/components/game/game-screen";
import { PageTransition } from "@/components/page-transition";
import { getPage, isPageUnlocked, LEVELS } from "@/content/registry";
import { loadProgress } from "@/lib/progress";

export async function generateMetadata({ params }: PageProps<"/page/[pageId]/[panel]">): Promise<Metadata> {
  const { pageId, panel } = await params;
  const page = getPage(pageId);
  return { title: page ? `${page.title} · Panel ${panel}` : "Lost in the woods" };
}

export default async function PanelPage({ params }: PageProps<"/page/[pageId]/[panel]">) {
  const { pageId, panel: n } = await params;
  const page = getPage(pageId);
  const panel = page?.panels.find((p) => String(p.number) === n);
  if (!page || !panel) notFound();

  const { progress } = await loadProgress();
  const completed = new Set(Object.values(progress).filter((p) => p.completed).map((p) => p.levelId));
  if (!isPageUnlocked(page, completed)) redirect("/map");

  return (
    <PageTransition>
      <GameScreen
        key={panel.id}
        target={{ kind: "panel", id: panel.id }}
        progress={progress[panel.id] ?? null}
        awakened={LEVELS.filter((l) => completed.has(l.id)).map((l) => l.id)}
        solvedPanels={page.panels.filter((p) => completed.has(p.id)).map((p) => p.id)}
      />
    </PageTransition>
  );
}

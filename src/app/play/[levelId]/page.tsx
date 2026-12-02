import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { GameScreen } from "@/components/game/game-screen";
import { PageTransition } from "@/components/page-transition";
import { getLevel, isUnlocked, LEVELS, toRoman } from "@/content/registry";
import { loadProgress } from "@/lib/progress";

export async function generateMetadata({ params }: PageProps<"/play/[levelId]">): Promise<Metadata> {
  const { levelId } = await params;
  const level = getLevel(levelId);
  return { title: level ? `Level ${toRoman(level.number)}` : "Lost in the woods" };
}

export default async function PlayPage({ params }: PageProps<"/play/[levelId]">) {
  const { levelId } = await params;
  const level = getLevel(levelId);
  if (!level) notFound();

  const { progress } = await loadProgress();
  const completed = new Set(Object.values(progress).filter((p) => p.completed).map((p) => p.levelId));
  if (!isUnlocked(level, completed)) redirect("/map");

  return (
    <PageTransition>
      <GameScreen
        key={level.id}
        target={{ kind: "level", id: level.id }}
        progress={progress[level.id] ?? null}
        awakened={LEVELS.filter((l) => completed.has(l.id)).map((l) => l.id)}
      />
    </PageTransition>
  );
}

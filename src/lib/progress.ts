import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { cookies } from "next/headers";

import { getLevel } from "@/content/registry";
import { starsFor, type SavedGame } from "@/game/engine";
import type { GameMode } from "@/game/types";

import { db } from "./db/client";
import { levelProgress, players, type LevelProgressRow } from "./db/schema";
import { isValidPlayerId, PLAYER_COOKIE } from "./player";
import type { CompletionResult, LevelProgress, ProgressMap } from "./progress-types";

export async function currentPlayerId(): Promise<string | null> {
  const id = (await cookies()).get(PLAYER_COOKIE)?.value;
  return isValidPlayerId(id) ? id : null;
}

function toProgress(row: LevelProgressRow): LevelProgress {
  return {
    levelId: row.levelId,
    completed: row.completed,
    bestStars: row.bestStars,
    bestTimeMs: row.bestTimeMs,
    fewestMistakes: row.fewestMistakes,
    fewestHints: row.fewestHints,
    timesCompleted: row.timesCompleted,
    savedGame: row.savedGame ?? null,
  };
}

/**
 * Loads all progress for the current player. Never throws: if the database
 * is unreachable the game still works, it just starts fresh.
 */
export async function loadProgress(): Promise<{ progress: ProgressMap; online: boolean }> {
  const playerId = await currentPlayerId();
  if (!playerId) return { progress: {}, online: true };
  try {
    const rows = await db.select().from(levelProgress).where(eq(levelProgress.playerId, playerId));
    return { progress: Object.fromEntries(rows.map((r) => [r.levelId, toProgress(r)])), online: true };
  } catch (error) {
    console.error("[progress] load failed", error);
    return { progress: {}, online: false };
  }
}

async function ensurePlayer(playerId: string) {
  await db
    .insert(players)
    .values({ id: playerId })
    .onConflictDoUpdate({ target: players.id, set: { lastSeenAt: sql`now()` } });
}

export async function saveGame(playerId: string, levelId: string, saved: SavedGame | null) {
  await ensurePlayer(playerId);
  await db
    .insert(levelProgress)
    .values({ playerId, levelId, savedGame: saved })
    .onConflictDoUpdate({
      target: [levelProgress.playerId, levelProgress.levelId],
      set: { savedGame: saved, updatedAt: sql`now()` },
    });
}

export async function recordCompletion(
  playerId: string,
  levelId: string,
  result: { timeMs: number; mistakes: number; hintsUsed: number; mode: GameMode },
): Promise<CompletionResult> {
  const stars = starsFor(result.mode, result.mistakes, result.hintsUsed);
  const guided = result.mode === "guided";
  await ensurePlayer(playerId);
  const [before] = await db
    .select()
    .from(levelProgress)
    .where(and(eq(levelProgress.playerId, playerId), eq(levelProgress.levelId, levelId)));

  await db
    .insert(levelProgress)
    .values({
      playerId,
      levelId,
      completed: true,
      bestStars: stars,
      bestTimeMs: result.timeMs,
      fewestMistakes: guided ? result.mistakes : null,
      fewestHints: result.hintsUsed,
      timesCompleted: 1,
      savedGame: null,
      firstCompletedAt: sql`now()`,
    })
    .onConflictDoUpdate({
      target: [levelProgress.playerId, levelProgress.levelId],
      set: {
        completed: true,
        bestStars: sql`greatest(${levelProgress.bestStars}, ${stars})`,
        bestTimeMs: sql`least(coalesce(${levelProgress.bestTimeMs}, ${result.timeMs}), ${result.timeMs})`,
        fewestMistakes: guided
          ? sql`least(coalesce(${levelProgress.fewestMistakes}, ${result.mistakes}), ${result.mistakes})`
          : sql`${levelProgress.fewestMistakes}`,
        fewestHints: sql`least(coalesce(${levelProgress.fewestHints}, ${result.hintsUsed}), ${result.hintsUsed})`,
        timesCompleted: sql`${levelProgress.timesCompleted} + 1`,
        savedGame: null,
        firstCompletedAt: sql`coalesce(${levelProgress.firstCompletedAt}, now())`,
        updatedAt: sql`now()`,
      },
    });

  const firstClear = !before?.completed;
  return {
    stars,
    firstClear,
    newBestStars: firstClear || stars > (before?.bestStars ?? 0),
    newBestTime: firstClear || before?.bestTimeMs == null || result.timeMs < before.bestTimeMs,
  };
}

export async function resetPlayer(playerId: string) {
  await db.delete(levelProgress).where(eq(levelProgress.playerId, playerId));
}

export function isKnownLevel(levelId: unknown): levelId is string {
  return typeof levelId === "string" && getLevel(levelId) !== undefined;
}

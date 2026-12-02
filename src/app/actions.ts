"use server";

import { revalidatePath } from "next/cache";

import { getLevel } from "@/content/registry";
import { decodeSnapshot, encodeSnapshot, type SavedGame } from "@/game/engine";
import type { GameMode } from "@/game/types";
import { currentPlayerId, isKnownLevel, recordCompletion, resetPlayer, saveGame } from "@/lib/progress";
import type { CompletionResult } from "@/lib/progress-types";

type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

/** Persists an in-progress board. Called (debounced) while playing. */
export async function saveGameAction(levelId: string, saved: SavedGame | null): Promise<ActionResult<null>> {
  const playerId = await currentPlayerId();
  if (!playerId || !isKnownLevel(levelId)) return { ok: false, error: "invalid request" };
  const level = getLevel(levelId)!;
  let clean: SavedGame | null = null;
  if (saved) {
    const snapshot = decodeSnapshot(level, saved);
    if (!snapshot) return { ok: false, error: "invalid board" };
    clean = encodeSnapshot(snapshot);
  }
  try {
    await saveGame(playerId, levelId, clean);
    return { ok: true, data: null };
  } catch (error) {
    console.error("[actions] saveGame failed", error);
    return { ok: false, error: "database unavailable" };
  }
}

/** Records a solved puzzle and returns stars / personal bests. */
export async function completeLevelAction(
  levelId: string,
  result: { timeMs: number; mistakes: number; hintsUsed: number; mode: GameMode },
): Promise<ActionResult<CompletionResult>> {
  const playerId = await currentPlayerId();
  if (!playerId || !isKnownLevel(levelId)) return { ok: false, error: "invalid request" };
  const timeMs = Math.round(Number(result?.timeMs));
  const mistakes = Math.round(Number(result?.mistakes));
  const hintsUsed = Math.round(Number(result?.hintsUsed));
  const mode: GameMode = result?.mode === "guided" ? "guided" : "classic";
  if (![timeMs, mistakes, hintsUsed].every((n) => Number.isFinite(n) && n >= 0)) {
    return { ok: false, error: "invalid result" };
  }
  try {
    const data = await recordCompletion(playerId, levelId, {
      timeMs: Math.min(timeMs, 2_000_000_000),
      mistakes: Math.min(mistakes, 999),
      hintsUsed: Math.min(hintsUsed, 999),
      mode,
    });
    revalidatePath("/", "layout");
    return { ok: true, data };
  } catch (error) {
    console.error("[actions] completeLevel failed", error);
    return { ok: false, error: "database unavailable" };
  }
}

export async function resetProgressAction(): Promise<ActionResult<null>> {
  const playerId = await currentPlayerId();
  if (!playerId) return { ok: false, error: "no player" };
  try {
    await resetPlayer(playerId);
    revalidatePath("/", "layout");
    return { ok: true, data: null };
  } catch (error) {
    console.error("[actions] reset failed", error);
    return { ok: false, error: "database unavailable" };
  }
}

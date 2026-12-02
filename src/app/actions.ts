"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";

import { AFFECTION } from "@/content/bonds";
import { withCharm } from "@/content/charms";
import { CLIENT_EVENTS, clearEvents, type StickerEvent } from "@/content/stickers";
import { dateKey, isPlayableDaily, parseDailyId } from "@/content/daily";
import { getLevel, getPanel, getPuzzle, LEVELS, type Puzzle } from "@/content/registry";
import { decodeSnapshot, encodeSnapshot, type SavedGame } from "@/game/engine";
import type { CharmEffect } from "@/game/charm";
import type { GameMode } from "@/game/types";
import { db } from "@/lib/db/client";
import { levelProgress } from "@/lib/db/schema";
import { isHttps, PLAYER_COOKIE, playerCookieOptions } from "@/lib/player";
import {
  checkStickers,
  currentPlayerId,
  dailyStanding,
  grantAffection,
  mergePlayerInto,
  petFamiliar,
  playerForRecoveryCode,
  recordCompletion,
  recoveryCodeFor,
  resetPlayer,
  saveGame,
} from "@/lib/progress";
import type { BondChange, CompletionResult } from "@/lib/progress-types";
import { formatRecoveryCode, normalizeRecoveryCode } from "@/lib/recovery";

type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

/** A puzzle a client may save or complete right now: any level or panel, and today's (or yesterday's) daily. */
function playablePuzzle(id: unknown): Puzzle | null {
  if (typeof id !== "string" || id.length > 80) return null;
  if (parseDailyId(id)) return isPlayableDaily(id) ? (getPuzzle(id) ?? null) : null;
  return getLevel(id) ?? getPanel(id) ?? null;
}

/** Resolves a charm id for a puzzle: null for none, "invalid" if it can't be used there. */
function resolveCharm(puzzle: Puzzle, charmId: unknown): { id: string; effect: CharmEffect } | null | "invalid" {
  if (charmId == null) return null;
  if (typeof charmId !== "string" || parseDailyId(puzzle.id)) return "invalid"; // no charms on the daily
  const familiar = getLevel(charmId);
  return familiar ? { id: familiar.id, effect: familiar.charm.effect } : "invalid";
}

/** Persists an in-progress board. Called (debounced) while playing. */
export async function saveGameAction(puzzleId: string, saved: SavedGame | null): Promise<ActionResult<null>> {
  const playerId = await currentPlayerId();
  const puzzle = playablePuzzle(puzzleId);
  if (!playerId || !puzzle) return { ok: false, error: "invalid request" };
  let clean: SavedGame | null = null;
  if (saved) {
    const charm = resolveCharm(puzzle, (saved as { charm?: unknown } | null)?.charm);
    if (charm === "invalid") return { ok: false, error: "invalid charm" };
    const snapshot = decodeSnapshot(withCharm(puzzle, charm?.effect ?? null), saved);
    if (!snapshot) return { ok: false, error: "invalid board" };
    clean = encodeSnapshot(snapshot);
  }
  try {
    await saveGame(playerId, puzzle.id, clean);
    return { ok: true, data: null };
  } catch (error) {
    console.error("[actions] saveGame failed", error);
    return { ok: false, error: "database unavailable" };
  }
}

/** Records a solved puzzle and returns stars / personal bests (and the daily standing). */
export async function completeLevelAction(
  puzzleId: string,
  result: {
    timeMs: number;
    mistakes: number;
    hintsUsed: number;
    mode: GameMode;
    charm?: string | null;
    /** The familiar keeping the player company, if any. */
    companion?: string | null;
    /** Player's local hour, for time-of-day stickers. */
    localHour?: number;
    heartsLeft?: number;
  },
): Promise<ActionResult<CompletionResult>> {
  const playerId = await currentPlayerId();
  const puzzle = playablePuzzle(puzzleId);
  if (!playerId || !puzzle) return { ok: false, error: "invalid request" };
  const timeMs = Math.round(Number(result?.timeMs));
  const mistakes = Math.round(Number(result?.mistakes));
  const hintsUsed = Math.round(Number(result?.hintsUsed));
  const mode: GameMode = result?.mode === "guided" ? "guided" : "classic";
  if (![timeMs, mistakes, hintsUsed].every((n) => Number.isFinite(n) && n >= 0)) {
    return { ok: false, error: "invalid result" };
  }
  const charm = resolveCharm(puzzle, result?.charm);
  if (charm === "invalid") return { ok: false, error: "invalid charm" };
  const daily = parseDailyId(puzzle.id) !== null;
  try {
    // Only awakened familiars can lend a charm or keep you company.
    const companionId = typeof result?.companion === "string" && getLevel(result.companion) ? result.companion : null;
    const helpers = [charm?.id, companionId].filter((id): id is string => Boolean(id));
    const awake = helpers.length ? await awakeAmong(playerId, helpers) : new Set<string>();
    if (charm && !awake.has(charm.id)) return { ok: false, error: "charm not awake" };
    const data = await recordCompletion(
      playerId,
      puzzle.id,
      {
        timeMs: Math.min(timeMs, 2_000_000_000),
        mistakes: Math.min(mistakes, 999),
        hintsUsed: Math.min(hintsUsed, 999),
        mode,
        charm: charm?.id ?? null,
      },
      { ranked: daily, hasTale: getLevel(puzzle.id) !== undefined },
    );
    if (daily) data.daily = (await dailyStanding(playerId, puzzle.id, dateKey())) ?? undefined;

    // Fondness: its own puzzle, the charm that helped, the companion who watched.
    const level = getLevel(puzzle.id);
    data.bonds = await grantAffection(playerId, [
      ...(level ? [{ familiarId: level.id, amount: AFFECTION.ownClear }] : []),
      ...(charm ? [{ familiarId: charm.id, amount: AFFECTION.charmClear }] : []),
      ...(companionId && awake.has(companionId) ? [{ familiarId: companionId, amount: AFFECTION.companionClear }] : []),
    ]);
    const hour = Math.round(Number(result?.localHour));
    data.stickers = await checkStickers(
      playerId,
      clearEvents({
        localHour: Number.isFinite(hour) ? hour : -1,
        timeMs,
        hintsUsed,
        charmed: Boolean(charm),
        guided: mode === "guided",
        heartsLeft: Math.round(Number(result?.heartsLeft ?? -1)),
        width: puzzle.width,
        height: puzzle.height,
      }),
    );
    revalidatePath("/", "layout");
    return { ok: true, data };
  } catch (error) {
    console.error("[actions] completeLevel failed", error);
    return { ok: false, error: "database unavailable" };
  }
}

async function awakeAmong(playerId: string, ids: string[]): Promise<Set<string>> {
  const rows = await db
    .select({ id: levelProgress.levelId })
    .from(levelProgress)
    .where(and(eq(levelProgress.playerId, playerId), eq(levelProgress.completed, true), inArray(levelProgress.levelId, ids)));
  return new Set(rows.map((r) => r.id));
}

/** Pets (batched by the Grimoire). The first pet of the day adds affection. */
export async function petAction(familiarId: string, count: number): Promise<ActionResult<{ bond: BondChange; stickers: string[] }>> {
  const playerId = await currentPlayerId();
  const n = Math.round(Number(count));
  if (!playerId || typeof familiarId !== "string" || !getLevel(familiarId) || !Number.isFinite(n) || n < 1) return { ok: false, error: "invalid request" };
  try {
    if (!(await awakeAmong(playerId, [familiarId])).has(familiarId)) return { ok: false, error: "still asleep" };
    const bond = await petFamiliar(playerId, familiarId, Math.min(n, 30));
    const stickers = await checkStickers(playerId);
    return { ok: true, data: { bond, stickers } };
  } catch (error) {
    console.error("[actions] pet failed", error);
    return { ok: false, error: "database unavailable" };
  }
}

/** Stickers earned in the browser (making a postcard, changing your look). */
export async function stickerAction(event: StickerEvent): Promise<ActionResult<{ stickers: string[] }>> {
  const playerId = await currentPlayerId();
  if (!playerId || !CLIENT_EVENTS.includes(event)) return { ok: false, error: "invalid request" };
  try {
    return { ok: true, data: { stickers: await checkStickers(playerId, [event]) } };
  } catch (error) {
    console.error("[actions] sticker failed", error);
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

/* ── Progress backup ─────────────────────────────────────────────── */

/** This device's recovery code (created on first request). */
export async function recoveryCodeAction(): Promise<ActionResult<{ code: string }>> {
  const playerId = await currentPlayerId();
  if (!playerId) return { ok: false, error: "no player" };
  try {
    return { ok: true, data: { code: formatRecoveryCode(await recoveryCodeFor(playerId)) } };
  } catch (error) {
    console.error("[actions] recovery code failed", error);
    return { ok: false, error: "The archive is unreachable right now. Try again in a moment." };
  }
}

/**
 * Switches this device to the player behind a recovery code. Anything this
 * device had already solved is merged in (best stars and times win).
 */
export async function restoreProgressAction(input: string): Promise<ActionResult<{ awake: number }>> {
  const code = typeof input === "string" ? normalizeRecoveryCode(input) : null;
  if (!code) return { ok: false, error: "That doesn't look like a recovery code. It has 16 letters and numbers." };
  try {
    const target = await playerForRecoveryCode(code);
    if (!target) return { ok: false, error: "No progress was found for that code. Check it and try again." };
    const current = await currentPlayerId();
    if (current === target) return { ok: false, error: "This device already uses that code." };
    if (current) await mergePlayerInto(current, target);

    const h = await headers();
    const secure = isHttps(h.get("x-forwarded-proto"), h.get("origin")?.split("//")[0] ?? "http:");
    (await cookies()).set(PLAYER_COOKIE, target, playerCookieOptions(secure));

    const rows = await db
      .select({ levelId: levelProgress.levelId, completed: levelProgress.completed })
      .from(levelProgress)
      .where(eq(levelProgress.playerId, target));
    const ids = new Set(LEVELS.map((l) => l.id));
    revalidatePath("/", "layout");
    return { ok: true, data: { awake: rows.filter((r) => r.completed && ids.has(r.levelId)).length } };
  } catch (error) {
    console.error("[actions] restore failed", error);
    return { ok: false, error: "The archive is unreachable right now. Try again in a moment." };
  }
}

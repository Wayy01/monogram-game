import "server-only";

import { and, eq, isNotNull, isNull, like, sql } from "drizzle-orm";
import { cookies } from "next/headers";

import { AFFECTION, heartsFor, type BondMap } from "@/content/bonds";
import { DAILY_PREFIX, dailyStreak, dateKey, HINT_PENALTY_MS, parseDailyId } from "@/content/daily";
import { computeStats, type PlayerStats } from "@/content/stats";
import { stickersEarned, type StickerEvent } from "@/content/stickers";
import { starsFor, type SavedGame } from "@/game/engine";
import type { GameMode } from "@/game/types";

import { db } from "./db/client";
import { familiarBonds, levelProgress, players, playerStickers, type LevelProgressRow } from "./db/schema";
import { isValidPlayerId, PLAYER_COOKIE } from "./player";
import type { BondChange, CompletionResult, DailyStanding, LevelProgress, ProgressMap } from "./progress-types";
import { generateRecoveryCode } from "./recovery";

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
    charmId: row.charmId ?? null,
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
  puzzleId: string,
  result: { timeMs: number; mistakes: number; hintsUsed: number; mode: GameMode; charm: string | null },
  opts: { ranked?: boolean; hasTale?: boolean } = {},
): Promise<CompletionResult> {
  const charmed = result.charm !== null;
  const stars = charmed ? 0 : starsFor(result.mode, result.mistakes, result.hintsUsed);
  const guided = result.mode === "guided";
  await ensurePlayer(playerId);
  const [before] = await db
    .select()
    .from(levelProgress)
    .where(and(eq(levelProgress.playerId, playerId), eq(levelProgress.levelId, puzzleId)));
  // A ranked (daily) result is fixed by the first clear; replays can't climb the leaderboard.
  const frozen = Boolean(opts.ranked && before?.completed);
  const key = [levelProgress.playerId, levelProgress.levelId];

  if (charmed) {
    // Charmed clears wake the familiar and unlock what's next, but set no stars or records.
    await db
      .insert(levelProgress)
      .values({ playerId, levelId: puzzleId, completed: true, timesCompleted: 1, savedGame: null, charmId: result.charm, firstCompletedAt: sql`now()` })
      .onConflictDoUpdate({
        target: key,
        set: {
          completed: true,
          timesCompleted: sql`${levelProgress.timesCompleted} + 1`,
          savedGame: null,
          charmId: result.charm,
          firstCompletedAt: sql`coalesce(${levelProgress.firstCompletedAt}, now())`,
          updatedAt: sql`now()`,
        },
      });
  } else if (frozen) {
    await db
      .update(levelProgress)
      .set({ timesCompleted: sql`${levelProgress.timesCompleted} + 1`, savedGame: null, updatedAt: sql`now()` })
      .where(and(eq(levelProgress.playerId, playerId), eq(levelProgress.levelId, puzzleId)));
  } else {
    await db
      .insert(levelProgress)
      .values({
        playerId,
        levelId: puzzleId,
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
        target: key,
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
  }

  const firstClear = !before?.completed;
  const prevStars = before?.bestStars ?? 0;
  const counts = !charmed && !frozen;
  return {
    stars,
    charmed,
    firstClear,
    newBestStars: counts && (firstClear || stars > prevStars),
    newBestTime: counts && (firstClear || before?.bestTimeMs == null || result.timeMs < before.bestTimeMs),
    taleUnlocked: Boolean(opts.hasTale) && counts && stars === 3 && prevStars < 3,
  };
}

/* ── Daily inkblot ───────────────────────────────────────────────── */

async function solvedDailyKeys(playerId: string): Promise<Set<string>> {
  const rows = await db
    .select({ levelId: levelProgress.levelId })
    .from(levelProgress)
    .where(and(eq(levelProgress.playerId, playerId), eq(levelProgress.completed, true), like(levelProgress.levelId, `${DAILY_PREFIX}%`)));
  return new Set(rows.map((r) => parseDailyId(r.levelId)).filter((k): k is string => k !== null));
}

/** Rank among everyone who solved this daily (time + hint penalty), plus the player's streak. */
export async function dailyStanding(playerId: string, puzzleId: string, today: string): Promise<DailyStanding | null> {
  const score = sql<string>`(${levelProgress.bestTimeMs}::bigint + coalesce(${levelProgress.fewestHints}, 0) * ${HINT_PENALTY_MS})`;
  const solved = and(eq(levelProgress.levelId, puzzleId), eq(levelProgress.completed, true), isNotNull(levelProgress.bestTimeMs));
  const [me] = await db
    .select({ score })
    .from(levelProgress)
    .where(and(solved, eq(levelProgress.playerId, playerId)));
  if (!me) return null;
  const mine = Number(me.score);
  const [all] = await db
    .select({
      solvers: sql<string>`count(*)`,
      ahead: sql<string>`count(*) filter (where ${score} < ${mine})`,
      best: sql<string>`min(${score})`,
    })
    .from(levelProgress)
    .where(solved);
  return {
    rank: Number(all?.ahead ?? 0) + 1,
    solvers: Number(all?.solvers ?? 1),
    scoreMs: mine,
    bestScoreMs: Number(all?.best ?? mine),
    streak: dailyStreak(await solvedDailyKeys(playerId), today),
  };
}

/* ── Recovery codes ──────────────────────────────────────────────── */

const isUniqueViolation = (e: unknown) => {
  const err = e as { code?: string; cause?: { code?: string } } | null;
  return err?.code === "23505" || err?.cause?.code === "23505";
};

/** The player's recovery code, created on first request. */
export async function recoveryCodeFor(playerId: string): Promise<string> {
  await ensurePlayer(playerId);
  for (let attempt = 0; attempt < 5; attempt++) {
    const [row] = await db.select({ code: players.recoveryCode }).from(players).where(eq(players.id, playerId));
    if (row?.code) return row.code;
    try {
      const updated = await db
        .update(players)
        .set({ recoveryCode: generateRecoveryCode() })
        .where(and(eq(players.id, playerId), isNull(players.recoveryCode)))
        .returning({ code: players.recoveryCode });
      if (updated[0]?.code) return updated[0].code;
    } catch (error) {
      if (!isUniqueViolation(error)) throw error; // astronomically unlikely clash: try another code
    }
  }
  throw new Error("could not create a recovery code");
}

export async function playerForRecoveryCode(code: string): Promise<string | null> {
  const [row] = await db.select({ id: players.id }).from(players).where(eq(players.recoveryCode, code));
  return row?.id ?? null;
}

/**
 * Moves everything from one player into another, keeping the best of both
 * (stars, times, completions), then deletes the source player. Used when a
 * device restores progress with a recovery code.
 */
export async function mergePlayerInto(fromId: string, intoId: string) {
  await db.transaction(async (tx) => {
    await tx.execute(sql`
      insert into level_progress as lp (player_id, level_id, completed, best_stars, best_time_ms, fewest_mistakes,
        fewest_hints, times_completed, saved_game, charm_id, first_completed_at, updated_at)
      select ${intoId}, level_id, completed, best_stars, best_time_ms, fewest_mistakes,
        fewest_hints, times_completed, saved_game, charm_id, first_completed_at, updated_at
      from level_progress where player_id = ${fromId}
      on conflict (player_id, level_id) do update set
        completed = lp.completed or excluded.completed,
        best_stars = greatest(lp.best_stars, excluded.best_stars),
        best_time_ms = least(lp.best_time_ms, excluded.best_time_ms),
        fewest_mistakes = least(lp.fewest_mistakes, excluded.fewest_mistakes),
        fewest_hints = least(lp.fewest_hints, excluded.fewest_hints),
        times_completed = lp.times_completed + excluded.times_completed,
        saved_game = case when excluded.updated_at > lp.updated_at
          then coalesce(excluded.saved_game, lp.saved_game) else coalesce(lp.saved_game, excluded.saved_game) end,
        charm_id = coalesce(lp.charm_id, excluded.charm_id),
        first_completed_at = least(lp.first_completed_at, excluded.first_completed_at),
        updated_at = greatest(lp.updated_at, excluded.updated_at)
    `);
    await tx.execute(sql`
      insert into familiar_bonds as fb (player_id, familiar_id, affection, pets, last_pet_on, updated_at)
      select ${intoId}, familiar_id, affection, pets, last_pet_on, updated_at from familiar_bonds where player_id = ${fromId}
      on conflict (player_id, familiar_id) do update set
        affection = fb.affection + excluded.affection,
        pets = fb.pets + excluded.pets,
        last_pet_on = greatest(fb.last_pet_on, excluded.last_pet_on),
        updated_at = greatest(fb.updated_at, excluded.updated_at)
    `);
    await tx.execute(sql`
      insert into player_stickers (player_id, sticker_id, earned_at)
      select ${intoId}, sticker_id, earned_at from player_stickers where player_id = ${fromId}
      on conflict (player_id, sticker_id) do nothing
    `);
    await tx.delete(players).where(eq(players.id, fromId));
    await tx.update(players).set({ lastSeenAt: sql`now()` }).where(eq(players.id, intoId));
  });
}

export async function resetPlayer(playerId: string) {
  await db.transaction(async (tx) => {
    await tx.delete(levelProgress).where(eq(levelProgress.playerId, playerId));
    await tx.delete(familiarBonds).where(eq(familiarBonds.playerId, playerId));
    await tx.delete(playerStickers).where(eq(playerStickers.playerId, playerId));
  });
}

/* ── Bonds, stickers, stats ──────────────────────────────────────── */

export async function loadBonds(playerId: string): Promise<BondMap> {
  const rows = await db.select().from(familiarBonds).where(eq(familiarBonds.playerId, playerId));
  return Object.fromEntries(rows.map((r) => [r.familiarId, { affection: r.affection, pets: r.pets }]));
}

export async function loadStickers(playerId: string): Promise<string[]> {
  const rows = await db.select({ id: playerStickers.stickerId }).from(playerStickers).where(eq(playerStickers.playerId, playerId));
  return rows.map((r) => r.id);
}

/**
 * Progress plus bonds and stickers, for pages that show them (Grimoire,
 * Studio). Never throws, like `loadProgress`.
 */
export async function loadPlayer(): Promise<{ progress: ProgressMap; bonds: BondMap; stickers: string[]; stats: PlayerStats; online: boolean }> {
  const { progress, online } = await loadProgress();
  const playerId = await currentPlayerId();
  let bonds: BondMap = {};
  let stickers: string[] = [];
  if (playerId && online) {
    try {
      [bonds, stickers] = await Promise.all([loadBonds(playerId), loadStickers(playerId)]);
    } catch (error) {
      console.error("[progress] bonds/stickers load failed", error);
    }
  }
  return { progress, bonds, stickers, stats: computeStats(progress, bonds, stickers.length, dateKey()), online };
}

/** Adds affection to familiars (amounts for the same familiar add up). */
export async function grantAffection(playerId: string, grants: { familiarId: string; amount: number }[]): Promise<BondChange[]> {
  const totals = new Map<string, number>();
  for (const g of grants) if (g.amount > 0) totals.set(g.familiarId, (totals.get(g.familiarId) ?? 0) + g.amount);
  const changes: BondChange[] = [];
  for (const [familiarId, amount] of totals) {
    const [row] = await db
      .insert(familiarBonds)
      .values({ playerId, familiarId, affection: amount })
      .onConflictDoUpdate({
        target: [familiarBonds.playerId, familiarBonds.familiarId],
        set: { affection: sql`${familiarBonds.affection} + ${amount}`, updatedAt: sql`now()` },
      })
      .returning({ affection: familiarBonds.affection });
    const affection = row?.affection ?? amount;
    changes.push({ familiarId, affection, hearts: heartsFor(affection), gained: amount, heartUp: heartsFor(affection) > heartsFor(affection - amount) });
  }
  return changes;
}

/**
 * Records pets. Every pet counts towards totals; only the first pet of the
 * (UTC) day adds affection.
 */
export async function petFamiliar(playerId: string, familiarId: string, count: number): Promise<BondChange> {
  const today = dateKey();
  const [before] = await db
    .select({ lastPetOn: familiarBonds.lastPetOn })
    .from(familiarBonds)
    .where(and(eq(familiarBonds.playerId, playerId), eq(familiarBonds.familiarId, familiarId)));
  const gained = before?.lastPetOn === today ? 0 : AFFECTION.dailyPet;
  const [row] = await db
    .insert(familiarBonds)
    .values({ playerId, familiarId, affection: gained, pets: count, lastPetOn: today })
    .onConflictDoUpdate({
      target: [familiarBonds.playerId, familiarBonds.familiarId],
      set: {
        affection: sql`${familiarBonds.affection} + ${gained}`,
        pets: sql`${familiarBonds.pets} + ${count}`,
        lastPetOn: today,
        updatedAt: sql`now()`,
      },
    })
    .returning({ affection: familiarBonds.affection });
  const affection = row?.affection ?? gained;
  return { familiarId, affection, hearts: heartsFor(affection), gained, heartUp: heartsFor(affection) > heartsFor(affection - gained) };
}

/** Awards stickers, returning only the ones that are new. */
export async function awardStickers(playerId: string, ids: readonly string[]): Promise<string[]> {
  if (!ids.length) return [];
  const rows = await db
    .insert(playerStickers)
    .values(ids.map((stickerId) => ({ playerId, stickerId })))
    .onConflictDoNothing()
    .returning({ id: playerStickers.stickerId });
  return rows.map((r) => r.id);
}

/** Re-checks every goal sticker (plus any events that just happened) and awards the new ones. */
export async function checkStickers(playerId: string, events: readonly StickerEvent[] = []): Promise<string[]> {
  const [rows, bonds, owned] = await Promise.all([
    db.select().from(levelProgress).where(eq(levelProgress.playerId, playerId)),
    loadBonds(playerId),
    loadStickers(playerId),
  ]);
  const progress = Object.fromEntries(rows.map((r) => [r.levelId, toProgress(r)]));
  const stats = computeStats(progress, bonds, owned.length, dateKey());
  const have = new Set(owned);
  return awardStickers(
    playerId,
    stickersEarned(stats, events).filter((id) => !have.has(id)),
  );
}

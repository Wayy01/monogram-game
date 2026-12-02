import { sql } from "drizzle-orm";
import { boolean, check, date, index, integer, jsonb, pgTable, primaryKey, smallint, text, timestamp, uuid } from "drizzle-orm/pg-core";

import type { SavedGame } from "@/game/engine";

/**
 * Anonymous players. Identified by an httpOnly cookie set in `src/proxy.ts`.
 */
export const players = pgTable("players", {
  id: uuid().primaryKey(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  lastSeenAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  /**
   * Recovery code (normalised, no dashes) that restores this player on
   * another device. Created on first request in Settings → Backup. Stored in
   * plain text on purpose: it grants exactly what the player-id cookie
   * already grants, and players need to be able to see it again.
   */
  recoveryCode: text().unique(),
});

/**
 * One row per (player, puzzle). Puzzle content lives in code; only progress
 * is stored here, keyed by the puzzle's stable id: a level slug
 * (`src/content/levels`), a manga panel (`pg-<page>-<n>`) or a daily
 * inkblot (`daily-YYYY-MM-DD`).
 */
export const levelProgress = pgTable(
  "level_progress",
  {
    playerId: uuid()
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    levelId: text().notNull(),
    completed: boolean().notNull().default(false),
    bestStars: smallint().notNull().default(0),
    bestTimeMs: integer(),
    fewestMistakes: smallint(),
    fewestHints: smallint(),
    timesCompleted: integer().notNull().default(0),
    /** In-progress board, cleared when the level is completed. */
    savedGame: jsonb().$type<SavedGame>(),
    /** Familiar whose charm helped the latest charmed clear (shown as a seal while there are no stars). */
    charmId: text(),
    firstCompletedAt: timestamp({ withTimezone: true }),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.playerId, t.levelId] }),
    index("level_progress_level_idx").on(t.levelId),
    check("level_progress_stars_range", sql`${t.bestStars} between 0 and 3`),
  ],
);

export type LevelProgressRow = typeof levelProgress.$inferSelect;

/**
 * How fond each familiar is of the player. Affection grows when its puzzle is
 * solved, its charm helps, it keeps the player company, or it gets its first
 * pet of the day; hearts (0–5) are derived from it in `src/content/bonds.ts`.
 */
export const familiarBonds = pgTable(
  "familiar_bonds",
  {
    playerId: uuid()
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    familiarId: text().notNull(),
    affection: integer().notNull().default(0),
    /** Every pet ever given (affection only counts the first one each day). */
    pets: integer().notNull().default(0),
    lastPetOn: date({ mode: "string" }),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.playerId, t.familiarId] })],
);

/** Stickers earned (definitions live in `src/content/stickers.ts`). */
export const playerStickers = pgTable(
  "player_stickers",
  {
    playerId: uuid()
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    stickerId: text().notNull(),
    earnedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.playerId, t.stickerId] })],
);

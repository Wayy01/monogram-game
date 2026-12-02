import { sql } from "drizzle-orm";
import { boolean, check, index, integer, jsonb, pgTable, primaryKey, smallint, text, timestamp, uuid } from "drizzle-orm/pg-core";

import type { SavedGame } from "@/game/engine";

/**
 * Anonymous players. Identified by an httpOnly cookie set in `src/proxy.ts`.
 */
export const players = pgTable("players", {
  id: uuid().primaryKey(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  lastSeenAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/**
 * One row per (player, level). Level content lives in code
 * (`src/content/levels`); only progress is stored here, keyed by the level's
 * stable `id` slug.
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

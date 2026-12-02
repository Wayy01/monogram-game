import { generateInkblot, hashString, prng } from "@/game/inkblot";

import { buildPuzzle, type Puzzle } from "./puzzle";
import type { Difficulty } from "./types";

/**
 * The daily inkblot: one generated, uniquely solvable picture per UTC day,
 * the same for every player. Days are keyed "YYYY-MM-DD" (UTC) and stored as
 * `daily-YYYY-MM-DD` in level_progress, like any other puzzle.
 *
 * Size follows the week, like a newspaper crossword: Mon–Tue 10×10,
 * Wed–Fri 15×15, Sat–Sun 20×20.
 */

export const DAILY_PREFIX = "daily-";
/** Inkblot No.1. */
export const DAILY_EPOCH = "2026-12-01";
/** Each hint adds this much to your daily time on the leaderboard. */
export const HINT_PENALTY_MS = 30_000;

export const INKBLOT_PALETTE: Readonly<Record<string, string>> = { ".": "paper", k: "ink", t: "tone", r: "red" };

const DAY_MS = 86_400_000;
const KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function dateKey(at: Date = new Date()): string {
  return at.toISOString().slice(0, 10);
}

function keyToTime(key: string): number | null {
  const m = KEY_RE.exec(key);
  if (!m) return null;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return dateKey(new Date(t)) === key ? t : null;
}

export function shiftKey(key: string, days: number): string {
  return dateKey(new Date(keyToTime(key)! + days * DAY_MS));
}

export function dailyId(key: string): string {
  return `${DAILY_PREFIX}${key}`;
}

/** The date key of a daily id, or null when it is not a well-formed daily id. */
export function parseDailyId(id: string): string | null {
  if (!id.startsWith(DAILY_PREFIX)) return null;
  const key = id.slice(DAILY_PREFIX.length);
  return keyToTime(key) !== null && key >= DAILY_EPOCH ? key : null;
}

/**
 * Today's daily can be played, and yesterday's too (so a puzzle started just
 * before midnight UTC can still be finished and saved).
 */
export function isPlayableDaily(id: string, now: Date = new Date()): boolean {
  const key = parseDailyId(id);
  const today = dateKey(now);
  return key !== null && (key === today || key === shiftKey(today, -1));
}

export function dailyNumber(key: string): number {
  return Math.round((keyToTime(key)! - keyToTime(DAILY_EPOCH)!) / DAY_MS) + 1;
}

export function dailySize(key: string): 10 | 15 | 20 {
  const weekday = new Date(keyToTime(key)!).getUTCDay(); // 0 Sun … 6 Sat
  if (weekday === 1 || weekday === 2) return 10;
  if (weekday === 0 || weekday === 6) return 20;
  return 15;
}

const ADJECTIVES = [
  "Drowsy", "Hungry", "Lost", "Whispering", "Upside-down", "Patient", "Sneezing", "Laughing", "Midnight", "Paper",
  "Wandering", "Shy", "Grumbling", "Sleepless", "Borrowed", "Tangled", "Humming", "Melting", "Polite", "Forgotten",
  "Spinning", "Sulking", "Hollow", "Bashful", "Restless", "Velvet", "Crooked", "Dancing", "Quiet", "Lantern-eyed",
];
const NOUNS = [
  "Moth", "Lantern", "Teapot", "Crow", "Mask", "Butterfly", "Bell", "Mountain", "Beetle", "Kettle",
  "Tortoise", "Umbrella", "Fox", "Gate", "Crab", "Owl", "Crown", "Spider", "Peach", "Bat",
  "Shrine", "Jellyfish", "Dragon", "Sandal", "Heron", "Comet", "Pine", "Oni", "Rabbit", "Inkwell",
];

/** "What do you see?" A whimsical, deterministic title for the day's blot. */
export function dailyName(key: string): string {
  const rand = prng(hashString(`name:${key}`));
  const a = ADJECTIVES[Math.floor(rand() * ADJECTIVES.length)]!;
  const n = NOUNS[Math.floor(rand() * NOUNS.length)]!;
  return `The ${a} ${n}`;
}

export interface DailyPuzzle extends Puzzle {
  dateKey: string;
  /** Inkblot No.N, counted from `DAILY_EPOCH`. */
  number: number;
  name: string;
}

const DIFFICULTY: Record<10 | 15 | 20, Difficulty> = { 10: 2, 15: 3, 20: 4 };
const cache = new Map<string, DailyPuzzle>();

/**
 * Builds the daily for a date. Generating is deterministic, so passing `art`
 * (already generated on the server) only skips the work.
 */
export function buildDaily(key: string, art?: readonly string[]): DailyPuzzle {
  const cached = cache.get(key);
  if (cached) return cached;
  const size = dailySize(key);
  const puzzle = buildPuzzle({
    id: dailyId(key),
    art: art ?? generateInkblot(hashString(`inkblot:${key}`), size).art,
    palette: INKBLOT_PALETTE,
    difficulty: DIFFICULTY[size],
  });
  const daily: DailyPuzzle = { ...puzzle, dateKey: key, number: dailyNumber(key), name: dailyName(key) };
  if (cache.size > 8) cache.delete(cache.keys().next().value!);
  cache.set(key, daily);
  return daily;
}

/**
 * Consecutive days solved, counting back from today, or from yesterday when
 * today's blot isn't solved yet (the streak is still alive until midnight UTC).
 */
export function dailyStreak(solved: ReadonlySet<string>, today: string): number {
  let key = solved.has(today) ? today : shiftKey(today, -1);
  let n = 0;
  while (solved.has(key)) {
    n++;
    key = shiftKey(key, -1);
  }
  return n;
}

export function msUntilNextDaily(now: Date = new Date()): number {
  return keyToTime(shiftKey(dateKey(now), 1))! - now.getTime();
}

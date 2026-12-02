import { CHAPTERS } from "./chapters";
import { goalMet, type PlayerStats, type StatGoal } from "./stats";

/**
 * The sticker book. Most stickers are earned by reaching a goal (checked
 * after every clear and pet); event stickers are earned by doing something
 * at a particular moment. Ids are permanent database keys.
 */
export type StickerEvent = "night-owl" | "early-bird" | "quick-brush" | "steady-hand" | "comeback" | "pen-pal" | "new-look";

export interface Sticker {
  id: string;
  name: string;
  /** How to earn it (shown on locked stickers too). */
  hint: string;
  glyph: string;
  shape: "circle" | "burst" | "scallop" | "tag";
  red?: boolean;
  goal?: StatGoal;
  event?: StickerEvent;
}

export const STICKERS: readonly Sticker[] = [
  { id: "first-light", name: "First Light", hint: "Wake your first familiar.", glyph: "✦", shape: "burst", goal: { stat: "awake", at: 1 } },
  { id: "triple-star", name: "Triple Star", hint: "Earn 3 stars on any puzzle.", glyph: "★", shape: "circle", red: true, goal: { stat: "tripleStars", at: 1 } },
  { id: "chapter-closer", name: "Chapter Closer", hint: "Wake every familiar in a chapter.", glyph: "❦", shape: "scallop", goal: { stat: "chaptersDone", at: 1 } },
  { id: "page-turner", name: "Page Turner", hint: "Ink every panel of a manga page.", glyph: "▦", shape: "tag", goal: { stat: "pagesDone", at: 1 } },
  { id: "blot-spotter", name: "Blot Spotter", hint: "Solve a daily inkblot.", glyph: "◐", shape: "circle", goal: { stat: "dailies", at: 1 } },
  { id: "charmed", name: "Charmed, I'm Sure", hint: "Clear a puzzle with a charm's help.", glyph: "❀", shape: "scallop", red: true, goal: { stat: "charmClears", at: 1 } },
  { id: "gentle-hands", name: "Gentle Hands", hint: "Pet familiars 25 times.", glyph: "✿", shape: "circle", goal: { stat: "pets", at: 25 } },
  { id: "tale-spinner", name: "Tale Spinner", hint: "Unlock 5 tales.", glyph: "✎", shape: "tag", red: true, goal: { stat: "tales", at: 5 } },
  { id: "star-gazer", name: "Star Gazer", hint: "Collect 30 stars.", glyph: "✸", shape: "burst", red: true, goal: { stat: "stars", at: 30 } },
  { id: "best-friends", name: "Best Friends", hint: "Fill all five hearts of one familiar.", glyph: "♥", shape: "circle", red: true, goal: { stat: "maxHearts", at: 5 } },
  { id: "seven-suns", name: "Seven Suns", hint: "Solve the daily inkblot 7 days in a row.", glyph: "☀", shape: "burst", goal: { stat: "bestStreak", at: 7 } },
  { id: "grand-tour", name: "Grand Tour", hint: "Wake every familiar in every chapter.", glyph: "◆", shape: "scallop", red: true, goal: { stat: "chaptersDone", at: CHAPTERS.length } },
  { id: "night-owl", name: "Night Owl", hint: "Solve something between midnight and 5 a.m.", glyph: "☾", shape: "circle", event: "night-owl" },
  { id: "early-bird", name: "Early Bird", hint: "Solve something between 5 and 8 a.m.", glyph: "☼", shape: "burst", red: true, event: "early-bird" },
  { id: "quick-brush", name: "Quick Brush", hint: "Solve a 15×15 or bigger in under 2 minutes, without a charm.", glyph: "ϟ", shape: "tag", event: "quick-brush" },
  { id: "steady-hand", name: "Steady Hand", hint: "Solve a 25×25 or bigger without hints or a charm.", glyph: "◎", shape: "circle", red: true, event: "steady-hand" },
  { id: "comeback", name: "Comeback", hint: "Win in Guided mode with one heart left.", glyph: "♡", shape: "scallop", event: "comeback" },
  { id: "pen-pal", name: "Pen Pal", hint: "Make a postcard.", glyph: "✉", shape: "tag", event: "pen-pal" },
  { id: "new-look", name: "New Look", hint: "Change your look in the Studio.", glyph: "✐", shape: "burst", event: "new-look" },
];

const byId = new Map(STICKERS.map((s) => [s.id, s]));

export function getSticker(id: string): Sticker | undefined {
  return byId.get(id);
}

/** Event stickers a browser may award directly (everything else is decided on the server). */
export const CLIENT_EVENTS: readonly StickerEvent[] = ["pen-pal", "new-look"];

/** What a clear looked like, for event stickers. */
export interface ClearContext {
  /** Player's local hour (0–23). */
  localHour: number;
  timeMs: number;
  hintsUsed: number;
  charmed: boolean;
  guided: boolean;
  heartsLeft: number;
  width: number;
  height: number;
}

export function clearEvents(c: ClearContext): StickerEvent[] {
  const events: StickerEvent[] = [];
  const size = Math.min(c.width, c.height);
  if (c.localHour >= 0 && c.localHour < 5) events.push("night-owl");
  if (c.localHour >= 5 && c.localHour < 8) events.push("early-bird");
  if (!c.charmed && size >= 15 && c.timeMs < 120_000) events.push("quick-brush");
  if (!c.charmed && size >= 25 && c.hintsUsed === 0) events.push("steady-hand");
  if (c.guided && c.heartsLeft === 1) events.push("comeback");
  return events;
}

/** Every sticker earned by these stats and events, earned before or not. */
export function stickersEarned(stats: PlayerStats, events: readonly StickerEvent[] = []): string[] {
  return STICKERS.filter((s) => (s.goal ? goalMet(s.goal, stats) : s.event ? events.includes(s.event) : false)).map((s) => s.id);
}

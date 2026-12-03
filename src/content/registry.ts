import { BLANK } from "@/game/art";
import { maskOf, smoothPath } from "@/game/trace";

import { CHAPTERS } from "./chapters";
import { CHARMS, type Charm } from "./charms";
import { buildDaily, parseDailyId } from "./daily";
import { ELEMENTS, type ElementStyle } from "./elements";
import { paletteLayer } from "./ink";
import { LEVEL_DEFINITIONS } from "./levels";
import { PAGE_DEFINITIONS } from "./pages";
import { buildPuzzle, type Puzzle } from "./puzzle";
import type { ChapterDefinition, LevelDefinition, MangaPageDefinition, PanelDefinition } from "./types";

export { DEFAULT_HEARTS, DEFAULT_HINTS, type Puzzle } from "./puzzle";

/** A level definition enriched with everything derived from its art. */
export interface Level extends Omit<LevelDefinition, "hearts" | "hints" | "palette">, Puzzle {
  /** 1-based position in the journey. */
  number: number;
  elementStyle: ElementStyle;
  /** What this familiar does when taken into another puzzle as a charm. */
  charm: Charm;
}

function build(def: LevelDefinition, index: number): Level {
  return {
    ...buildPuzzle(def),
    number: index + 1,
    elementStyle: ELEMENTS[def.element],
    charm: CHARMS[def.element],
  };
}

export const LEVELS: readonly Level[] = LEVEL_DEFINITIONS.map(build);

const byId = new Map(LEVELS.map((l) => [l.id, l]));

export function getLevel(id: string): Level | undefined {
  return byId.get(id);
}

export function getNextLevel(id: string): Level | undefined {
  const level = byId.get(id);
  return level ? LEVELS[level.number] : undefined;
}

export function getChapter(id: string): ChapterDefinition | undefined {
  return CHAPTERS.find((c) => c.id === id);
}

/** Chapters in map order, each with its levels. Empty chapters are skipped. */
export function chaptersWithLevels(): { chapter: ChapterDefinition; levels: Level[] }[] {
  return CHAPTERS.map((chapter) => ({ chapter, levels: LEVELS.filter((l) => l.chapter === chapter.id) })).filter(
    (c) => c.levels.length > 0,
  );
}

/**
 * Every level, chapter and finale page is open from the start: players can
 * jump to any puzzle they like. Set to `false` to bring back the classic
 * journey (level n opens when level n − 1 is solved, a finale page when its
 * chapter is awake).
 */
export const EVERYTHING_UNLOCKED = true;

/** A level is playable when everything is unlocked, it is the first one, or the previous one is completed. */
export function isUnlocked(level: Level, completed: ReadonlySet<string>): boolean {
  if (EVERYTHING_UNLOCKED || level.number === 1) return true;
  const prev = LEVELS[level.number - 2];
  return prev ? completed.has(prev.id) : true;
}

/** A tale unlocks with a 3-star clear (charmed clears earn no stars). */
export function isTaleUnlocked(bestStars: number | undefined): boolean {
  return (bestStars ?? 0) >= 3;
}

/* ── Manga pages (chapter finales) ───────────────────────────────── */

export interface Panel extends Puzzle, Omit<PanelDefinition, keyof Puzzle> {
  pageId: string;
  /** 1-based reading order on the page. */
  number: number;
  tier: number;
}

export interface MangaPage extends Omit<MangaPageDefinition, "tiers"> {
  /** Panels in reading order (tier by tier, left to right). */
  panels: Panel[];
  /** Panel numbers per tier, for layout. */
  tiers: number[][];
}

export const PANEL_PREFIX = "pg-";

export function panelId(pageId: string, n: number): string {
  return `${PANEL_PREFIX}${pageId}-${n}`;
}

function buildPage(def: MangaPageDefinition): MangaPage {
  const panels: Panel[] = [];
  const tiers = def.tiers.map((tier, t) =>
    tier.map((p) => {
      const number = panels.length + 1;
      panels.push({ ...buildPuzzle({ ...p, id: panelId(def.id, number) }), pageId: def.id, number, tier: t });
      return number;
    }),
  );
  return { ...def, panels, tiers };
}

export const PAGES: readonly MangaPage[] = PAGE_DEFINITIONS.map(buildPage);

const pageById = new Map(PAGES.map((p) => [p.id, p]));
const panelById = new Map(PAGES.flatMap((p) => p.panels.map((panel) => [panel.id, panel] as const)));

export function getPage(id: string): MangaPage | undefined {
  return pageById.get(id);
}

export function getPanel(id: string): Panel | undefined {
  return panelById.get(id);
}

export function pageForChapter(chapterId: string): MangaPage | undefined {
  return PAGES.find((p) => p.chapter === chapterId);
}

/** A finale page opens once every level of its chapter is awake (or when everything is unlocked). */
export function isPageUnlocked(page: MangaPage, completed: ReadonlySet<string>): boolean {
  if (EVERYTHING_UNLOCKED) return true;
  const levels = LEVELS.filter((l) => l.chapter === page.chapter);
  return levels.length > 0 && levels.every((l) => completed.has(l.id));
}

/* ── Any puzzle by id ────────────────────────────────────────────── */

/** Story level, manga panel or daily inkblot. Daily ids build any date; callers check playability. */
export function getPuzzle(id: string): Puzzle | undefined {
  const known = byId.get(id) ?? panelById.get(id);
  if (known) return known;
  const day = parseDailyId(id);
  return day ? buildDaily(day) : undefined;
}

export interface InkRegion {
  key: string;
  value: string;
  d: string;
}

const regionCache = new Map<string, { silhouette: string; regions: InkRegion[] }>();

/**
 * Smooth ink shapes for the solved picture: one path per palette character
 * (light layers first) plus the outline of the whole picture.
 */
export function inkRegions(level: Puzzle): { silhouette: string; regions: InkRegion[] } {
  const cached = regionCache.get(level.id);
  if (cached) return cached;
  const keys = [...new Set(level.art.join("").replaceAll(BLANK, ""))];
  const regions = keys
    .map((key) => ({ key, value: level.palette[key] ?? "ink", d: smoothPath(maskOf(level.art, (ch) => ch === key)) }))
    .sort((a, b) => paletteLayer(a.value) - paletteLayer(b.value));
  const result = { silhouette: smoothPath(maskOf(level.art, (ch) => ch !== BLANK)), regions };
  regionCache.set(level.id, result);
  return result;
}

export function toRoman(n: number): string {
  const map: [number, string][] = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
    [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let out = "";
  for (const [v, s] of map) {
    while (n >= v) {
      out += s;
      n -= v;
    }
  }
  return out;
}

/** "07" style level numbers for the manga-chapter look. */
export function levelNo(n: number): string {
  return String(n).padStart(2, "0");
}

export const DIFFICULTY_LABEL = ["", "Gentle", "Easy", "Tricky", "Hard", "Expert"] as const;

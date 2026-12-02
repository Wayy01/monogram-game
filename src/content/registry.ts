import { artToSolution, BLANK } from "@/game/art";
import { computeClues } from "@/game/clues";
import { maskOf, smoothPath } from "@/game/trace";
import type { Clues, Solution } from "@/game/types";

import { CHAPTERS } from "./chapters";
import { ELEMENTS, type ElementStyle } from "./elements";
import { paletteLayer } from "./ink";
import { LEVEL_DEFINITIONS } from "./levels";
import type { ChapterDefinition, LevelDefinition } from "./types";

export const DEFAULT_HEARTS = 3;
export const DEFAULT_HINTS = 3;

/** A level definition enriched with everything derived from its art. */
export interface Level extends LevelDefinition {
  /** 1-based position in the journey. */
  number: number;
  width: number;
  height: number;
  solution: Solution;
  clues: Clues;
  hearts: number;
  hints: number;
  /** Palette value behind the picture ("paper" unless the level says otherwise). */
  background: string;
  elementStyle: ElementStyle;
}

function build(def: LevelDefinition, index: number): Level {
  const solution = artToSolution(def.art);
  return {
    ...def,
    number: index + 1,
    width: solution[0]?.length ?? 0,
    height: solution.length,
    solution,
    clues: computeClues(solution),
    hearts: def.hearts ?? DEFAULT_HEARTS,
    hints: def.hints ?? DEFAULT_HINTS,
    background: def.palette[BLANK] ?? "paper",
    elementStyle: ELEMENTS[def.element],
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

/** A level is playable when it is the first one or the previous one is completed. */
export function isUnlocked(level: Level, completed: ReadonlySet<string>): boolean {
  if (level.number === 1) return true;
  const prev = LEVELS[level.number - 2];
  return prev ? completed.has(prev.id) : true;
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
export function inkRegions(level: Level): { silhouette: string; regions: InkRegion[] } {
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

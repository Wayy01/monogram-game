import type { ComponentType } from "react";

/**
 * Elemental affinity of a familiar. Drives the coloured-ink accent used for
 * its map node, intro badge and Grimoire page. Add new ones in `elements.ts`.
 */
export type ElementId = "verdant" | "bloom" | "ember" | "lunar" | "astral" | "tide" | "frost" | "shadow" | "storm" | "earth" | "pearl";

export interface IllustrationProps {
  className?: string;
  /** Play idle animations (breathing, blinking, flicker…). Defaults to true. */
  animated?: boolean;
  /** Accessible title. Defaults to the familiar's name. */
  title?: string;
}

/** Lazy import of a level's illustration component (code-split per level). */
export type IllustrationLoader = () => Promise<{ default: ComponentType<IllustrationProps> }>;

/**
 * Palette values for level art. Besides any CSS colour you can use the ink
 * tokens below, which keep every picture in the manga ink style:
 *  - "ink"         solid black ink
 *  - "paper"       white paper (gets an ink outline so it reads as a shape)
 *  - "red"         vermilion accent
 *  - "tone"        medium screentone dots
 *  - "tone-light"  light screentone
 *  - "tone-dense"  dark screentone
 *  - "hatch"       diagonal hatching
 */
export type InkToken = "ink" | "paper" | "red" | "tone" | "tone-light" | "tone-dense" | "hatch";

/** 1 gentle · 2 easy · 3 tricky · 4 hard · 5 expert */
export type Difficulty = 1 | 2 | 3 | 4 | 5;

/**
 * Everything that makes up one level. One folder per level under
 * `src/content/levels/<NN>-<id>/`, registered in `src/content/levels/index.ts`.
 *
 * See `docs/ADDING_LEVELS.md` for the full guide.
 */
export interface LevelDefinition {
  /** Stable slug used in URLs and the database. Never change it once shipped. */
  id: string;
  /** The familiar's name, e.g. "Emberfox". */
  name: string;
  /** Short title shown under the name, e.g. "Kit of the Last Hearth". */
  epithet: string;
  /** Chapter id from `src/content/chapters.ts`. */
  chapter: string;
  element: ElementId;
  /** Authored difficulty; `npm run levels:check` prints a computed rating to compare. */
  difficulty: Difficulty;
  /** One sentence shown on the level intro card. */
  intro: string;
  /** 2–4 sentences of lore revealed in the Grimoire once awakened. */
  lore: string;
  /**
   * The familiar's tale: a short story (2–4 paragraphs, ~120–200 words) that
   * unlocks in the Grimoire once the puzzle is cleared with 3 stars and no charm.
   */
  tale: readonly string[];
  /**
   * The puzzle picture. One string per row, one character per cell.
   * `.` is a blank cell; any other character is filled and drawn using
   * `palette`. All rows must be the same length.
   */
  art: readonly string[];
  /**
   * Fill for each art character (an `InkToken` or a CSS colour). The optional
   * `.` entry is the background behind the revealed picture ("paper" default).
   */
  palette: Readonly<Record<string, InkToken | (string & {})>>;
  /** Guided mode: mistakes allowed before the spell fails. Default 3. */
  hearts?: number;
  /** Hints available. Default 3. */
  hints?: number;
  /** Custom SVG illustration revealed when the puzzle is solved. */
  illustration: IllustrationLoader;
}

export type Scenery = "forest" | "mountain" | "shrine" | "abyss" | "harbor";

export interface ChapterDefinition {
  id: string;
  name: string;
  subtitle: string;
  /** Map scenery theme (props and backdrop). See `src/components/map/scenery.tsx`. */
  scenery: Scenery;
}

/**
 * One panel of a manga page: its own small puzzle, plus the words printed on
 * it once it is solved. Panels in a tier share a height, so their widths
 * follow the art's aspect ratio.
 */
export interface PanelDefinition {
  /** Same rules as level art: one string per row, `.` is blank. */
  art: readonly string[];
  palette: Readonly<Record<string, InkToken | (string & {})>>;
  difficulty: Difficulty;
  /** Narration box (top-left of the panel). */
  caption?: string;
  /** Speech bubble (bottom-right of the panel). */
  speech?: string;
  /** Big sound-effect lettering across the panel. */
  sfx?: string;
  hints?: number;
  hearts?: number;
}

/**
 * A chapter finale: a whole manga page split into panel puzzles. It unlocks
 * once every level in its chapter is awake; solving every panel reveals the
 * page. See `src/content/pages/index.ts`.
 */
export interface MangaPageDefinition {
  /** Stable slug (database key prefix). Never change it once shipped. */
  id: string;
  /** Chapter id this page closes. */
  chapter: string;
  title: string;
  /** One sentence on the locked/intro view. */
  intro: string;
  /** Rows of panels, top to bottom; each tier is read left to right. */
  tiers: readonly (readonly PanelDefinition[])[];
}

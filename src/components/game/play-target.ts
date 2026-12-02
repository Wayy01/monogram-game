import { buildDaily, type DailyPuzzle } from "@/content/daily";
import { getLevel, getNextLevel, getPage, getPanel, levelNo, type Level, type MangaPage, type Panel, type Puzzle } from "@/content/registry";

/**
 * What the play screen is showing. Server pages pass this (it is plain data);
 * the client resolves it against the content registry.
 */
export type PlayTarget =
  | { kind: "level"; id: string }
  | { kind: "panel"; id: string }
  /** The daily art is generated on the server and passed along, so the browser doesn't redo it. */
  | { kind: "daily"; dateKey: string; art: string[] };

export type ResolvedPlay =
  | { kind: "level"; puzzle: Level; level: Level; next?: Level }
  | { kind: "panel"; puzzle: Panel; panel: Panel; page: MangaPage }
  | { kind: "daily"; puzzle: DailyPuzzle; daily: DailyPuzzle };

const resolved = new Map<string, ResolvedPlay>();

/**
 * Resolves a target, returning the same object for the same puzzle. Server
 * refreshes (e.g. after a completion revalidates the page) hand the client a
 * new `target` object, and effects keyed on the play must not restart then.
 */
export function resolvePlay(target: PlayTarget): ResolvedPlay {
  const key = target.kind === "daily" ? `daily:${target.dateKey}` : `${target.kind}:${target.id}`;
  let play = resolved.get(key);
  if (!play) {
    play = resolveFresh(target);
    resolved.set(key, play);
  }
  return play;
}

function resolveFresh(target: PlayTarget): ResolvedPlay {
  switch (target.kind) {
    case "level": {
      const level = getLevel(target.id)!;
      return { kind: "level", puzzle: level, level, next: getNextLevel(level.id) };
    }
    case "panel": {
      const panel = getPanel(target.id)!;
      return { kind: "panel", puzzle: panel, panel, page: getPage(panel.pageId)! };
    }
    case "daily": {
      const daily = buildDaily(target.dateKey, target.art);
      return { kind: "daily", puzzle: daily, daily };
    }
  }
}

/** Short label for the header: "No.07", "P.2", "DAILY". */
export function playLabel(play: ResolvedPlay): string {
  if (play.kind === "level") return `No.${levelNo(play.level.number)}`;
  if (play.kind === "panel") return `P.${play.panel.number}`;
  return "DAILY";
}

/** The name revealed once solved. */
export function playTitle(play: ResolvedPlay): string {
  if (play.kind === "level") return play.level.name;
  if (play.kind === "panel") return play.page.title;
  return play.daily.name;
}

export function backHref(play: ResolvedPlay): "/map" | `/page/${string}` {
  return play.kind === "panel" ? `/page/${play.page.id}` : "/map";
}

export function allowsCharms(play: ResolvedPlay): boolean {
  return play.kind !== "daily";
}

export type { Puzzle };

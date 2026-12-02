import type { MangaPageDefinition } from "../types";

/** Ink tokens shared by every manga-page panel. */
export const PAGE_PALETTE = {
  ".": "paper",
  k: "ink",
  p: "paper",
  t: "tone",
  l: "tone-light",
  d: "tone-dense",
  h: "hatch",
  r: "red",
} as const;

/** Identity helper for type-checking, like `defineLevel`. */
export function defineMangaPage<const T extends MangaPageDefinition>(page: T): T {
  return page;
}

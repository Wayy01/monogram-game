/**
 * MANGA PAGES: one chapter finale per chapter.
 *
 * A page unlocks once every level in its chapter is awake (it never blocks
 * the next chapter). Each panel is its own puzzle, stored as `pg-<page id>-<n>`,
 * so never rename a page id or reorder its panels once shipped.
 * See docs/ADDING_LEVELS.md, "Manga pages".
 */
import type { MangaPageDefinition } from "../types";

import harbor from "./harbor";
import inkwell from "./inkwell";
import mistpeak from "./mistpeak";
import moonshrine from "./moonshrine";
import whisperwood from "./whisperwood";

export const PAGE_DEFINITIONS: readonly MangaPageDefinition[] = [whisperwood, mistpeak, moonshrine, inkwell, harbor];

import type { ChapterDefinition } from "./types";

/**
 * Chapters group levels on the world map. Levels reference a chapter by id.
 * Order here is the order on the map.
 */
export const CHAPTERS: readonly ChapterDefinition[] = [
  { id: "whisperwood", name: "Whisperwood", subtitle: "Where the first familiars dream", scenery: "forest" },
  { id: "mistpeak", name: "Mistpeak Pass", subtitle: "Above the clouds, the ink runs thin", scenery: "mountain" },
  { id: "moonshrine", name: "Moonlit Shrine", subtitle: "Lanterns that never go out", scenery: "shrine" },
  { id: "inkwell", name: "The Inkwell Abyss", subtitle: "Where every picture began", scenery: "abyss" },
  { id: "harbor", name: "Lantern Harbor", subtitle: "Where the paper boats come home", scenery: "harbor" },
];

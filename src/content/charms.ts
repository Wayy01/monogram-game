import { charmBonus, isGuidedOnly, type CharmEffect } from "@/game/charm";

import type { Puzzle } from "./puzzle";
import type { ElementId } from "./types";

/**
 * Familiar charms. An awakened familiar can be taken into a puzzle for a small
 * perk decided by its element. A charmed clear still wakes the familiar and
 * unlocks the next level, but it earns a charm seal instead of stars (and
 * sets no records), so stars and tales always mean "solved on your own".
 */
export interface Charm {
  name: string;
  /** What it does, as one short sentence. */
  blurb: string;
  effect: CharmEffect;
  guidedOnly: boolean;
}

function charm(name: string, blurb: string, effect: CharmEffect): Charm {
  return { name, blurb, effect, guidedOnly: isGuidedOnly(effect) };
}

export const CHARMS: Record<ElementId, Charm> = {
  verdant: charm("Sprout Row", "The fullest row is inked for you.", "row"),
  earth: charm("Deep Roots", "The fullest column is inked for you.", "column"),
  shadow: charm("Twin Sight", "The fullest row and column are inked for you.", "twin"),
  lunar: charm("Night Sight", "The blanks of the emptiest row and column are crossed.", "blanks"),
  tide: charm("Low Tide", "Blank cells around the border are crossed.", "edges"),
  frost: charm("Clear Ice", "A square at the centre of the board is revealed.", "patch"),
  astral: charm("Starfall", "A few picture cells are inked, scattered like stars.", "stars"),
  ember: charm("Hearth Ember", "One extra heart. Guided mode only.", "heart"),
  bloom: charm("Second Bloom", "One extra hint.", "hint"),
  storm: charm("Thunderclap", "One extra hint, and one extra heart in Guided.", "boost"),
  pearl: charm("Tide Pools", "A small square in each corner is revealed.", "corners"),
};

/** The puzzle as played with a charm: extra hearts and hints folded in. */
export function withCharm<T extends Puzzle>(puzzle: T, effect: CharmEffect | null): T {
  if (!effect) return puzzle;
  const bonus = charmBonus(effect);
  return { ...puzzle, hearts: puzzle.hearts + bonus.hearts, hints: puzzle.hints + bonus.hints };
}

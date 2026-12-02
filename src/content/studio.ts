import type { StatGoal } from "./stats";

/**
 * The Studio: cosmetic unlocks. Choices are stored per device (settings);
 * unlocks are measured against `PlayerStats`, so they follow the player.
 * Applied as `data-stamp`, `data-paper` and `data-accent` on <html>
 * (see globals.css and board.css).
 */

export type StampId = "ink" | "drop" | "paw" | "sakura" | "heart" | "star" | "fish" | "hanko";
export type PaperId = "washi" | "kraft" | "newsprint" | "night";
export type AccentId = "vermilion" | "indigo" | "matcha" | "plum" | "ochre" | "sakura" | "teal";

interface Unlockable<Id extends string> {
  id: Id;
  name: string;
  blurb: string;
  goal: StatGoal | null;
}

export const STAMPS: readonly Unlockable<StampId>[] = [
  { id: "ink", name: "Ink", blurb: "A square of fresh ink.", goal: null },
  { id: "drop", name: "Ink drop", blurb: "Round, like a drip from the brush.", goal: { stat: "stars", at: 3, label: "Earn 3 stars" } },
  { id: "paw", name: "Paw print", blurb: "Someone small walked across your puzzle.", goal: { stat: "stars", at: 8, label: "Earn 8 stars" } },
  { id: "sakura", name: "Sakura", blurb: "A blossom in every cell.", goal: { stat: "stars", at: 15, label: "Earn 15 stars" } },
  { id: "heart", name: "Heart", blurb: "Fill every line with love.", goal: { stat: "stars", at: 24, label: "Earn 24 stars" } },
  { id: "star", name: "Star", blurb: "A night sky, cell by cell.", goal: { stat: "stars", at: 33, label: "Earn 33 stars" } },
  { id: "fish", name: "Koi", blurb: "A school of tiny fish.", goal: { stat: "stars", at: 42, label: "Earn 42 stars" } },
  { id: "hanko", name: "Hanko", blurb: "Your seal, pressed in your accent ink.", goal: { stat: "stars", at: 52, label: "Earn 52 stars" } },
];

export const PAPERS: readonly (Unlockable<PaperId> & { swatch: [string, string] })[] = [
  { id: "washi", name: "Washi", blurb: "Warm manga paper.", goal: null, swatch: ["#f7f3ea", "#161412"] },
  { id: "kraft", name: "Kraft", blurb: "Brown wrapping paper.", goal: { stat: "awake", at: 5, label: "Wake 5 familiars" }, swatch: ["#e6d3b3", "#1d160f"] },
  { id: "newsprint", name: "Newsprint", blurb: "Cool grey, like a weekly magazine.", goal: { stat: "pagesDone", at: 1, label: "Finish a manga page" }, swatch: ["#e9e9e4", "#1b1b1d"] },
  { id: "night", name: "Night ink", blurb: "Pale ink on a black page.", goal: { stat: "dailies", at: 3, label: "Solve 3 daily inkblots" }, swatch: ["#1b1917", "#efe8da"] },
];

export const ACCENTS: readonly (Unlockable<AccentId> & { color: string })[] = [
  { id: "vermilion", name: "Vermilion", blurb: "The classic spot colour.", goal: null, color: "#d23a2f" },
  { id: "indigo", name: "Indigo", blurb: "Deep aizome blue.", goal: { stat: "awake", at: 10, label: "Wake 10 familiars" }, color: "#3b4fa3" },
  { id: "matcha", name: "Matcha", blurb: "Whisked green tea.", goal: { stat: "tales", at: 3, label: "Unlock 3 tales" }, color: "#4e7d35" },
  { id: "plum", name: "Plum", blurb: "Ume blossom at dusk.", goal: { stat: "maxHearts", at: 3, label: "Give a familiar 3 hearts" }, color: "#8e3b7c" },
  { id: "ochre", name: "Ochre", blurb: "Old gold leaf.", goal: { stat: "pagesDone", at: 2, label: "Finish 2 manga pages" }, color: "#b57914" },
  { id: "sakura", name: "Sakura", blurb: "Cherry blossom pink.", goal: { stat: "pets", at: 30, label: "Pet familiars 30 times" }, color: "#d65a86" },
  { id: "teal", name: "Teal", blurb: "Mountain lake.", goal: { stat: "bestStreak", at: 7, label: "A 7-day daily streak" }, color: "#16807f" },
];

export const DEFAULT_LOOK = { stamp: "ink" as StampId, paper: "washi" as PaperId, accent: "vermilion" as AccentId };

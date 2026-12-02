/**
 * Familiar affection. Every familiar has an affection score stored per player
 * (`familiar_bonds`); hearts 0–5 are derived from it and unlock accessories.
 */

/** Affection needed for 1, 2, 3, 4 and 5 hearts. */
export const HEART_THRESHOLDS = [2, 5, 10, 18, 30] as const;
export const MAX_HEARTS = HEART_THRESHOLDS.length;

/** How much affection each moment gives. */
export const AFFECTION = {
  /** Its own puzzle is solved (any clear, every time). */
  ownClear: 2,
  /** Its charm helped clear a puzzle. */
  charmClear: 2,
  /** It kept you company (companion) while you solved something. */
  companionClear: 1,
  /** The first pet of the day. */
  dailyPet: 1,
} as const;

export function heartsFor(affection: number): number {
  return HEART_THRESHOLDS.filter((t) => affection >= t).length;
}

/** Affection still needed for the next heart, or null at max. */
export function toNextHeart(affection: number): number | null {
  const next = HEART_THRESHOLDS.find((t) => affection < t);
  return next === undefined ? null : next - affection;
}

export type AccessoryId = "bow" | "flower" | "crown";

export const ACCESSORIES: readonly { id: AccessoryId; name: string; hearts: number }[] = [
  { id: "bow", name: "Ribbon bow", hearts: 2 },
  { id: "flower", name: "Sakura", hearts: 3 },
  { id: "crown", name: "Paper crown", hearts: 5 },
];

export function accessoryUnlocked(id: AccessoryId, hearts: number): boolean {
  return hearts >= (ACCESSORIES.find((a) => a.id === id)?.hearts ?? Infinity);
}

export interface Bond {
  affection: number;
  pets: number;
}

export type BondMap = Record<string, Bond>;

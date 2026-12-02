"use client";

import { useSettings } from "./settings";

const PATTERNS = {
  tap: 6,
  fill: 8,
  cross: 5,
  mistake: [30, 40, 60],
  line: [10, 30, 10],
  win: [20, 60, 20, 60, 80],
} satisfies Record<string, number | number[]>;

/** Vibrates on supporting devices if haptics are enabled. */
export function haptic(kind: keyof typeof PATTERNS) {
  if (!useSettings.getState().haptics) return;
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  try {
    navigator.vibrate(PATTERNS[kind]);
  } catch {
    /* ignore */
  }
}

"use client";

import { AnimatePresence, motion } from "motion/react";
import { useStore } from "zustand";

import type { GameStoreApi } from "@/game/store";
import { Cell } from "@/game/types";
import { formatTime } from "@/lib/format";

import { HeartGem } from "../ui/icons";

export function Hearts({ store }: { store: GameStoreApi }) {
  const left = useStore(store, (s) => s.heartsLeft);
  const max = useStore(store, (s) => s.spec.hearts);
  // A charm can add a fourth heart; shrink them a little so the header still fits.
  const size = max > 3 ? 22 : 28;
  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={`${left} of ${max} hearts left`}>
      {Array.from({ length: max }, (_, i) => {
        const alive = i < left;
        return (
          <div key={i} className="relative" style={{ width: size, height: size }}>
            <HeartGem size={size} broken className="absolute inset-0" />
            <AnimatePresence initial={false}>
              {alive && (
                <motion.div
                  key="alive"
                  className="absolute inset-0"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: [1, 1.6, 0], rotate: [0, -14, 24], opacity: [1, 1, 0] }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                >
                  <HeartGem size={size} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export function Timer({ store }: { store: GameStoreApi }) {
  const seconds = useStore(store, (s) => Math.floor(s.elapsedMs / 1000));
  return (
    <span className="font-display text-[15px] tabular-nums text-ink" aria-label="Elapsed time">
      {formatTime(seconds * 1000)}
    </span>
  );
}

/**
 * Inked cells vs. cells in the picture. In classic mode this never reveals
 * correctness — the total is just the sum of the clues.
 */
export function InkCount({ store, compact = false }: { store: GameStoreApi; compact?: boolean }) {
  // A string keeps the selector result stable between renders.
  const counts = useStore(store, (s) => {
    let f = 0;
    let t = 0;
    s.cells.forEach((v) => {
      if (v === Cell.FILLED || v === Cell.WRONG_CROSS) f++;
    });
    s.spec.clues.rows.forEach((r) => r.forEach((n) => (t += n)));
    return `${f}/${t}`;
  });
  const [filled, total] = counts.split("/").map(Number) as [number, number];
  const ratio = Math.min(1, total ? filled / total : 0);
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <div
        className="relative h-2.5 min-w-0 flex-1 border-2 border-ink bg-paper"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={filled}
        aria-label="Cells inked"
      >
        <div className="h-full bg-ink transition-[width] duration-300 ease-(--ease-out-expo)" style={{ width: `${ratio * 100}%` }} />
      </div>
      {/* `compact`: narrow phones keep just the bar (it still reports the count to screen readers). */}
      <span className={`shrink-0 font-display text-[11px] tabular-nums text-ink-3 ${compact ? "max-[379px]:hidden" : ""}`}>
        {filled}/{total}
      </span>
    </div>
  );
}

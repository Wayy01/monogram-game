"use client";

import { motion } from "motion/react";
import { useStore } from "zustand";

import type { GameStoreApi } from "@/game/store";
import type { Tool } from "@/game/types";
import { play } from "@/lib/audio";
import { haptic } from "@/lib/haptics";

import { CrossGlyph, FillGlyph, LanternGlyph, RedoIcon, RetryIcon, UndoIcon, ZoomInIcon, ZoomOutIcon } from "../ui/icons";

function ToolButton({ tool, active, compact, onSelect }: { tool: Tool; active: boolean; compact: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      aria-label={tool === "fill" ? "Ink (fill)" : "Mark (cross out)"}
      className="relative z-10 flex h-[52px] min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden font-display text-[14px] tracking-wide transition-colors duration-150"
      style={{ color: active ? "var(--color-paper)" : "var(--color-ink)" }}
    >
      {active && (
        <motion.span
          layoutId="tool-pill"
          className="absolute inset-0 -z-10 bg-ink"
          transition={{ type: "spring", stiffness: 600, damping: 38 }}
        />
      )}
      {tool === "fill" ? <FillGlyph size={22} /> : <CrossGlyph size={20} />}
      <span className={compact ? "max-[460px]:hidden" : "max-[340px]:hidden"}>{tool === "fill" ? "INK" : "MARK"}</span>
    </button>
  );
}

const square =
  "relative flex size-[52px] shrink-0 max-[420px]:size-[46px] items-center justify-center border-[2.5px] border-ink bg-paper text-ink shadow-[3px_3px_0_var(--color-ink)] " +
  "transition-[translate,box-shadow] duration-100 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--color-ink)] " +
  "disabled:opacity-35 disabled:pointer-events-none";

export function Toolbar({
  store,
  zoomable,
  zoomed,
  onToggleZoom,
  onRestart,
}: {
  store: GameStoreApi;
  zoomable: boolean;
  zoomed: boolean;
  onToggleZoom: () => void;
  /** Instant restart (no confirmation; in classic mode an undo brings the board back). */
  onRestart: () => void;
}) {
  const tool = useStore(store, (s) => s.tool);
  const mode = useStore(store, (s) => s.mode);
  const hintsLeft = useStore(store, (s) => s.spec.hints - s.hintsUsed);
  const playing = useStore(store, (s) => s.status === "playing");
  const canUndo = useStore(store, (s) => s.canUndo);
  const canRedo = useStore(store, (s) => s.canRedo);
  const started = useStore(store, (s) => s.started);

  // With undo, redo, zoom, hint and restart all showing, phones drop the tool labels.
  const compact = (mode === "classic" ? 2 : 0) + (zoomable ? 1 : 0) >= 1;

  const select = (t: Tool) => {
    if (t === tool) return;
    store.getState().setTool(t);
    play("tap");
    haptic("tap");
  };

  return (
    // Phones: redo hides below 440px (Ctrl+Shift+Z still works) so the restart button fits without squeezing the tools.
    <div className="flex w-full max-w-xl items-center gap-2 max-[359px]:gap-1.5 sm:gap-2.5">
      <div role="radiogroup" aria-label="Tool" className="flex min-w-0 flex-1 border-[2.5px] border-ink bg-paper shadow-[3px_3px_0_var(--color-ink)]">
        <ToolButton tool="fill" active={tool === "fill"} compact={compact} onSelect={() => select("fill")} />
        <span aria-hidden className="w-[2.5px] bg-ink" />
        <ToolButton tool="cross" active={tool === "cross"} compact={compact} onSelect={() => select("cross")} />
      </div>

      {mode === "classic" && (
        <>
          <button type="button" className={square} disabled={!playing || !canUndo} onClick={() => store.getState().undo()} aria-label="Undo" title="Undo (Ctrl+Z)">
            <UndoIcon size={22} />
          </button>
          <button
            type="button"
            className={`${square} max-[440px]:hidden`}
            disabled={!playing || !canRedo}
            onClick={() => store.getState().redo()}
            aria-label="Redo"
            title="Redo (Ctrl+Shift+Z)"
          >
            <RedoIcon size={22} />
          </button>
        </>
      )}

      {zoomable && (
        <button type="button" className={square} onClick={onToggleZoom} aria-label={zoomed ? "Fit board" : "Zoom in"} aria-pressed={zoomed} title="Zoom (Z) · pinch also works">
          {zoomed ? <ZoomOutIcon size={22} /> : <ZoomInIcon size={22} />}
        </button>
      )}

      <button
        type="button"
        disabled={!playing || hintsLeft <= 0}
        onClick={() => store.getState().requestHint()}
        aria-label={`Use a hint (${hintsLeft} left)`}
        title="Hint (H)"
        className={square}
      >
        <LanternGlyph size={26} />
        <span className="absolute -right-2 -top-2 grid size-5 place-items-center border-2 border-ink bg-red font-display text-[10px] text-paper">
          {hintsLeft}
        </span>
      </button>

      <button type="button" className={square} disabled={!playing || !started} onClick={onRestart} aria-label="Restart level" title="Restart (Shift+R)">
        <RetryIcon size={22} />
      </button>
    </div>
  );
}

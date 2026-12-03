"use client";

import { motion } from "motion/react";
import { useSyncExternalStore, type RefObject } from "react";
import { useStore } from "zustand";

import type { GameStoreApi } from "@/game/store";
import type { Tool } from "@/game/types";
import { play } from "@/lib/audio";
import { haptic } from "@/lib/haptics";

import { CrossGlyph, FillGlyph, LanternGlyph, RedoIcon, RetryIcon, UndoIcon, ZoomInIcon, ZoomOutIcon } from "../ui/icons";
import type { ArtboardApi } from "./artboard";

/** The artboard's zoom relative to "fit" (1 = the whole board fits), kept in sync without re-rendering the screen. */
function useArtboardZoom(artboard: RefObject<ArtboardApi | null>): number {
  return useSyncExternalStore(
    (onChange) => {
      let off = artboard.current?.subscribe(onChange);
      // The artboard publishes its camera in an effect; catch up on the next frame if it isn't there yet.
      const id = off ? 0 : requestAnimationFrame(() => {
        off = artboard.current?.subscribe(onChange);
        onChange();
      });
      return () => {
        cancelAnimationFrame(id);
        off?.();
      };
    },
    () => artboard.current?.getZoom() ?? 1,
    () => 1,
  );
}

/** Excalidraw-style zoom controls for big screens: − 100% +, click the number to fit. */
export function ZoomIsland({ artboard, className = "" }: { artboard: RefObject<ArtboardApi | null>; className?: string }) {
  const zoom = useArtboardZoom(artboard);
  const btn = "grid h-9 w-9 place-items-center font-display text-lg transition-colors hover:bg-paper-2";
  return (
    <div className={`flex items-center border-[2.5px] border-ink bg-paper shadow-[3px_3px_0_var(--color-ink)] ${className}`} role="group" aria-label="Zoom">
      <button type="button" className={btn} onClick={() => artboard.current?.zoomBy(1 / 1.3)} aria-label="Zoom out" title="Zoom out (−)">
        −
      </button>
      <button
        type="button"
        className="h-9 min-w-16 border-x-[2.5px] border-ink px-2 font-display text-xs tabular-nums transition-colors hover:bg-paper-2"
        onClick={() => artboard.current?.fit()}
        title="Fit the board (0)"
      >
        {Math.round(zoom * 100)}%
      </button>
      <button type="button" className={btn} onClick={() => artboard.current?.zoomBy(1.3)} aria-label="Zoom in" title="Zoom in (+)">
        +
      </button>
    </div>
  );
}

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
  artboard,
  onRestart,
}: {
  store: GameStoreApi;
  artboard: RefObject<ArtboardApi | null>;
  /** Instant restart (no confirmation; in classic mode an undo brings the board back). */
  onRestart: () => void;
}) {
  const zoomed = useArtboardZoom(artboard) > 1.04;
  const tool = useStore(store, (s) => s.tool);
  const mode = useStore(store, (s) => s.mode);
  const hintsLeft = useStore(store, (s) => s.spec.hints - s.hintsUsed);
  const playing = useStore(store, (s) => s.status === "playing");
  const canUndo = useStore(store, (s) => s.canUndo);
  const canRedo = useStore(store, (s) => s.canRedo);
  const started = useStore(store, (s) => s.started);

  // With undo, redo, zoom, hint and restart all showing, phones drop the tool labels.
  const compact = true;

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

      <button
        type="button"
        className={square}
        onClick={() => {
          play("tap");
          artboard.current?.toggle();
        }}
        aria-label={zoomed ? "Fit board" : "Zoom in"}
        aria-pressed={zoomed}
        title="Zoom (Z) · Ctrl + wheel or pinch to zoom, wheel or drag the paper to move"
      >
        {zoomed ? <ZoomOutIcon size={22} /> : <ZoomInIcon size={22} />}
      </button>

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

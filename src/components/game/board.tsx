"use client";

import { memo, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { useStore } from "zustand";

import type { Puzzle } from "@/content/registry";
import { clueState } from "@/game/engine";
import type { GameStoreApi } from "@/game/store";
import { Cell as C, type StrokeMode, type Tool } from "@/game/types";
import { useSettings } from "@/lib/settings";

import { InkPicture } from "../familiar/ink-picture";

/* ── sizing ──────────────────────────────────────────────────────── */

function clueUnits(clues: readonly number[]): number {
  if (clues.length === 0) return 0.6;
  return clues.reduce((sum, n) => sum + (n >= 10 ? 0.66 : 0.36) + 0.2, 0.3);
}

export const MAX_CELL = 44;
export const ZOOM_CELL = 30;

/** Largest cell size that fits the whole board (clues included) into the box. */
export function fitCellSize(level: Puzzle, box: { width: number; height: number }) {
  const rowUnits = Math.max(...level.clues.rows.map(clueUnits));
  const colUnits = Math.max(...level.clues.cols.map((c) => Math.max(1, c.length) * 0.68 + 0.25));
  // board padding ≈ 0.6 cell + ~30px; border/shadow ≈ 12px
  const byW = (box.width - 12 - 30) / (level.width + rowUnits + 0.6);
  const byH = (box.height - 12 - 30) / (level.height + colUnits + 0.6);
  return Math.max(8, Math.min(MAX_CELL, Math.floor(Math.min(byW, byH))));
}

/* ── cells ───────────────────────────────────────────────────────── */

const Cell = memo(function Cell({ store, index, w, h }: { store: GameStoreApi; index: number; w: number; h: number }) {
  // While dragging, cells show the stroke's preview; it is only committed on release.
  const v = useStore(store, (s) => (s.preview ? s.preview.view[index] : s.cells[index]));
  const ghost = useStore(store, (s) => s.preview?.ghost[index]);
  const fx = useStore(store, (s) => s.fx[index]);
  const r = Math.floor(index / w);
  const c = index % w;
  return (
    <div
      className="cell"
      data-v={v}
      data-ghost={ghost}
      data-fx={ghost ? undefined : fx?.kind}
      data-ec={c % 5 === 4 && c !== w - 1 ? "" : undefined}
      data-er={r % 5 === 4 && r !== h - 1 ? "" : undefined}
      data-last-c={c === w - 1 ? "" : undefined}
      data-last-r={r === h - 1 ? "" : undefined}
      style={fx ? ({ "--d": `${fx.delay}ms` } as CSSProperties) : undefined}
    >
      <span className="cell-mark" />
    </div>
  );
});

/* ── clues ───────────────────────────────────────────────────────── */

const ClueLine = memo(function ClueLine({ store, axis, index, clues }: { store: GameStoreApi; axis: "row" | "col"; index: number; clues: readonly number[] }) {
  // Encode to a string so zustand's equality check stays cheap and stable.
  // During a drag the clues judge the previewed board, so a stroke shows whether it fits before it is let go.
  // (Committed guided marks are always true, so errors only ever show there for a preview.)
  const status = useStore(store, (s) => {
    const st = clueState(s.spec, s.preview?.view ?? s.cells, axis, index);
    return `${st.complete ? "C" : "-"}${st.error && (s.mode === "classic" || s.preview) ? "E" : "-"}${st.done.map((d) => (d ? "1" : "0")).join("")}`;
  });
  return (
    <div
      className="clue-line"
      data-complete={status[0] === "C" && clues.length > 0 ? "" : undefined}
      data-error={status[1] === "E" ? "" : undefined}
      data-zero={clues.length === 0 ? "" : undefined}
    >
      {clues.length === 0 ? (
        <span className="clue-num">0</span>
      ) : (
        clues.map((n, i) => (
          <span key={i} className="clue-num" data-done={status[i + 2] === "1" ? "" : undefined}>
            {n}
          </span>
        ))
      )}
    </div>
  );
});

/* ── flashes for completed / hinted lines ───────────────────────── */

function LineFlashes({ store }: { store: GameStoreApi }) {
  const flash = useStore(store, (s) => s.flash);
  if (!flash) return null;
  return (
    <>
      {flash.lines.map((l, i) => (
        <span
          key={`${flash.id}-${i}`}
          className="line-flash"
          data-axis={l.axis}
          data-kind={flash.kind}
          style={
            l.axis === "row"
              ? { left: 0, right: 0, top: `calc(${l.index} * var(--cell))`, height: "var(--cell)" }
              : { top: 0, bottom: 0, left: `calc(${l.index} * var(--cell))`, width: "var(--cell)" }
          }
        />
      ))}
    </>
  );
}

/* ── the board ───────────────────────────────────────────────────── */

/** A drag in progress. Nothing is painted until it is let go; until then the store only previews it. */
interface Stroke {
  pointerId: number;
  start: number;
  /** Where the stroke currently ends (on the locked row/column). */
  last: number;
  axis: "row" | "col" | null;
  mode: StrokeMode;
}

interface Pinch {
  startDist: number;
  startCell: number;
  /** content point (scroll coords, at startCell scale) under the starting midpoint */
  anchorX: number;
  anchorY: number;
}

export function Board({
  level,
  store,
  cell,
  zoomed,
  boardRef,
  stageRef,
  minCell,
  onCellChange,
  onAnnounce,
}: {
  level: Puzzle;
  store: GameStoreApi;
  cell: number;
  zoomed: boolean;
  boardRef: React.RefObject<HTMLDivElement | null>;
  stageRef: React.RefObject<HTMLDivElement | null>;
  /** smallest cell size (the "fit" size) */
  minCell: number;
  /** Commit a new cell size (pinch end / ctrl-wheel). */
  onCellChange: (cell: number) => void;
  onAnnounce: (text: string) => void;
}) {
  const { width: w, height: h } = level;
  const gridRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const stroke = useRef<Stroke | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<Pinch | null>(null);
  const liveCell = useRef(cell);
  const [cursor, setCursor] = useState<number>(0);
  const status = useStore(store, (s) => s.status);
  const guides = useSettings((s) => s.guides);
  const showCounter = useSettings((s) => s.counter);

  useEffect(() => {
    liveCell.current = cell;
  }, [cell]);

  const setGuide = (index: number | null, keyboard = false) => {
    const board = boardRef.current;
    if (!board) return;
    if (index === null || !guides) {
      board.removeAttribute("data-hover");
    } else {
      board.style.setProperty("--hr", String(Math.floor(index / w)));
      board.style.setProperty("--hc", String(index % w));
      board.setAttribute("data-hover", "");
    }
    if (keyboard) board.setAttribute("data-keyboard", "");
    else board.removeAttribute("data-keyboard");
  };

  /** Cells from the stroke's start to its current end, along the locked row/column. */
  const strokePath = (s: Stroke): number[] => {
    if (s.axis === null || s.last === s.start) return [s.start];
    const step = s.axis === "row" ? Math.sign((s.last % w) - (s.start % w)) : Math.sign(Math.floor(s.last / w) - Math.floor(s.start / w)) * w;
    const path: number[] = [];
    for (let i = s.start; ; i += step) {
      path.push(i);
      if (i === s.last) break;
    }
    return path;
  };

  /** The live run counter: length of the stroke, red if its line can no longer fit the clues, ticked if it completes it. */
  const showCount = (s: Stroke | null, at?: number) => {
    const el = counterRef.current;
    if (!el) return;
    if (!s || at === undefined || !showCounter || s.axis === null) {
      el.removeAttribute("data-show");
      return;
    }
    const n = Math.abs(Math.floor(at / w) - Math.floor(s.start / w)) + Math.abs((at % w) - (s.start % w)) + 1;
    const st = store.getState();
    const line = clueState(st.spec, st.preview?.view ?? st.cells, s.axis, s.axis === "row" ? Math.floor(s.start / w) : s.start % w);
    el.textContent = String(n);
    el.style.setProperty("--sr", String(Math.floor(at / w)));
    el.style.setProperty("--sc", String(at % w));
    el.setAttribute("data-state", line.error ? "error" : line.complete ? "done" : "");
    el.setAttribute("data-show", "");
  };

  const cellAt = (clientX: number, clientY: number, clamp: boolean): number | null => {
    const rect = gridRef.current?.getBoundingClientRect();
    if (!rect) return null;
    let c = Math.floor(((clientX - rect.left) / rect.width) * w);
    let r = Math.floor(((clientY - rect.top) / rect.height) * h);
    if (!clamp && (c < 0 || r < 0 || c >= w || r >= h)) return null;
    c = Math.min(w - 1, Math.max(0, c));
    r = Math.min(h - 1, Math.max(0, r));
    return r * w + c;
  };

  const effectiveTool = (button: number): Tool => {
    const tool = store.getState().tool;
    return button === 2 ? (tool === "fill" ? "cross" : "fill") : tool;
  };

  /* pinch-zoom: resize via the CSS variable directly (no React render), then fix scroll */
  const applyCell = (next: number, midX: number, midY: number, p: Pinch) => {
    const board = boardRef.current;
    const stage = stageRef.current;
    if (!board || !stage) return;
    const clamped = Math.max(minCell, Math.min(MAX_CELL, next));
    liveCell.current = clamped;
    board.style.setProperty("--cell", `${clamped}px`);
    if (clamped > minCell + 0.5) board.setAttribute("data-zoomed", "");
    const k = clamped / p.startCell;
    const rect = stage.getBoundingClientRect();
    stage.scrollLeft = p.anchorX * k - (midX - rect.left);
    stage.scrollTop = p.anchorY * k - (midY - rect.top);
  };

  const startPinch = () => {
    const pts = [...pointers.current.values()];
    const stage = stageRef.current;
    if (pts.length < 2 || !stage) return;
    const [a, b] = pts as [{ x: number; y: number }, { x: number; y: number }];
    const rect = stage.getBoundingClientRect();
    const midX = (a.x + b.x) / 2;
    const midY = (a.y + b.y) / 2;
    pinch.current = {
      startDist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
      startCell: liveCell.current,
      anchorX: stage.scrollLeft + (midX - rect.left),
      anchorY: stage.scrollTop + (midY - rect.top),
    };
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (status !== "playing") return;
    if (e.pointerType === "mouse" && e.button !== 0 && e.button !== 2) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture(e.pointerId);

    // A second finger turns the gesture into pinch/pan and drops the stroke it began.
    if (pointers.current.size >= 2) {
      finishStroke(false);
      startPinch();
      return;
    }

    const index = cellAt(e.clientX, e.clientY, false);
    if (index === null) return;
    e.preventDefault();
    const mode = store.getState().strokeModeAt(index, effectiveTool(e.button));
    stroke.current = { pointerId: e.pointerId, start: index, last: index, axis: null, mode };
    setCursor(index);
    setGuide(index);
    store.getState().previewCells([index], mode);
  };

  /** Ends the drag: `commit` paints the previewed cells (one undo step), otherwise they are dropped. */
  const finishStroke = (commit: boolean) => {
    const s = stroke.current;
    if (!s) return;
    stroke.current = null;
    showCount(null);
    if (commit) store.getState().commitCells(strokePath(s), s.mode);
    else store.getState().clearPreview();
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pinch.current && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      applyCell(pinch.current.startCell * (dist / pinch.current.startDist), (a.x + b.x) / 2, (a.y + b.y) / 2, pinch.current);
      return;
    }

    const s = stroke.current;
    if (!s || s.pointerId !== e.pointerId) {
      if (e.pointerType === "mouse") setGuide(cellAt(e.clientX, e.clientY, false));
      return;
    }
    const raw = cellAt(e.clientX, e.clientY, true);
    if (raw === null) return;
    const sr = Math.floor(s.start / w);
    const sc = s.start % w;
    let r = Math.floor(raw / w);
    let c = raw % w;
    let target = s.start;
    if (raw === s.start) {
      // Back on the first cell: the stroke may set off again in another direction.
      s.axis = null;
    } else {
      s.axis ??= Math.abs(r - sr) > Math.abs(c - sc) ? "col" : "row";
      if (s.axis === "row") r = sr;
      else c = sc;
      target = r * w + c;
    }
    if (target === s.last) return;

    // Drag back and forth freely: the preview always runs from the start cell to here.
    s.last = target;
    setGuide(target);
    store.getState().previewCells(strokePath(s), s.mode);
    showCount(s, target);
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pinch.current) {
      if (pointers.current.size < 2) {
        pinch.current = null;
        onCellChange(liveCell.current);
      }
      return;
    }
    if (stroke.current?.pointerId === e.pointerId) finishStroke(true);
    if (e.pointerType !== "mouse") setGuide(null);
  };

  /** The browser took the pointer away (scroll, gesture): drop the stroke instead of painting it. */
  const onPointerCancel = (e: PointerEvent<HTMLDivElement>) => {
    if (stroke.current?.pointerId === e.pointerId) finishStroke(false);
    onPointerUp(e);
  };

  /* ctrl + wheel (and trackpad pinch) zooms around the pointer */
  useEffect(() => {
    const grid = gridRef.current;
    const stage = stageRef.current;
    if (!grid || !stage) return;
    let commitTimer: ReturnType<typeof setTimeout> | null = null;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const rect = stage.getBoundingClientRect();
      const p: Pinch = {
        startDist: 1,
        startCell: liveCell.current,
        anchorX: stage.scrollLeft + (e.clientX - rect.left),
        anchorY: stage.scrollTop + (e.clientY - rect.top),
      };
      applyCell(liveCell.current * Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY, p);
      if (commitTimer) clearTimeout(commitTimer);
      commitTimer = setTimeout(() => onCellChange(liveCell.current), 200);
    };
    grid.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      grid.removeEventListener("wheel", onWheel);
      if (commitTimer) clearTimeout(commitTimer);
    };
  });

  const describe = (index: number) => {
    const s = store.getState();
    const r = Math.floor(index / w);
    const c = index % w;
    const v = s.cells[index];
    const state = v === C.FILLED || v === C.WRONG_CROSS ? "filled" : v === C.CROSSED || v === C.WRONG_FILL ? "crossed" : "empty";
    const rc = level.clues.rows[r]!.join(" ") || "0";
    const cc = level.clues.cols[c]!.join(" ") || "0";
    return `Row ${r + 1}, column ${c + 1}: ${state}. Row clue ${rc}. Column clue ${cc}.`;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (status !== "playing") return;
    const r = Math.floor(cursor / w);
    const c = cursor % w;
    const moves: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    const move = moves[e.key];
    const st = store.getState();
    if (move) {
      e.preventDefault();
      const nr = Math.min(h - 1, Math.max(0, r + move[0]));
      const nc = Math.min(w - 1, Math.max(0, c + move[1]));
      const next = nr * w + nc;
      setCursor(next);
      setGuide(next, true);
      onAnnounce(describe(next));
      // Holding Shift paints while moving.
      if (e.shiftKey) {
        st.beginStroke();
        st.paintCells([next], { tool: st.tool, action: "set" });
        st.endStroke();
      }
      return;
    }
    const key = e.key.toLowerCase();
    let mode: StrokeMode | null = null;
    if (key === " " || key === "enter") mode = st.strokeModeAt(cursor, st.tool);
    else if (key === "f") mode = st.strokeModeAt(cursor, "fill");
    else if (key === "x") mode = st.strokeModeAt(cursor, "cross");
    else if (key === "backspace" || key === "delete") {
      const v = st.cells[cursor];
      mode = { tool: v === C.CROSSED ? "cross" : "fill", action: "clear" };
    }
    if (mode) {
      e.preventDefault();
      setGuide(cursor, true);
      st.beginStroke();
      st.paintCells([cursor], mode);
      st.endStroke();
      onAnnounce(describe(cursor));
    }
  };

  useEffect(() => {
    if (!guides) boardRef.current?.removeAttribute("data-hover");
  }, [guides, boardRef]);

  return (
    <div
      ref={boardRef}
      className="board m-auto"
      data-won={status === "won" ? "" : undefined}
      data-lost={status === "lost" ? "" : undefined}
      data-zoomed={zoomed ? "" : undefined}
      style={{ "--cell": `${cell}px`, "--w": w, "--h": h } as CSSProperties}
    >
      <div className="board-corner" aria-hidden />
      <div className="guide guide-row" aria-hidden>
        <span />
      </div>
      <div className="guide guide-col" aria-hidden>
        <span />
      </div>

      <div className="clues-cols" aria-hidden>
        {level.clues.cols.map((clues, c) => (
          <ClueLine key={c} store={store} axis="col" index={c} clues={clues} />
        ))}
      </div>
      <div className="clues-rows" aria-hidden>
        {level.clues.rows.map((clues, r) => (
          <ClueLine key={r} store={store} axis="row" index={r} clues={clues} />
        ))}
      </div>

      <div
        ref={gridRef}
        className="grid-cells"
        role="application"
        aria-roledescription="nonogram board"
        aria-label={`${w} by ${h} puzzle. Arrow keys move, Space uses the current tool, F fills, X marks, H hint, T switches tool, Ctrl+Z undo, Shift+R restarts.`}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onPointerLeave={(e) => e.pointerType === "mouse" && !stroke.current && setGuide(null)}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={onKeyDown}
        onFocus={() => setGuide(cursor, true)}
        onBlur={() => setGuide(null)}
      >
        <span className="guide-in row" aria-hidden />
        <span className="guide-in col" aria-hidden />
        {Array.from({ length: w * h }, (_, i) => (
          <Cell key={i} store={store} index={i} w={w} h={h} />
        ))}
        <span className="cursor-ring" aria-hidden />
        <span ref={counterRef} className="stroke-count" aria-hidden />
        <LineFlashes store={store} />
        {status === "won" && <InkPicture level={level} className="reveal size-full" />}
      </div>
    </div>
  );
}

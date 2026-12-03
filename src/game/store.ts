import { createStore } from "zustand/vanilla";

import {
  autoCrossAround,
  emptyLines,
  findHint,
  inCompleteLine,
  isSolved,
  newSnapshot,
  paint,
  previewStroke,
  wrongCells,
  type GameSnapshot,
  type GameStatus,
  type GhostKind,
  type LineRef,
  type PuzzleSpec,
} from "./engine";
import { charmReveal, type CharmEffect } from "./charm";
import type { LineDeduction } from "./solver";
import { Cell, type CellValue, type GameMode, type StrokeMode, type Tool } from "./types";

export type GameEvent =
  | { type: "fill"; index: number }
  | { type: "cross"; index: number }
  | { type: "erase"; index: number }
  | { type: "mistake"; index: number; heartsLeft: number }
  | { type: "lines"; lines: LineRef[] }
  | { type: "hint"; deduction: LineDeduction | null; fixed: number }
  /** The charm familiar was dropped on the board and inked its gift. */
  | { type: "charm"; cells: number }
  /** A drag's preview grew or shrank (nothing is committed yet). */
  | { type: "preview"; tool: Tool; grew: boolean }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "won" }
  | { type: "lost" };

/** Visual effect metadata for a cell (drives staggered animations). */
export interface CellFx {
  kind: "auto" | "hint" | "start" | "fixed";
  delay: number;
}

/** One undoable step: every cell a stroke (or hint) changed. */
type Patch = { i: number; from: CellValue; to: CellValue }[];

export interface GameState extends GameSnapshot {
  spec: PuzzleSpec;
  status: GameStatus;
  tool: Tool;
  autoCross: boolean;
  /** Timer only runs once the player dismisses the intro. */
  started: boolean;
  fx: Record<number, CellFx>;
  /** Lines to flash (completed / hinted). `id` changes for every flash. */
  flash: { id: number; lines: LineRef[]; kind: "complete" | "hint" } | null;
  /**
   * The drag in progress, shown but not yet committed: `view` is the board as
   * it would be if the stroke were let go now (auto-cross included), `ghost`
   * marks the cells that differ. Cleared whenever the board really changes.
   */
  preview: { view: CellValue[]; ghost: Record<number, GhostKind>; count: number } | null;
  /** Increments whenever the board changes — used to debounce saves. */
  revision: number;
  canUndo: boolean;
  canRedo: boolean;
}

export interface GameActions {
  setTool(tool: Tool): void;
  toggleTool(): void;
  setAutoCross(on: boolean): void;
  start(): void;
  /** Decides what a stroke starting at `index` will do. */
  strokeModeAt(index: number, tool: Tool): StrokeMode;
  beginStroke(): void;
  /**
   * Paints cells in order; in guided mode stops at the first mistake. Returns false if the stroke should end.
   * `batch` reports one fill/cross/erase event for the whole call instead of one per cell.
   */
  paintCells(indices: readonly number[], mode: StrokeMode, opts?: { batch?: boolean }): boolean;
  endStroke(): void;
  /** Reverts the stroke in progress (e.g. a second finger turned it into a pinch). */
  cancelStroke(): void;
  /** Shows what painting `indices` would do, without changing the board. */
  previewCells(indices: readonly number[], mode: StrokeMode): void;
  clearPreview(): void;
  /** Lets go of a drag: paints `indices` as one undoable stroke (checked in guided mode) and clears the preview. */
  commitCells(indices: readonly number[], mode: StrokeMode): void;
  undo(): void;
  redo(): void;
  requestHint(): boolean;
  tick(ms: number): void;
  restart(mode?: GameMode): void;
  /** Instant mid-game restart. In classic mode the very next undo brings the old board back. */
  quickReset(): void;
  /**
   * Casts the charm: its gift is inked in, rippling out from `origin` (the cell
   * the familiar was dropped on). Once per board; false if there's nothing to cast.
   */
  castCharm(origin?: number): boolean;
}

export type GameStoreApi = ReturnType<typeof createGameStore>;

let flashSeq = 0;
const HISTORY_LIMIT = 400;

/**
 * `spec` already includes any charm bonuses (extra hearts / hints); `opts.charm`
 * adds the charm's board reveal every time the board starts fresh.
 */
export function createGameStore(
  spec: PuzzleSpec,
  mode: GameMode,
  initial?: GameSnapshot | null,
  opts?: { autoCross?: boolean; charm?: { id: string; effect: CharmEffect } | null },
) {
  const charm = opts?.charm ?? null;
  const listeners = new Set<(e: GameEvent) => void>();
  const emit = (e: GameEvent) => listeners.forEach((l) => l(e));

  /** The charm's gift. Board-changing charms wait to be cast; bonus charms have nothing to place. */
  const gift = charmReveal(spec, charm?.effect ?? null);

  const fresh = (m: GameMode): GameSnapshot & { fx: Record<number, CellFx> } => {
    const snap = newSnapshot(spec, m, charm?.id ?? null);
    const fx: Record<number, CellFx> = {};
    // Lines with no filled cells are crossed for free.
    emptyLines(spec).forEach((i, n) => {
      snap.cells[i] = Cell.CROSSED;
      fx[i] = { kind: "start", delay: 250 + n * 6 };
    });
    snap.charmCast = gift.length === 0;
    return { ...snap, fx };
  };

  // A saved game is only resumed if it is still in progress.
  const resumable = Boolean(initial && initial.heartsLeft > 0 && !isSolved(spec, initial.cells, initial.mode));
  const base =
    resumable && initial
      ? { ...initial, cells: [...initial.cells], charm: charm?.id ?? null, charmCast: initial.charmCast || gift.length === 0, fx: {} }
      : fresh(mode);

  // History lives outside React state; only the flags are published.
  let past: Patch[] = [];
  let future: Patch[] = [];
  let pending: Patch | null = null;
  /** The game as it was before a quick reset; valid until the board changes again. */
  let beforeReset: { snap: GameSnapshot; past: Patch[]; future: Patch[] } | null = null;

  const store = createStore<GameState & GameActions>()((set, get) => {
    /** Applies new cells, runs auto-cross and win/lose checks, emits events. */
    const commit = (
      cells: CellValue[],
      changes: Patch,
      extra: Partial<GameState>,
      events: GameEvent[],
      where: { origin?: number; touched?: number[] } = {},
    ) => {
      const state = get();
      beforeReset = null;
      const fx: Record<number, CellFx> = { ...(extra.fx ?? {}) };
      let flash = extra.flash ?? state.flash;
      if (state.autoCross && where.touched?.length) {
        const { lines, crossed } = autoCrossAround(spec, cells, where.touched);
        if (crossed.length) {
          const origin = where.origin ?? where.touched[where.touched.length - 1]!;
          const or = Math.floor(origin / spec.width);
          const oc = origin % spec.width;
          for (const i of crossed) {
            changes.push({ i, from: Cell.EMPTY, to: Cell.CROSSED });
            const d = Math.abs(Math.floor(i / spec.width) - or) + Math.abs((i % spec.width) - oc);
            fx[i] = { kind: "auto", delay: 60 + d * 22 };
          }
        }
        if (lines.length) {
          flash = { id: ++flashSeq, lines, kind: "complete" };
          events.push({ type: "lines", lines });
        }
      }
      const heartsLeft = extra.heartsLeft ?? state.heartsLeft;
      let status: GameStatus = "playing";
      if (isSolved(spec, cells, state.mode)) status = "won";
      else if (state.mode === "guided" && heartsLeft <= 0) status = "lost";
      if (status === "won") events.push({ type: "won" });
      if (status === "lost") events.push({ type: "lost" });
      set({ ...extra, cells, fx, flash, status, preview: null, started: true, revision: state.revision + 1 });
      events.forEach(emit);
      return status;
    };

    const record = (patch: Patch) => {
      past.push(patch);
      if (past.length > HISTORY_LIMIT) past = past.slice(-HISTORY_LIMIT);
      future = [];
    };
    const publishHistory = () => set({ canUndo: past.length > 0 || beforeReset !== null, canRedo: future.length > 0 });

    return {
      ...base,
      spec,
      status: "playing",
      tool: "fill",
      autoCross: opts?.autoCross ?? true,
      started: Boolean(resumable && initial && initial.elapsedMs > 0),
      flash: null,
      preview: null,
      revision: 0,
      canUndo: false,
      canRedo: false,

      setTool: (tool) => set({ tool }),
      toggleTool: () => set((s) => ({ tool: s.tool === "fill" ? "cross" : "fill" })),
      setAutoCross: (on) => set({ autoCross: on }),
      start: () => set({ started: true }),

      strokeModeAt: (index, tool) => {
        const v = get().cells[index];
        const target = tool === "fill" ? Cell.FILLED : Cell.CROSSED;
        return { tool, action: v === target ? "clear" : "set" };
      },

      beginStroke: () => {
        pending = [];
      },

      paintCells: (indices, stroke, opts) => {
        const state = get();
        if (state.status !== "playing") return false;
        const cells = [...state.cells] as CellValue[];
        let heartsLeft = state.heartsLeft;
        let mistakes = state.mistakes;
        let stopped = false;
        const changes: Patch = [];
        const touched: number[] = [];
        const events: GameEvent[] = [];

        for (const index of indices) {
          const current = cells[index];
          if (current === undefined) continue;
          // Crosses inside finished lines are re-created by auto-cross; don't fight it.
          if (stroke.action === "clear" && stroke.tool === "cross" && state.autoCross && inCompleteLine(spec, cells, index)) continue;
          const { value, outcome } = paint(spec, state.mode, current, index, stroke);
          if (outcome === "noop") continue;
          cells[index] = value;
          changes.push({ i: index, from: current, to: value });
          touched.push(index);
          if (outcome === "mistake") {
            heartsLeft = Math.max(0, heartsLeft - 1);
            mistakes++;
            events.push({ type: "mistake", index, heartsLeft });
            stopped = true;
            break;
          }
          events.push({ type: outcome === "filled" ? "fill" : outcome === "crossed" ? "cross" : "erase", index });
        }
        if (!changes.length) return !stopped;

        // One sound for a whole let-go stroke, not one per cell (the last of each kind wins).
        const reported = opts?.batch
          ? events.filter((e, k) => !(e.type === "fill" || e.type === "cross" || e.type === "erase") || !events.slice(k + 1).some((n) => n.type === e.type))
          : events;
        const status = commit(cells, changes, { heartsLeft, mistakes }, reported, { touched });
        if (pending) pending.push(...changes);
        else {
          record(changes);
          publishHistory();
        }
        return !stopped && status === "playing";
      },

      endStroke: () => {
        if (pending?.length) record(pending);
        pending = null;
        publishHistory();
      },

      cancelStroke: () => {
        const patch = pending;
        pending = null;
        if (!patch?.length) return;
        const cells = [...get().cells] as CellValue[];
        for (let k = patch.length - 1; k >= 0; k--) cells[patch[k]!.i] = patch[k]!.from;
        set({ cells, revision: get().revision + 1 });
      },

      previewCells: (indices, stroke) => {
        const state = get();
        if (state.status !== "playing") return;
        const { view, ghost, painted } = previewStroke(spec, state.mode, state.cells, indices, stroke, state.autoCross);
        const before = state.preview?.count ?? 0;
        set({ preview: { view, ghost, count: painted.length } });
        if (painted.length !== before) emit({ type: "preview", tool: stroke.tool, grew: painted.length > before });
      },

      clearPreview: () => {
        if (get().preview) set({ preview: null });
      },

      commitCells: (indices, stroke) => {
        const s = get();
        s.beginStroke();
        s.paintCells(indices, stroke, { batch: true });
        s.endStroke();
        get().clearPreview();
      },

      undo: () => {
        const state = get();
        if (state.status !== "playing" || state.mode !== "classic") return;
        if (beforeReset) {
          const { snap, past: p, future: f } = beforeReset;
          beforeReset = null;
          past = p;
          future = f;
          set({ ...snap, cells: [...snap.cells], fx: {}, flash: null, preview: null, revision: state.revision + 1 });
          emit({ type: "undo" });
          publishHistory();
          return;
        }
        const patch = past.pop();
        if (!patch) return;
        const cells = [...state.cells] as CellValue[];
        for (let k = patch.length - 1; k >= 0; k--) cells[patch[k]!.i] = patch[k]!.from;
        future.push(patch);
        commit(cells, [], { fx: {} }, [{ type: "undo" }]);
        publishHistory();
      },

      redo: () => {
        const state = get();
        if (state.status !== "playing" || state.mode !== "classic") return;
        const patch = future.pop();
        if (!patch) return;
        const cells = [...state.cells] as CellValue[];
        for (const { i, to } of patch) cells[i] = to;
        past.push(patch);
        commit(cells, [], { fx: {} }, [{ type: "redo" }]);
        publishHistory();
      },

      requestHint: () => {
        const state = get();
        if (state.status !== "playing" || state.hintsUsed >= spec.hints) return false;
        const cells = [...state.cells] as CellValue[];
        const changes: Patch = [];
        const fx: Record<number, CellFx> = {};

        // Classic: if anything on the board is wrong, the hint erases it first.
        const wrong = state.mode === "classic" ? wrongCells(spec, cells) : [];
        if (wrong.length) {
          wrong.forEach((i, n) => {
            changes.push({ i, from: cells[i]!, to: Cell.EMPTY });
            cells[i] = Cell.EMPTY;
            fx[i] = { kind: "fixed", delay: 80 + n * 50 };
          });
          record(changes);
          commit(cells, changes, { fx, hintsUsed: state.hintsUsed + 1 }, [{ type: "hint", deduction: null, fixed: wrong.length }]);
          publishHistory();
          return true;
        }

        const deduction = findHint(spec, cells);
        if (!deduction) return false;
        const found: number[] = [];
        deduction.cells.forEach(({ index, value }, n) => {
          const to = value === 1 ? Cell.FILLED : Cell.CROSSED;
          changes.push({ i: index, from: cells[index]!, to });
          cells[index] = to;
          fx[index] = { kind: "hint", delay: 100 + n * 45 };
          found.push(index);
        });
        record(changes);
        commit(
          cells,
          changes,
          {
            fx,
            hintsUsed: state.hintsUsed + 1,
            flash: { id: ++flashSeq, lines: [{ axis: deduction.axis, index: deduction.index }], kind: "hint" },
          },
          [{ type: "hint", deduction, fixed: 0 }],
          { touched: found, origin: found[found.length - 1] },
        );
        publishHistory();
        return true;
      },

      tick: (ms) => {
        const s = get();
        if (s.status === "playing" && s.started) set({ elapsedMs: s.elapsedMs + ms });
      },

      restart: (m) => {
        past = [];
        future = [];
        pending = null;
        beforeReset = null;
        const f = fresh(m ?? get().mode);
        set({ ...f, status: "playing", started: true, flash: null, preview: null, revision: get().revision + 1, canUndo: false, canRedo: false });
      },

      quickReset: () => {
        const s = get();
        if (s.status !== "playing" || !s.started) return;
        const { mode, cells, heartsLeft, mistakes, hintsUsed, elapsedMs } = s;
        const keep = { snap: { mode, cells, heartsLeft, mistakes, hintsUsed, elapsedMs, charm: s.charm, charmCast: s.charmCast }, past, future };
        const start = fresh(mode).cells;
        const touched = hintsUsed > 0 || mistakes > 0 || s.charmCast !== (gift.length === 0) || cells.some((v, i) => v !== start[i]);
        get().restart();
        // Guided mode has no undo, so there is nothing to bring the old board back with.
        if (mode === "classic" && touched) {
          beforeReset = keep;
          publishHistory();
        }
      },

      castCharm: (origin) => {
        const s = get();
        if (!charm || s.charmCast || s.status !== "playing" || !gift.length) return false;
        const w = spec.width;
        const o = origin ?? Math.floor(spec.height / 2) * w + Math.floor(w / 2);
        const cells = [...s.cells] as CellValue[];
        const changes: Patch = [];
        const fx: Record<number, CellFx> = {};
        const touched: number[] = [];
        for (const { index, value } of gift) {
          if (cells[index] !== Cell.EMPTY) continue; // the gift never overwrites the player's marks
          const to = value === 1 ? Cell.FILLED : Cell.CROSSED;
          changes.push({ i: index, from: cells[index]!, to });
          cells[index] = to;
          touched.push(index);
          const d = Math.hypot(Math.floor(index / w) - Math.floor(o / w), (index % w) - (o % w));
          fx[index] = { kind: "hint", delay: 80 + Math.round(d * 45) };
        }
        // A gift, not a move: it isn't undoable, and it ends any redo trail.
        future = [];
        commit(cells, changes, { fx, charmCast: true }, [{ type: "charm", cells: touched.length }], { touched, origin: o });
        publishHistory();
        return true;
      },
    };
  });

  return Object.assign(store, {
    subscribeEvents(listener: (e: GameEvent) => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  });
}

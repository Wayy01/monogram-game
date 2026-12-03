import { describe, expect, it } from "vitest";

import { artToSolution } from "../art";
import { computeClues } from "../clues";
import { decodeSnapshot, encodeSnapshot, type PuzzleSpec } from "../engine";
import { createGameStore, type GameEvent } from "../store";
import { Cell, type StrokeMode } from "../types";

function spec(art: string[], hearts = 3, hints = 3): PuzzleSpec {
  const solution = artToSolution(art);
  return { width: art[0]!.length, height: art.length, solution, clues: computeClues(solution), hearts, hints };
}

const PLUS = spec([".#.", "###", ".#."]);
const FILL: StrokeMode = { tool: "fill", action: "set" };
const CROSS: StrokeMode = { tool: "cross", action: "set" };

describe("guided mode", () => {
  it("fills correct cells and wins", () => {
    const store = createGameStore(PLUS, "guided");
    const events: GameEvent[] = [];
    store.subscribeEvents((e) => events.push(e));
    store.getState().paintCells([1, 3, 4, 5, 7], FILL);
    expect(store.getState().status).toBe("won");
    expect(events.some((e) => e.type === "won")).toBe(true);
  });

  it("auto-crosses a completed line", () => {
    const store = createGameStore(PLUS, "guided");
    store.getState().paintCells([1], FILL); // row 0 complete
    const { cells } = store.getState();
    expect(cells[0]).toBe(Cell.CROSSED);
    expect(cells[2]).toBe(Cell.CROSSED);
  });

  it("costs a heart for a wrong fill and stops the stroke", () => {
    const store = createGameStore(PLUS, "guided");
    const ok = store.getState().paintCells([0, 1], FILL);
    expect(ok).toBe(false);
    const s = store.getState();
    expect(s.heartsLeft).toBe(2);
    expect(s.cells[0]).toBe(Cell.WRONG_FILL);
    expect(s.cells[1]).toBe(Cell.EMPTY);
  });

  it("loses when hearts run out", () => {
    const store = createGameStore(spec(["#..", "...", "..#"], 1), "guided");
    store.getState().paintCells([2], FILL);
    expect(store.getState().status).toBe("lost");
  });

  it("a wrong cross reveals the picture cell", () => {
    const store = createGameStore(PLUS, "guided");
    store.getState().paintCells([4], CROSS);
    expect(store.getState().cells[4]).toBe(Cell.WRONG_CROSS);
  });
});

describe("classic mode", () => {
  it("never checks moves and only wins on an exact match", () => {
    const store = createGameStore(PLUS, "classic", null, { autoCross: false });
    store.getState().paintCells([0, 1, 3, 4, 5, 7], FILL); // one extra cell
    expect(store.getState().cells[0]).toBe(Cell.FILLED);
    expect(store.getState().heartsLeft).toBe(3);
    expect(store.getState().status).toBe("playing");
    store.getState().paintCells([0], { tool: "fill", action: "clear" });
    expect(store.getState().status).toBe("won");
  });

  it("undoes and redoes whole strokes", () => {
    const store = createGameStore(PLUS, "classic", null, { autoCross: false });
    const s = store.getState();
    s.beginStroke();
    s.paintCells([3], FILL);
    s.paintCells([4, 5], FILL);
    s.endStroke();
    expect(store.getState().canUndo).toBe(true);
    store.getState().undo();
    expect(store.getState().cells.slice(3, 6)).toEqual([Cell.EMPTY, Cell.EMPTY, Cell.EMPTY]);
    store.getState().redo();
    expect(store.getState().cells.slice(3, 6)).toEqual([Cell.FILLED, Cell.FILLED, Cell.FILLED]);
  });

  it("cancelStroke reverts a stroke in progress (pinch)", () => {
    const store = createGameStore(PLUS, "classic", null, { autoCross: false });
    const s = store.getState();
    s.beginStroke();
    s.paintCells([3, 4], FILL);
    store.getState().cancelStroke();
    expect(store.getState().cells[3]).toBe(Cell.EMPTY);
    expect(store.getState().canUndo).toBe(false);
  });

  it("quick reset wipes the board, timer and hints; one undo brings it all back", () => {
    const store = createGameStore(PLUS, "classic", null, { autoCross: false });
    store.getState().start();
    store.getState().paintCells([0, 1], FILL);
    store.getState().requestHint();
    store.getState().tick(5000);
    const before = store.getState();

    store.getState().quickReset();
    let s = store.getState();
    expect(s.cells.every((v) => v === Cell.EMPTY)).toBe(true);
    expect(s.hintsUsed).toBe(0);
    expect(s.elapsedMs).toBe(0);
    expect(s.canUndo).toBe(true);

    store.getState().undo();
    s = store.getState();
    expect(s.cells).toEqual(before.cells);
    expect(s.hintsUsed).toBe(before.hintsUsed);
    expect(s.elapsedMs).toBe(before.elapsedMs);
    // The stroke history from before the reset comes back too.
    expect(s.canUndo).toBe(true);
    store.getState().undo();
    expect(store.getState().cells).not.toEqual(before.cells);
  });

  it("a quick reset can't be undone once the board changes again", () => {
    const store = createGameStore(PLUS, "classic", null, { autoCross: false });
    store.getState().start();
    store.getState().paintCells([0], FILL);
    store.getState().quickReset();
    store.getState().paintCells([4], FILL);
    store.getState().undo();
    expect(store.getState().cells.every((v) => v === Cell.EMPTY)).toBe(true);
    expect(store.getState().canUndo).toBe(false);
  });

  it("quick reset on an untouched board leaves nothing to undo", () => {
    const store = createGameStore(PLUS, "classic");
    store.getState().start();
    store.getState().quickReset();
    expect(store.getState().canUndo).toBe(false);
  });

  it("hints first erase wrong marks", () => {
    const store = createGameStore(PLUS, "classic", null, { autoCross: false });
    store.getState().paintCells([0], FILL);
    expect(store.getState().requestHint()).toBe(true);
    expect(store.getState().cells[0]).toBe(Cell.EMPTY);
    expect(store.getState().hintsUsed).toBe(1);
  });
});

describe("hints & saves", () => {
  it("hints reveal deducible cells", () => {
    const store = createGameStore(PLUS, "guided");
    expect(store.getState().requestHint()).toBe(true);
    expect(store.getState().cells.some((v) => v !== Cell.EMPTY)).toBe(true);
    expect(store.getState().hintsUsed).toBe(1);
  });

  it("round-trips a saved game, including mode", () => {
    const store = createGameStore(PLUS, "classic");
    store.getState().paintCells([0], FILL);
    const saved = encodeSnapshot(store.getState());
    const restored = decodeSnapshot(PLUS, JSON.parse(JSON.stringify(saved)));
    expect(restored?.mode).toBe("classic");
    expect(restored?.cells).toEqual(store.getState().cells);
  });

  it("rejects guided saves that contradict the solution", () => {
    const store = createGameStore(PLUS, "guided");
    const saved = encodeSnapshot(store.getState());
    expect(decodeSnapshot(PLUS, { ...saved, cells: "100000000" })).toBeNull();
  });

  it("reads v1 saves as guided", () => {
    expect(decodeSnapshot(PLUS, { v: 1, cells: "010000000", heartsLeft: 3, mistakes: 0, hintsUsed: 0, elapsedMs: 5 })?.mode).toBe("guided");
  });
});

describe("drag preview (paint on release)", () => {
  it("previews a stroke without touching the board, then commits it as one undo step", () => {
    const store = createGameStore(PLUS, "classic", null, { autoCross: false });
    store.getState().previewCells([3, 4, 5], FILL);
    let s = store.getState();
    expect(s.cells.slice(3, 6)).toEqual([Cell.EMPTY, Cell.EMPTY, Cell.EMPTY]);
    expect(s.preview?.view.slice(3, 6)).toEqual([Cell.FILLED, Cell.FILLED, Cell.FILLED]);
    expect(s.preview?.ghost).toEqual({ 3: "paint", 4: "paint", 5: "paint" });

    // Dragging back shrinks the preview; nothing was painted on the way.
    store.getState().previewCells([3, 4], FILL);
    expect(store.getState().preview?.view[5]).toBe(Cell.EMPTY);
    expect(store.getState().canUndo).toBe(false);

    store.getState().commitCells([3, 4], FILL);
    s = store.getState();
    expect(s.preview).toBeNull();
    expect(s.cells.slice(3, 6)).toEqual([Cell.FILLED, Cell.FILLED, Cell.EMPTY]);
    store.getState().undo();
    expect(store.getState().cells.slice(3, 5)).toEqual([Cell.EMPTY, Cell.EMPTY]);
  });

  it("previews the crosses a finished line would get", () => {
    const store = createGameStore(PLUS, "classic");
    store.getState().previewCells([1], FILL); // row 0 is just the middle cell
    const s = store.getState();
    expect(s.preview?.ghost).toMatchObject({ 0: "auto", 1: "paint", 2: "auto" });
    expect(s.cells[0]).toBe(Cell.EMPTY);
  });

  it("never reveals the solution in guided mode until the stroke is let go", () => {
    const store = createGameStore(PLUS, "guided");
    store.getState().previewCells([0, 1], FILL); // cell 0 is blank in the picture
    expect(store.getState().preview?.view[0]).toBe(Cell.FILLED);
    expect(store.getState().heartsLeft).toBe(3);
    store.getState().commitCells([0, 1], FILL);
    const s = store.getState();
    expect(s.heartsLeft).toBe(2);
    expect(s.cells[0]).toBe(Cell.WRONG_FILL);
    expect(s.cells[1]).toBe(Cell.EMPTY);
  });

  it("reports one sound event for a whole committed stroke", () => {
    const store = createGameStore(PLUS, "classic", null, { autoCross: false });
    const events: GameEvent[] = [];
    store.subscribeEvents((e) => events.push(e));
    store.getState().previewCells([3], FILL);
    store.getState().previewCells([3, 4, 5], FILL);
    store.getState().commitCells([3, 4, 5], FILL);
    expect(events.filter((e) => e.type === "preview")).toEqual([
      { type: "preview", tool: "fill", grew: true },
      { type: "preview", tool: "fill", grew: true },
    ]);
    expect(events.filter((e) => e.type === "fill")).toHaveLength(1);
  });

  it("drops the preview when the board changes underneath it", () => {
    const store = createGameStore(PLUS, "classic", null, { autoCross: false });
    store.getState().paintCells([4], FILL);
    store.getState().previewCells([3], FILL);
    store.getState().undo();
    expect(store.getState().preview).toBeNull();
  });
});

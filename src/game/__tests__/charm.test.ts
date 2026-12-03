import { describe, expect, it } from "vitest";

import { artToSolution } from "../art";
import { CHARM_EFFECTS, charmBonus, charmReveal } from "../charm";
import { computeClues } from "../clues";
import { decodeSnapshot, encodeSnapshot, isFilledInSolution, type PuzzleSpec } from "../engine";
import { createGameStore } from "../store";
import { Cell, type StrokeMode } from "../types";

function spec(art: string[], hearts = 3, hints = 3): PuzzleSpec {
  const solution = artToSolution(art);
  return { width: art[0]!.length, height: art.length, solution, clues: computeClues(solution), hearts, hints };
}

const HOUSE = spec([
  "....#....",
  "...###...",
  "..#####..",
  ".#######.",
  "..#...#..",
  "..#.#.#..",
  "..#####..",
]);
const FILL: StrokeMode = { tool: "fill", action: "set" };

describe("charm reveals", () => {
  it.each(CHARM_EFFECTS)("%s only ever reveals the truth", (effect) => {
    for (const { index, value } of charmReveal(HOUSE, effect)) {
      expect(value === 1).toBe(isFilledInSolution(HOUSE, index));
    }
  });

  it("row inks the fullest row completely", () => {
    const cells = charmReveal(HOUSE, "row");
    expect(cells).toHaveLength(9);
    expect(cells.every(({ index }) => Math.floor(index / 9) === 3)).toBe(true);
  });

  it("edges only cross blanks on the border", () => {
    const cells = charmReveal(HOUSE, "edges");
    expect(cells.length).toBeGreaterThan(0);
    for (const { index, value } of cells) {
      const r = Math.floor(index / 9);
      const c = index % 9;
      expect(value).toBe(0);
      expect(r === 0 || r === 6 || c === 0 || c === 8).toBe(true);
    }
  });

  it("corners reveals a square in each corner", () => {
    const cells = charmReveal(HOUSE, "corners");
    expect(cells).toHaveLength(4 * 2 * 2);
    for (const { index } of cells) {
      const r = Math.floor(index / 9);
      const c = index % 9;
      expect((r < 2 || r >= 5) && (c < 2 || c >= 7)).toBe(true);
    }
  });

  it("stars inks a few picture cells", () => {
    const cells = charmReveal(HOUSE, "stars");
    expect(cells.length).toBeGreaterThanOrEqual(3);
    expect(cells.every((c) => c.value === 1)).toBe(true);
  });

  it("bonus charms reveal nothing but add hearts or hints", () => {
    expect(charmReveal(HOUSE, "heart")).toEqual([]);
    expect(charmBonus("heart")).toEqual({ hearts: 1, hints: 0 });
    expect(charmBonus("hint")).toEqual({ hearts: 0, hints: 1 });
    expect(charmBonus("boost")).toEqual({ hearts: 1, hints: 1 });
    expect(charmBonus(null)).toEqual({ hearts: 0, hints: 0 });
  });
});

describe("charms in the store", () => {
  it("waits to be cast, then inks its gift once; a quick reset asks for it again", () => {
    const store = createGameStore(HOUSE, "classic", null, { autoCross: false, charm: { id: "sproutling", effect: "row" } });
    const row = () => store.getState().cells.slice(27, 36);
    const inked = [Cell.CROSSED, ...Array(7).fill(Cell.FILLED), Cell.CROSSED];
    expect(store.getState().charm).toBe("sproutling");
    expect(store.getState().charmCast).toBe(false);
    expect(row()).not.toEqual(inked);

    store.getState().start();
    expect(store.getState().castCharm(31)).toBe(true);
    expect(row()).toEqual(inked);
    expect(store.getState().charmCast).toBe(true);
    expect(store.getState().castCharm(31)).toBe(false); // once per board
    expect(store.getState().canUndo).toBe(false); // a gift, not a move

    store.getState().paintCells([4], FILL);
    store.getState().quickReset();
    expect(store.getState().charmCast).toBe(false);
    expect(row()).not.toEqual(inked);
    store.getState().undo(); // the old board comes back, gift and all
    expect(store.getState().charmCast).toBe(true);
    expect(row()).toEqual(inked);
  });

  it("bonus charms have nothing to place and count as cast", () => {
    const store = createGameStore(HOUSE, "guided", null, { charm: { id: "emberfox", effect: "heart" } });
    expect(store.getState().charmCast).toBe(true);
    expect(store.getState().castCharm()).toBe(false);
  });

  it("remembers an uncast charm in the save, and treats old saves as cast", () => {
    const store = createGameStore(HOUSE, "classic", null, { charm: { id: "sproutling", effect: "row" } });
    const saved = JSON.parse(JSON.stringify(encodeSnapshot(store.getState())));
    expect(saved.cast).toBe(false);
    expect(decodeSnapshot(HOUSE, saved)?.charmCast).toBe(false);
    const old = { ...saved };
    delete old.cast;
    expect(decodeSnapshot(HOUSE, old)?.charmCast).toBe(true);
    store.getState().start();
    store.getState().castCharm();
    expect("cast" in encodeSnapshot(store.getState())).toBe(false);
  });

  it("saves the charm id and reads it back", () => {
    const store = createGameStore(HOUSE, "guided", null, { charm: { id: "emberfox", effect: "heart" } });
    const saved = JSON.parse(JSON.stringify(encodeSnapshot(store.getState())));
    expect(saved.charm).toBe("emberfox");
    expect(decodeSnapshot(HOUSE, saved)?.charm).toBe("emberfox");
    expect(decodeSnapshot(HOUSE, { ...saved, charm: "../../etc" })?.charm).toBeNull();
  });

  it("a board without a charm saves no charm field", () => {
    const store = createGameStore(HOUSE, "classic");
    expect("charm" in encodeSnapshot(store.getState())).toBe(false);
  });
});

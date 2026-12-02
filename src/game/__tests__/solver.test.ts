import { describe, expect, it } from "vitest";

import { lineClues, satisfiedClues } from "../clues";
import { solveByLines, solveLine } from "../solver";

describe("lineClues", () => {
  it("computes run lengths", () => {
    expect(lineClues([true, true, false, true])).toEqual([2, 1]);
    expect(lineClues([false, false])).toEqual([]);
    expect(lineClues([true, true, true])).toEqual([3]);
  });
});

describe("solveLine", () => {
  it("finds overlap of a long block", () => {
    expect(solveLine([4], [null, null, null, null, null])).toEqual([null, 1, 1, 1, null]);
  });
  it("solves a fully constrained line", () => {
    expect(solveLine([1, 3], [null, null, null, null, null])).toEqual([1, 0, 1, 1, 1]);
  });
  it("blanks an empty line", () => {
    expect(solveLine([], [null, null, null])).toEqual([0, 0, 0]);
  });
  it("uses known cells", () => {
    expect(solveLine([1], [null, null, 1, null])).toEqual([0, 0, 1, 0]);
  });
  it("detects contradictions", () => {
    expect(solveLine([2], [1, 0, 1])).toBeNull();
  });
});

describe("satisfiedClues", () => {
  it("marks runs closed from the edges", () => {
    expect(satisfiedClues([2, 1, 1], [1, 1, 0, null, null, 0, 1])).toEqual([true, false, true]);
  });
  it("does not mark an open run", () => {
    expect(satisfiedClues([2], [1, 1, null])).toEqual([false]);
  });
});

describe("solveByLines", () => {
  it("solves a simple puzzle", () => {
    const res = solveByLines({ rows: [[1, 1], [3], [1]], cols: [[2], [2], [2]] });
    expect(res.solved).toBe(true);
  });
  it("reports ambiguous puzzles as unsolved", () => {
    // Two diagonals satisfy these clues.
    const res = solveByLines({ rows: [[1], [1]], cols: [[1], [1]] });
    expect(res.solved).toBe(false);
  });
});

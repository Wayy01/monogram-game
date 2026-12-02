import { describe, expect, it } from "vitest";

import { artToSolution } from "../art";
import { computeClues } from "../clues";
import { generateInkblot, hashString } from "../inkblot";
import { solveByLines } from "../solver";

describe("inkblot generator", () => {
  it("is deterministic for a seed", () => {
    expect(generateInkblot(42, 15).art).toEqual(generateInkblot(42, 15).art);
    expect(generateInkblot(42, 15).art).not.toEqual(generateInkblot(43, 15).art);
  });

  it.each([10, 15, 20])("makes %i×%i blots with exactly one logical solution", (size) => {
    for (let day = 1; day <= 12; day++) {
      const { art } = generateInkblot(hashString(`test-${size}-${day}`), size);
      expect(art).toHaveLength(size);
      expect(art.every((row) => row.length === size)).toBe(true);
      expect(art.every((row) => /^[.ktr]+$/.test(row))).toBe(true);
      expect(solveByLines(computeClues(artToSolution(art))).solved).toBe(true);
    }
  });
});

import { describe, expect, it } from "vitest";

import { validateArt } from "@/game/art";
import { fullLines } from "@/game/clues";
import { solveByLines } from "@/game/solver";

import { CHAPTERS } from "./chapters";
import { LEVELS } from "./registry";

describe.each(LEVELS.map((l) => [l.id, l] as const))("level %s", (_id, level) => {
  it("has valid art and palette", () => {
    expect(validateArt(level.art, level.palette)).toEqual([]);
  });
  it("has a unique solution reachable by logic alone", () => {
    expect(solveByLines(level.clues).solved).toBe(true);
  });
  it("has at least one full row or column to start from", () => {
    const { rows, cols } = fullLines(level.clues);
    expect(rows.length + cols.length).toBeGreaterThanOrEqual(1);
  });
  it("belongs to a known chapter", () => {
    expect(CHAPTERS.some((c) => c.id === level.chapter)).toBe(true);
  });
  it("has a lazily loadable illustration", async () => {
    const mod = await level.illustration();
    expect(typeof mod.default).toBe("function");
  });
});

describe("registry", () => {
  it("has unique ids", () => {
    const ids = LEVELS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("uses url-safe ids", () => {
    for (const l of LEVELS) expect(l.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
});

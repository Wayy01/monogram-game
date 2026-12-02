import { describe, expect, it } from "vitest";

import { validateArt } from "@/game/art";
import { CHARM_EFFECTS } from "@/game/charm";
import { solveByLines } from "@/game/solver";
import { formatRecoveryCode, generateRecoveryCode, normalizeRecoveryCode } from "@/lib/recovery";

import { CHARMS, withCharm } from "./charms";
import { CHAPTERS } from "./chapters";
import {
  buildDaily,
  dailyId,
  dailyNumber,
  dailySize,
  dailyStreak,
  DAILY_EPOCH,
  isPlayableDaily,
  msUntilNextDaily,
  parseDailyId,
  shiftKey,
} from "./daily";
import { ELEMENTS } from "./elements";
import { getPuzzle, LEVELS, PAGES, PANEL_PREFIX } from "./registry";

describe("charms", () => {
  it("every element has a charm, and every effect is used", () => {
    for (const el of Object.keys(ELEMENTS)) expect(CHARMS[el as keyof typeof CHARMS]).toBeDefined();
    const used = new Set(Object.values(CHARMS).map((c) => c.effect));
    for (const e of CHARM_EFFECTS) expect(used.has(e)).toBe(true);
  });

  it("folds bonuses into the puzzle", () => {
    const level = LEVELS[0]!;
    expect(withCharm(level, "boost").hearts).toBe(level.hearts + 1);
    expect(withCharm(level, "boost").hints).toBe(level.hints + 1);
    expect(withCharm(level, null)).toBe(level);
  });
});

describe("tales", () => {
  it.each(LEVELS.map((l) => [l.id, l] as const))("%s has a tale of 2–4 paragraphs", (_id, level) => {
    expect(level.tale.length).toBeGreaterThanOrEqual(2);
    expect(level.tale.length).toBeLessThanOrEqual(4);
    const words = level.tale.join(" ").split(/\s+/).length;
    expect(words).toBeGreaterThanOrEqual(80);
    expect(words).toBeLessThanOrEqual(260);
  });
});

describe.each(PAGES.map((p) => [p.id, p] as const))("manga page %s", (_id, page) => {
  it("closes a known chapter, at most one page per chapter", () => {
    expect(CHAPTERS.some((c) => c.id === page.chapter)).toBe(true);
    expect(PAGES.filter((p) => p.chapter === page.chapter)).toHaveLength(1);
  });
  it.each(page.panels.map((p) => [p.number, p] as const))("panel %i is valid and uniquely solvable", (_n, panel) => {
    expect(validateArt(panel.art, panel.palette)).toEqual([]);
    expect(solveByLines(panel.clues).solved).toBe(true);
    expect(panel.id.startsWith(PANEL_PREFIX)).toBe(true);
    expect(getPuzzle(panel.id)).toBe(panel);
  });
  it("lays out tiers whose panels share a height", () => {
    for (const tier of page.tiers) {
      const heights = new Set(tier.map((n) => page.panels[n - 1]!.height));
      expect(heights.size).toBe(1);
    }
  });
});

describe("puzzle ids", () => {
  it("never collide between levels, panels and dailies", () => {
    const ids = [...LEVELS.map((l) => l.id), ...PAGES.flatMap((p) => p.panels.map((x) => x.id))];
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of LEVELS) {
      expect(l.id.startsWith(PANEL_PREFIX)).toBe(false);
      expect(parseDailyId(l.id)).toBeNull();
    }
  });
});

describe("daily inkblot", () => {
  const now = new Date("2026-12-02T15:30:00Z");

  it("parses only real dates on or after the epoch", () => {
    expect(parseDailyId("daily-2026-12-02")).toBe("2026-12-02");
    expect(parseDailyId("daily-2026-02-30")).toBeNull();
    expect(parseDailyId("daily-2020-01-01")).toBeNull();
    expect(parseDailyId("daily-2026-12-2")).toBeNull();
    expect(parseDailyId("sproutling")).toBeNull();
  });

  it("plays today and yesterday only", () => {
    expect(isPlayableDaily("daily-2026-12-02", now)).toBe(true);
    expect(isPlayableDaily("daily-2026-12-01", now)).toBe(true);
    expect(isPlayableDaily("daily-2026-12-03", now)).toBe(false);
    expect(isPlayableDaily("daily-2026-11-30", now)).toBe(false);
  });

  it("numbers from the epoch and sizes by weekday", () => {
    expect(dailyNumber(DAILY_EPOCH)).toBe(1);
    expect(dailyNumber("2026-12-02")).toBe(2);
    expect(dailySize("2026-11-30")).toBe(10); // Monday
    expect(dailySize("2026-12-02")).toBe(15); // Wednesday
    expect(dailySize("2026-12-05")).toBe(20); // Saturday
    expect(shiftKey("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("builds the same uniquely solvable blot for everyone", () => {
    const a = buildDaily("2026-12-02");
    expect(a.id).toBe(dailyId("2026-12-02"));
    expect(a.width).toBe(15);
    expect(solveByLines(a.clues).solved).toBe(true);
    expect(getPuzzle(a.id)?.art).toEqual(a.art);
  });

  it("counts streaks back from today, or yesterday if today is open", () => {
    const solved = new Set(["2026-11-29", "2026-11-30", "2026-12-01"]);
    expect(dailyStreak(solved, "2026-12-02")).toBe(3);
    expect(dailyStreak(new Set([...solved, "2026-12-02"]), "2026-12-02")).toBe(4);
    expect(dailyStreak(solved, "2026-12-03")).toBe(0);
  });

  it("knows when the next blot arrives", () => {
    expect(msUntilNextDaily(now)).toBe(8.5 * 3_600_000);
  });
});

describe("recovery codes", () => {
  it("generates 16 unambiguous characters", () => {
    const code = generateRecoveryCode();
    expect(code).toMatch(/^[0-9A-HJKMNP-TV-Z]{16}$/);
    expect(generateRecoveryCode()).not.toBe(code);
  });

  it("forgives case, dashes, spaces and look-alikes", () => {
    const code = "7KQ2M9XAP3TDW4HF";
    expect(normalizeRecoveryCode(formatRecoveryCode(code))).toBe(code);
    expect(normalizeRecoveryCode(" 7kq2-m9xa p3td-w4hf ")).toBe(code);
    expect(normalizeRecoveryCode("OOOO-IIII-LLLL-0000")).toBe("0000111111110000");
    expect(normalizeRecoveryCode("7KQ2-M9XA")).toBeNull();
    expect(normalizeRecoveryCode("7KQ2-M9XA-P3TD-W4HU")).toBeNull(); // U is not in the alphabet
  });
});

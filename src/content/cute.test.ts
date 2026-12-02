import { describe, expect, it } from "vitest";

import { chooseLetter } from "@/components/letters";
import { puzzleTune } from "@/lib/audio";
import type { ProgressMap } from "@/lib/progress-types";

import { ACCESSORY_ANCHORS } from "./accessories";
import { ACCESSORIES, accessoryUnlocked, HEART_THRESHOLDS, heartsFor, toNextHeart } from "./bonds";
import { FACTS, factFor } from "./facts";
import { LEVELS, PAGES } from "./registry";
import { computeStats, EMPTY_STATS, longestStreak } from "./stats";
import { clearEvents, STICKERS, stickersEarned } from "./stickers";
import { ACCENTS, PAPERS, STAMPS } from "./studio";
import { letterId, parseLetterId, VOICES } from "./voices";

const row = (levelId: string, extra: Partial<ProgressMap[string]> = {}): ProgressMap[string] => ({
  levelId,
  completed: true,
  bestStars: 3,
  bestTimeMs: 1000,
  fewestMistakes: null,
  fewestHints: 0,
  timesCompleted: 1,
  savedGame: null,
  charmId: null,
  ...extra,
});

describe("familiar voices", () => {
  it.each(LEVELS.map((l) => [l.id] as const))("%s has a voice, letters, folklore and an accessory anchor", (id) => {
    const v = VOICES[id]!;
    expect(v).toBeDefined();
    expect(v.letters.length).toBeGreaterThanOrEqual(2);
    expect(v.cheer.length).toBeGreaterThan(0);
    expect(v.pet.length).toBeGreaterThan(0);
    expect(v.folklore.length).toBeGreaterThan(40);
    for (const line of [v.greet, v.oops, v.idle, v.win, ...v.cheer, ...v.pet]) expect(line.length).toBeLessThanOrEqual(48);
    expect(ACCESSORY_ANCHORS[id]).toBeDefined();
  });

  it("round-trips letter ids", () => {
    expect(parseLetterId(letterId("puffcap", 1))).toEqual({ familiarId: "puffcap", index: 1 });
    expect(parseLetterId("puffcap:9")).toBeNull();
    expect(parseLetterId("nobody:0")).toBeNull();
  });

  it("only sends unread letters from awake familiars", () => {
    expect(chooseLetter([], [])).toBeNull();
    const all = VOICES.sproutling!.letters.map((_, i) => letterId("sproutling", i));
    expect(chooseLetter(["sproutling"], all)).toBeNull();
    expect(chooseLetter(["sproutling"], all.slice(1), () => 0)).toBe(all[0]);
  });
});

describe("bonds", () => {
  it("turns affection into hearts", () => {
    expect(heartsFor(0)).toBe(0);
    expect(heartsFor(HEART_THRESHOLDS[0])).toBe(1);
    expect(heartsFor(999)).toBe(5);
    expect(toNextHeart(0)).toBe(HEART_THRESHOLDS[0]);
    expect(toNextHeart(999)).toBeNull();
  });

  it("unlocks accessories by hearts", () => {
    for (const a of ACCESSORIES) {
      expect(accessoryUnlocked(a.id, a.hearts)).toBe(true);
      expect(accessoryUnlocked(a.id, a.hearts - 1)).toBe(false);
    }
  });
});

describe("stats", () => {
  it("measures progress across levels, panels, dailies and bonds", () => {
    const chapter1 = LEVELS.filter((l) => l.chapter === "whisperwood");
    const page = PAGES[0]!;
    const progress: ProgressMap = Object.fromEntries([
      ...chapter1.map((l) => [l.id, row(l.id)] as const),
      ...page.panels.map((p) => [p.id, row(p.id, { bestStars: 1 })] as const),
      ["daily-2026-12-01", row("daily-2026-12-01")],
      ["daily-2026-12-02", row("daily-2026-12-02")],
      [LEVELS[6]!.id, row(LEVELS[6]!.id, { bestStars: 0, charmId: "sproutling" })],
    ]);
    const s = computeStats(progress, { sproutling: { affection: 30, pets: 12 }, puffcap: { affection: 3, pets: 4 } }, 2, "2026-12-02");
    expect(s.awake).toBe(chapter1.length + 1);
    expect(s.chaptersDone).toBe(1);
    expect(s.pagesDone).toBe(1);
    expect(s.tales).toBe(chapter1.length);
    expect(s.stars).toBe(chapter1.length * 3 + page.panels.length);
    expect(s.dailies).toBe(2);
    expect(s.streak).toBe(2);
    expect(s.bestStreak).toBe(2);
    expect(s.charmClears).toBe(1);
    expect(s.pets).toBe(16);
    expect(s.maxHearts).toBe(5);
    expect(s.stickers).toBe(2);
  });

  it("finds the longest run of days", () => {
    expect(longestStreak(new Set())).toBe(0);
    expect(longestStreak(new Set(["2026-12-01", "2026-12-02", "2026-12-04", "2026-12-05", "2026-12-06"]))).toBe(3);
  });
});

describe("stickers", () => {
  it("have unique ids and goals on real stats", () => {
    expect(new Set(STICKERS.map((s) => s.id)).size).toBe(STICKERS.length);
    for (const s of STICKERS) {
      expect(Boolean(s.goal) !== Boolean(s.event)).toBe(true);
      if (s.goal) expect(s.goal.stat in EMPTY_STATS).toBe(true);
    }
  });

  it("are earned by goals and events", () => {
    expect(stickersEarned(EMPTY_STATS)).toEqual([]);
    expect(stickersEarned({ ...EMPTY_STATS, awake: 1 })).toContain("first-light");
    expect(stickersEarned(EMPTY_STATS, ["night-owl"])).toEqual(["night-owl"]);
  });

  it("reads the moment of a clear", () => {
    const base = { localHour: 14, timeMs: 300_000, hintsUsed: 1, charmed: false, guided: false, heartsLeft: 3, width: 10, height: 10 };
    expect(clearEvents(base)).toEqual([]);
    expect(clearEvents({ ...base, localHour: 2 })).toEqual(["night-owl"]);
    expect(clearEvents({ ...base, localHour: 6 })).toEqual(["early-bird"]);
    expect(clearEvents({ ...base, width: 15, height: 15, timeMs: 90_000 })).toEqual(["quick-brush"]);
    expect(clearEvents({ ...base, width: 15, height: 15, timeMs: 90_000, charmed: true })).toEqual([]);
    expect(clearEvents({ ...base, width: 25, height: 25, hintsUsed: 0 })).toEqual(["steady-hand"]);
    expect(clearEvents({ ...base, guided: true, heartsLeft: 1 })).toEqual(["comeback"]);
  });
});

describe("studio", () => {
  it("has one free choice per kind and goals on real stats", () => {
    for (const list of [STAMPS, PAPERS, ACCENTS]) {
      expect(list.filter((x) => x.goal === null)).toHaveLength(1);
      expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
      for (const x of list) if (x.goal) expect(x.goal.stat in EMPTY_STATS).toBe(true);
    }
  });
});

describe("fun facts and tunes", () => {
  it("picks facts deterministically, for some intros", () => {
    expect(factFor("emberfox", "2026-12-02")).toBe(factFor("emberfox", "2026-12-02"));
    const shown = LEVELS.filter((l) => factFor(l.id, "2026-12-02") !== null).length;
    expect(shown).toBeGreaterThan(0);
    expect(shown).toBeLessThan(LEVELS.length);
    expect(FACTS.every((f) => f.length < 180)).toBe(true);
  });

  it("gives every puzzle an eight-note tune", () => {
    const tune = puzzleTune(LEVELS[2]!.solution);
    expect(tune).toHaveLength(8);
    expect(tune.every((m) => m >= 72 && m <= 96)).toBe(true);
    expect(puzzleTune(LEVELS[2]!.solution)).toEqual(tune);
  });
});

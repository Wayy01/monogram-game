import type { Solution } from "./types";

/** Character used for blank cells in level art. Every other character is filled. */
export const BLANK = ".";

/**
 * Turns level art (one string per row, one character per cell) into a
 * boolean solution grid. Characters other than `.` are filled cells; the
 * character itself picks the colour from the level palette.
 */
export function artToSolution(art: readonly string[]): Solution {
  return art.map((row) => [...row].map((ch) => ch !== BLANK));
}

export interface ArtProblem {
  message: string;
}

/** Structural validation for level art + palette. Returns a list of problems. */
export function validateArt(art: readonly string[], palette: Readonly<Record<string, string>>): ArtProblem[] {
  const problems: ArtProblem[] = [];
  if (art.length === 0) return [{ message: "art is empty" }];
  const width = [...art[0]!].length;
  art.forEach((row, r) => {
    const len = [...row].length;
    if (len !== width) problems.push({ message: `row ${r} has ${len} cells, expected ${width}` });
    for (const ch of row) {
      if (ch !== BLANK && !(ch in palette)) problems.push({ message: `row ${r} uses "${ch}" which is missing from the palette` });
    }
  });
  if (width < 4 || art.length < 4) problems.push({ message: "puzzles must be at least 4×4" });
  if (width > 30 || art.length > 30) problems.push({ message: "puzzles larger than 30×30 are too small to play on phones, even zoomed" });
  const filled = art.join("").replaceAll(BLANK, "").length;
  if (filled === 0) problems.push({ message: "art has no filled cells" });
  return problems;
}

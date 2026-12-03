/**
 * Validates every registered level and manga-page panel. Run: `npm run levels:check`
 *
 * Checks: art shape & palette, unique ids, known chapter, the illustration
 * module loads, a tale is written, and — most importantly — that every
 * puzzle has exactly one solution reachable by line logic alone (no guessing).
 */
import { validateArt } from "../src/game/art";
import { fullLines } from "../src/game/clues";
import { rateDifficulty, solveByLines } from "../src/game/solver";
import { CHAPTERS } from "../src/content/chapters";
import { LEVELS, PAGES, type Puzzle } from "../src/content/registry";

const RESET = "\x1b[0m";
const RED = "\x1b[31m";
const GREEN = "\x1b[32m";
const DIM = "\x1b[2m";
const YELLOW = "\x1b[33m";

let failures = 0;
const ids = new Set<string>();

for (const level of LEVELS) {
  const problems: string[] = [];
  const warnings: string[] = [];

  problems.push(...validateArt(level.art, level.palette).map((p) => p.message));
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(level.id)) problems.push(`id "${level.id}" must be kebab-case`);
  if (ids.has(level.id)) problems.push(`duplicate id "${level.id}"`);
  ids.add(level.id);
  if (!CHAPTERS.some((c) => c.id === level.chapter)) problems.push(`unknown chapter "${level.chapter}"`);
  const taleWords = (level.tale ?? []).join(" ").split(/\s+/).filter(Boolean).length;
  if (taleWords < 80) problems.push(`tale is missing or too short (${taleWords} words; aim for 120–200)`);

  const used = new Set(level.art.join("").replaceAll(".", ""));
  for (const key of Object.keys(level.palette)) if (key !== "." && !used.has(key)) warnings.push(`palette key "${key}" is unused`);

  try {
    const mod = await level.illustration();
    if (typeof mod.default !== "function") problems.push("illustration module has no default component export");
  } catch (error) {
    problems.push(`illustration failed to load: ${(error as Error).message}`);
  }

  let detail = "";
  if (problems.length === 0) {
    const result = solveByLines(level.clues);
    if (result.contradiction) problems.push("clues are contradictory");
    else if (!result.solved) {
      const grid = result.grid.map((row) => row.map((v) => (v === null ? "?" : v ? "#" : ".")).join("")).join("\n      ");
      problems.push(`not uniquely solvable by logic — "?" cells are ambiguous (try \`npm run levels:fix -- ${level.id}\`):\n      ${grid}`);
    }
    const filled = level.art.join("").replaceAll(".", "").length;
    const rating = rateDifficulty(level.clues);
    const full = fullLines(level.clues);
    const fullCount = full.rows.length + full.cols.length;
    if (fullCount === 0) problems.push("no full row or column: give the picture at least one line filled edge to edge (a ground line, a beam, wings…)");
    else if (fullCount > 3) warnings.push(`${fullCount} full lines make the start very easy (aim for 1–3)`);
    detail = `${level.width}×${level.height}, ${Math.round((filled / (level.width * level.height)) * 100)}% filled, ${fullCount} full ${fullCount === 1 ? "line" : "lines"}, ${result.passes} logic passes, computed difficulty ${rating.rating} (authored ${level.difficulty})`;
    if (Math.abs(rating.rating - level.difficulty) >= 2) warnings.push(`authored difficulty ${level.difficulty} is far from the computed ${rating.rating}`);
  }

  const label = `${String(level.number).padStart(2, "0")} ${level.id}`;
  if (problems.length) {
    failures++;
    console.log(`${RED}✗ ${label}${RESET}`);
    for (const p of problems) console.log(`    ${RED}• ${p}${RESET}`);
  } else {
    console.log(`${GREEN}✓ ${label}${RESET} ${DIM}${detail}${RESET}`);
  }
  for (const w of warnings) console.log(`    ${YELLOW}! ${w}${RESET}`);
}

/* ── Manga pages ── */
let panelCount = 0;
for (const page of PAGES) {
  console.log(`\n${DIM}page ${page.id} (${page.chapter} finale)${RESET}`);
  if (!CHAPTERS.some((c) => c.id === page.chapter)) {
    failures++;
    console.log(`${RED}✗ unknown chapter "${page.chapter}"${RESET}`);
  }
  for (const panel of page.panels) {
    panelCount++;
    const problems = checkPuzzle(panel);
    const label = `  panel ${panel.number} ${panel.id}`;
    if (problems.length) {
      failures++;
      console.log(`${RED}✗ ${label}${RESET}`);
      for (const p of problems) console.log(`    ${RED}• ${p}${RESET}`);
    } else {
      const rating = rateDifficulty(panel.clues);
      console.log(`${GREEN}✓ ${label}${RESET} ${DIM}${panel.width}×${panel.height}, computed difficulty ${rating.rating} (authored ${panel.difficulty})${RESET}`);
    }
  }
  for (const tier of page.tiers) {
    if (new Set(tier.map((n) => page.panels[n - 1]!.height)).size > 1) {
      failures++;
      console.log(`${RED}✗ panels in a tier must share a height (tier with panels ${tier.join(", ")})${RESET}`);
    }
  }
}

function checkPuzzle(puzzle: Puzzle): string[] {
  const problems = validateArt(puzzle.art, puzzle.palette).map((p) => p.message);
  if (problems.length) return problems;
  const result = solveByLines(puzzle.clues);
  if (result.contradiction) return ["clues are contradictory"];
  if (!result.solved) {
    const grid = result.grid.map((row) => row.map((v) => (v === null ? "?" : v ? "#" : ".")).join("")).join("\n      ");
    return [`not uniquely solvable by logic — "?" cells are ambiguous:\n      ${grid}`];
  }
  return [];
}

console.log();
if (failures) {
  console.log(`${RED}${failures} puzzle(s) need attention.${RESET}`);
  process.exit(1);
}
console.log(`${GREEN}All ${LEVELS.length} levels and ${panelCount} manga panels are valid and uniquely solvable.${RESET}`);

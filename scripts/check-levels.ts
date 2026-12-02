/**
 * Validates every registered level. Run: `npm run levels:check`
 *
 * Checks: art shape & palette, unique ids, known chapter, the illustration
 * module loads, and — most importantly — that the puzzle has exactly one
 * solution reachable by line logic alone (no guessing).
 */
import { validateArt } from "../src/game/art";
import { rateDifficulty, solveByLines } from "../src/game/solver";
import { CHAPTERS } from "../src/content/chapters";
import { LEVELS } from "../src/content/registry";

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
    detail = `${level.width}×${level.height}, ${Math.round((filled / (level.width * level.height)) * 100)}% filled, ${result.passes} logic passes, computed difficulty ${rating.rating} (authored ${level.difficulty})`;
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

console.log();
if (failures) {
  console.log(`${RED}${failures} level(s) need attention.${RESET}`);
  process.exit(1);
}
console.log(`${GREEN}All ${LEVELS.length} levels are valid and uniquely solvable.${RESET}`);

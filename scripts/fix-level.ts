/**
 * Suggests the smallest set of cell flips that makes a level uniquely
 * solvable by logic. Usage:
 *
 *   npm run levels:fix -- <id>
 *
 * Prints the flips and the corrected art; paste it into the level's art
 * (then check the picture still reads well with `npm run levels:preview`).
 */
import { LEVELS } from "../src/content/registry";
import { uniquify } from "../src/game/uniquify";

const id = process.argv[2];
const level = LEVELS.find((l) => l.id === id);
if (!level) {
  console.error(`Usage: npm run levels:fix -- <id>   (known: ${LEVELS.map((l) => l.id).join(", ")})`);
  process.exit(1);
}

const { art, flips, solved } = uniquify(level.art);
if (flips.length === 0 && solved) {
  console.log(`✓ ${id} is already uniquely solvable.`);
  process.exit(0);
}
console.log(solved ? `✓ ${flips.length} flip(s) make ${id} uniquely solvable:` : `✗ could not fully fix ${id} (tried ${flips.length} flips):`);
for (const f of flips) console.log(`   row ${f.row}, col ${f.col}: "${f.from}" → "${f.to}"`);
console.log("\n  art: [");
for (const row of art) console.log(`    "${row}",`);
console.log("  ],");

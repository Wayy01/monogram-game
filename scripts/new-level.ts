/**
 * Scaffolds a new level folder from `src/content/levels/_template` and
 * registers it. Usage:
 *
 *   npm run levels:new -- <id> "<Name>"
 *   npm run levels:new -- frostling "Frostling"
 */
import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [id, ...nameParts] = process.argv.slice(2);
const name = nameParts.join(" ").trim();

if (!id || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || !name) {
  console.error('Usage: npm run levels:new -- <kebab-id> "<Display Name>"');
  process.exit(1);
}

const root = join(process.cwd(), "src/content/levels");
const existing = readdirSync(root).filter((d) => /^\d+-/.test(d));
if (existing.some((d) => d.replace(/^\d+-/, "") === id)) {
  console.error(`A level with id "${id}" already exists.`);
  process.exit(1);
}
const nextNumber = Math.max(0, ...existing.map((d) => Number.parseInt(d, 10))) + 1;
const folder = `${String(nextNumber).padStart(2, "0")}-${id}`;
const dest = join(root, folder);
if (existsSync(dest)) {
  console.error(`${folder} already exists.`);
  process.exit(1);
}

cpSync(join(root, "_template"), dest, { recursive: true });

const component = name.replace(/[^A-Za-z0-9]+(.)?/g, (_, c: string | undefined) => (c ? c.toUpperCase() : "")).replace(/^./, (c) => c.toUpperCase());
const variable = component.charAt(0).toLowerCase() + component.slice(1);
for (const file of ["level.ts", "illustration.tsx"]) {
  const path = join(dest, file);
  const text = readFileSync(path, "utf8")
    .replaceAll("__ID__", id)
    .replaceAll("__NAME__", name)
    .replaceAll("TemplateArt", `${component}Art`)
    .replace(/\/\*\n \* TEMPLATE[\s\S]*?\*\/\n/, "");
  writeFileSync(path, text);
}

const indexPath = join(root, "index.ts");
let index = readFileSync(indexPath, "utf8");
index = index.replace("// @level-imports", `import ${variable} from "./${folder}/level";\n// @level-imports`);
index = index.replace("  // @level-list", `  ${variable},\n  // @level-list`);
writeFileSync(indexPath, index);

console.log(`✓ Created src/content/levels/${folder}/ and registered it as level ${nextNumber}.`);
console.log("  Next: draw the art in level.ts, the SVG in illustration.tsx, then run:");
console.log("    npm run levels:check");
console.log(`    npm run levels:preview -- ${id}`);

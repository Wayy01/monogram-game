/**
 * Renders a visual proof sheet for levels: the puzzle with clues, the
 * coloured pixel art, and the illustration (full colour + silhouette).
 *
 *   npm run levels:preview              # all levels
 *   npm run levels:preview -- emberfox  # one or more ids
 *
 * Writes PNGs to .level-previews/ (git-ignored). Needs a Playwright Chromium:
 * `npx playwright install chromium`, or set PLAYWRIGHT_CHROMIUM_EXECUTABLE.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";

import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright";

import { InkPicture } from "../src/components/familiar/ink-picture";
import { LEVELS, type Level } from "../src/content/registry";
import type { IllustrationProps } from "../src/content/types";

const ids = process.argv.slice(2);
const selected = ids.length ? LEVELS.filter((l) => ids.includes(l.id)) : LEVELS;
if (ids.length && selected.length !== ids.length) {
  console.error(`Unknown level id(s): ${ids.filter((id) => !LEVELS.some((l) => l.id === id)).join(", ")}`);
  process.exit(1);
}

function puzzleTable(level: Level) {
  const maxCol = Math.max(...level.clues.cols.map((c) => c.length), 1);
  const rows: string[] = [];
  for (let i = 0; i < maxCol; i++) {
    rows.push(
      `<tr><td></td>${level.clues.cols
        .map((c) => `<td class="clue">${c[c.length - maxCol + i] ?? (i === maxCol - 1 && c.length === 0 ? 0 : "")}</td>`)
        .join("")}</tr>`,
    );
  }
  level.solution.forEach((row, r) => {
    rows.push(
      `<tr><td class="clue row">${level.clues.rows[r]!.join(" ") || 0}</td>${row
        .map((f, c) => `<td class="cell${f ? " on" : ""}${c % 5 === 4 ? " ec" : ""}${r % 5 === 4 ? " er" : ""}"></td>`)
        .join("")}</tr>`,
    );
  });
  return `<table class="puzzle">${rows.join("")}</table>`;
}

const cards = await Promise.all(
  selected.map(async (level) => {
    const Art = (await level.illustration()).default as ComponentType<IllustrationProps>;
    const full = renderToStaticMarkup(createElement(Art, { animated: false, className: "art-box" }));
    const silhouette = renderToStaticMarkup(createElement(Art, { animated: false, className: "art-box sil" }));
    const pixels = renderToStaticMarkup(createElement(InkPicture, { level, className: "pix" }));
    return `
      <section class="card" id="card-${level.id}" style="--accent:${level.elementStyle.accent}">
        <h2>${String(level.number).padStart(2, "0")} · ${level.name} <small>${level.id} — ${level.width}×${level.height} — ${level.element} — difficulty ${level.difficulty}</small></h2>
        <div class="row">
          ${puzzleTable(level)}
          <div class="col">${pixels}<span>inked reveal</span></div>
          <div class="col"><div class="stage">${full}</div><span>illustration</span></div>
          <div class="col"><div class="stage night">${silhouette}</div><span>silhouette</span></div>
        </div>
      </section>`;
  }),
);

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
  body { margin: 0; padding: 24px; background: #ddd6c6; font-family: system-ui, sans-serif; color: #161412; }
  .card { background: #f7f3ea; border: 3px solid #161412; border-radius: 20px; padding: 20px; margin-bottom: 24px; width: max-content; }
  h2 { margin: 0 0 14px; font-size: 20px; } small { color: #8b857a; font-weight: 400; font-size: 13px; }
  .row { display: flex; gap: 20px; align-items: flex-start; }
  .col { display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 12px; color: #57524a; }
  .puzzle { border-collapse: collapse; background: #f6ecd3; color: #33244f; border-radius: 10px; font-weight: 700; font-size: 11px; }
  .puzzle td { width: 18px; height: 18px; text-align: center; padding: 0; }
  .puzzle td.row { width: auto; text-align: right; padding: 0 6px; white-space: nowrap; }
  .cell { border: 1px solid #cdb88c; background: #fffaf0; }
  .cell.on { background: #3b2d86; } .cell.ec { border-right: 2px solid #8c6d3f; } .cell.er { border-bottom: 2px solid #8c6d3f; }
  .pix { width: 220px; height: 220px; border: 2px solid #161412; }
  .stage { width: 300px; height: 300px; border: 2px solid #161412; background: #f7f3ea; }
  .stage.night { background: #eee8da; }
  .art-box { width: 100%; height: 100%; display: block; }
  .sil { filter: brightness(0); }
</style></head><body>${cards.join("")}</body></html>`;

const outDir = join(process.cwd(), ".level-previews");
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch(
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {},
);
const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1.5 });
await page.setContent(html);
for (const level of selected) {
  const file = join(outDir, `${level.id}.png`);
  await page.locator(`#card-${level.id}`).screenshot({ path: file });
  console.log(`✓ ${file}`);
}
await browser.close();

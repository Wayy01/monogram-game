# Adding levels to Glimmergrid

Every level is **one folder with two files**. Nothing else in the app needs to change: the map, the Grimoire, routing, saving and the victory screen all read from the level registry.

```
src/content/levels/
├── index.ts                ← the registry (order = order in the game)
├── _template/              ← copied by the scaffolder
├── 01-sproutling/
│   ├── level.ts            ← data: puzzle art, ink palette, names, lore, difficulty
│   └── illustration.tsx    ← hand-inked SVG familiar shown when the puzzle is solved
└── …20-stormcoil/
```

## TL;DR

```bash
npm run levels:new -- frostling "Frostling"   # scaffold + register
# edit src/content/levels/21-frostling/level.ts and illustration.tsx
npm run levels:check                           # must print ✓ for every level
npm run levels:fix -- frostling                # if not: suggests the fewest cell flips to fix it
npm run levels:preview -- frostling            # PNG proof sheet in .level-previews/
npm test                                       # registry tests (uniqueness, solvability…)
```

> `levels:preview` needs a Playwright Chromium (`npx playwright install chromium`), or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to an existing Chrome/Chromium binary.

---

## The art direction: ink manga

Everything is **black ink on warm paper**, with screentone dots instead of gradients, hard offset shadows instead of glows, and **one vermilion red accent**. Never use soft gradients, glows, or pastel colour fills. When in doubt: would it look right printed in a black-and-white manga with one spot colour?

## 1. `level.ts`

```ts
import { defineLevel } from "../../define-level";

export default defineLevel({
  id: "frostling",              // URL + database key. kebab-case. NEVER rename after release.
  name: "Frostling",            // revealed only after solving
  epithet: "Breath of the First Snow",
  chapter: "mistpeak",          // id from src/content/chapters.ts
  element: "frost",             // src/content/elements.ts (small coloured-ink accent)
  difficulty: 3,                // 1 gentle … 5 expert; levels:check prints a computed rating to compare
  intro: "Frost feathers bloom on a window that isn't there.",   // shown before solving
  lore: "Two to four sentences, whimsical and warm.",             // shown after solving
  art: [
    "..#..",
    ".#t#.",
    "#trt#",
    ".#t#.",
    "..#..",
  ],
  palette: { ".": "paper", "#": "ink", t: "tone", r: "red" },
  hearts: 3,                    // optional, guided mode only (default 3)
  hints: 3,                     // optional (default 3)
  illustration: () => import("./illustration"),
});
```

### Art rules

- One string per row, one character per cell, all rows the same length.
- `.` is a blank cell. **Any other character is a filled cell.** The character only picks the fill used when the solved picture is re-inked, so you can mix fills freely without changing the puzzle.
- Size: 5×5 up to 30×30. Boards from 20×20 up get pinch-zoom on phones automatically.

### Palette = ink tokens

| Token | Looks like | Use for |
| --- | --- | --- |
| `ink` | solid black | pupils, hair, silhouettes, line art |
| `paper` | white, outlined in ink | faces, bellies, highlights |
| `tone` | medium screentone dots | fur, shading, body colour |
| `tone-light` | light dots | skies, moons, soft areas |
| `tone-dense` | heavy dots | deep shadow |
| `hatch` | diagonal hatching | scales, wood, armour |
| `red` | vermilion | **one** accent per picture: a flame, a scarf, a cheek |

`palette["."]` is the background behind the picture (`paper` unless you have a reason).

### How the solved picture is drawn

When the player finishes, `src/game/trace.ts` turns each palette region into smooth brush shapes (marching squares + rounded corners), fills them with the token, and inks every boundary. That means:

- Holes (blank cells inside a shape) become paper areas with an ink outline, so they read as **eyes, spots and folds**.
- 1-cell-wide lines become flowing brush strokes. **Line-art puzzles look great and play hard.**
- Two filled regions with different tokens get an ink line between them, so colour changes show up even though the puzzle itself only sees filled vs blank.

### Difficulty

Only the filled/blank pattern matters to the solver. Rules of thumb for a strong solver:

| Wanted | Do this |
| --- | --- |
| Gentle (1–2) | small grids, big solid shapes, clues near the grid size |
| Tricky (3) | 15×15+, holes for features, a few thin parts |
| Hard (4) | 20×20–25×25, ~30–50 % filled, several thin lines |
| Expert (5) | 25×25–30×30 **line art**: 1-cell strokes, ~25–35 % filled, few big clues. Aim for 10+ logic passes in `levels:check` |

`npm run levels:check` prints the logic passes and a computed rating (1–5) next to your authored `difficulty`, and warns if they are far apart.

### The puzzle must be uniquely solvable by logic

`levels:check` line-solves the clues. If any cell can't be deduced without guessing, it fails and prints the grid with `?` on the ambiguous cells. Then run:

```bash
npm run levels:fix -- frostling
```

It greedily flips the fewest cells (preferring the edges of shapes) until the puzzle is uniquely solvable, and prints the corrected art. Paste it in and check the preview still reads well. Manual fixes that usually work:

| Symptom (cells marked `?`) | Fix |
| --- | --- |
| Thin diagonal lines (antennae, whiskers) | Thicken one end, add a knob, or make it an L-shape |
| Two mirror-image corners (ears, wing tips) | Make one row/column differ: a notch, an extra cell |
| A 2×2 "checkerboard" swap | Fill or clear one of the four cells |
| Perfectly symmetric faces | Break the symmetry somewhere small (a scar, a tuft, a tilted ear) |

## 2. `illustration.tsx`

The illustration is the reward, a hand-inked manga drawing of the familiar. It is plain React returning an `<svg>`. Everything is code, with no image files. Use the **ink kit** in `src/content/ink.tsx`:

```tsx
import { useId } from "react";
import { INK, InkDefs, PAPER, RED, rough, Sparkle, tone } from "../../ink";
import type { IllustrationProps } from "../../types";

export default function FrostlingArt({ className = "", animated = true, title = "Frostling" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;            // unique ids per instance
  const body = "M200 150C270 150 310 200 310 256 …Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs><InkDefs u={u} /></defs>                  {/* screentones + brush filters */}
      <ellipse cx="200" cy="356" rx="110" ry="12" fill={tone(u)} />   {/* ground shadow */}
      <g className="a-bob" filter={rough(u)}>           {/* hand-inked wobble */}
        <path d={body} fill={PAPER} />                  {/* 1. paper fill   */}
        <path d="…shadow side…" fill={tone(u)} />       {/* 2. screentone   */}
        <path d={body} fill="none" stroke={INK} strokeWidth="6" />  {/* 3. outline on top */}
        …eyes: INK ellipses with two PAPER highlights inside <g className="a-blink">…
      </g>
    </svg>
  );
}
```

### Contract (must follow)

- `viewBox="0 0 400 400"`, root class `art`, `data-still` when `animated` is false, `role="img"` + `aria-label`.
- Transparent background. Keep the creature inside roughly x 30–370, y 30–370, centred around (200, 220).
- **Every `id` (patterns, filters, clip paths) goes through `u()`**. Twenty copies render on the Grimoire page at once.
- It must read as a **solid black silhouette** (sleeping familiars are shown that way). A distinctive outline matters more than inner detail.
- The victory screen "inks" the drawing in: every stroked shape draws itself, then fills fade in. This works automatically. Just keep outlines as strokes (not filled outline shapes).

### Ink house style

- **Line weights:** outer contour 5–6, inner lines 3–4, details and hatching 2–2.5. Round caps and joins.
- **Draw order:** paper fill → screentone shading on the shadow side → outline. Then the outlines stay crisp on top.
- **Spot blacks:** at least one solid-black area (hair, mask, pupils, markings) for contrast.
- **Eyes:** big black ovals, a large paper highlight top-left and a small one bottom-right.
- **Red:** exactly one accent idea (blush hatching, a flame, a scarf, a leaf, a pearl).
- **Chibi proportions:** big head, small body, stubby limbs.
- **Kit extras:** `Sparkle` (4-point ink star), `FocusLines` (manga speed lines), `toneLight`, `toneDense`, `hatch`, `toneRed`, `brush` (dry-brush filter for big blacks).

### Idle-animation classes (`src/styles/art.css`)

| Class | Motion | Typical use |
| --- | --- | --- |
| `a-bob` | gentle float | whole creature |
| `a-breathe` | squash & stretch from the feet | body |
| `a-blink` | blink every 5 s | eye group |
| `a-sway` / `a-sway-r` | rotate ±4° | leaves, tails, whiskers |
| `a-flap` | wing beat | wings (mirror the right wing with `transform="translate(400 0) scale(-1 1)"` on a wrapper and reuse `a-flap`) |
| `a-flicker` | flame flicker | fire |
| `a-wiggle` | little wobble | ears, paws, tongues |
| `a-twinkle` / `a-drift` / `a-glow` / `a-swim` | sparkle, rise, pulse, drift | particles, ripples, fish |
| `d1`…`d5` | negative delays | de-synchronise copies |

To pivot around a specific point add `style={{ transformBox: "view-box", transformOrigin: "200px 350px" }}`. CSS transforms override the SVG `transform` attribute, so if you need both, put the attribute on a wrapper `<g>`.

## 3. Register it

`npm run levels:new` does this for you. By hand: import the level in `src/content/levels/index.ts` above `// @level-imports` and add it to the array above `// @level-list`. **Array order is game order**, and levels unlock one after another.

Never reorder or rename shipped levels: player progress is stored by `id`.

## 4. New chapters, elements and scenery

- **Chapter:** add an entry to `src/content/chapters.ts` and point levels at its `id`. The map automatically draws a new manga page for it. `scenery` picks the props and backdrop: `forest`, `mountain`, `shrine`, `abyss` (inverted black page). The prop tables are `SCENERY` in `src/components/map/world-map.tsx`, and the props themselves are in `src/components/map/props.tsx`.
- **Element:** add the id to `ElementId` in `src/content/types.ts` and its ink accent to `src/content/elements.ts`.
- The "to be continued" card at the bottom of the map is `ComingSoon` in `world-map.tsx`.

## 5. Checklist

- [ ] `npm run levels:check` passes, and the computed difficulty is close to the authored one
- [ ] `npm run levels:preview -- <id>`: the inked reveal reads as the creature, the illustration matches the house style, the silhouette is recognisable
- [ ] `npm test`, `npm run typecheck` and `npm run lint` pass
- [ ] The `id` is new and kebab-case. No shipped ids were renamed or reordered.

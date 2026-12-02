# AGENTS.md: working on Glimmergrid

Glimmergrid is an original nonogram (picross) game for the web, drawn in an **ink manga** style: black ink on warm paper, screentone dots, brush lines and one vermilion accent. Players solve picture-logic puzzles across a world map (20 levels in 4 chapters, 5×5 up to 30×30 expert line-art). Each solved puzzle is re-inked as a smooth brush drawing and "awakens" a familiar with a hand-inked SVG illustration, which goes into the Grimoire.

**Most tasks will be "add more levels".** Read [`docs/ADDING_LEVELS.md`](docs/ADDING_LEVELS.md) first; it covers the whole workflow and the art style.

## Stack

- Next.js 16 (App Router, Turbopack, React Compiler, typed routes) + React 19.3 (`<ViewTransition>`)
- Tailwind CSS v4 (ink/paper tokens + `panel`, `pop`, `tone`, `focus-lines`, `sfx` utilities in `src/app/globals.css`), plain CSS for the board and art animations (`src/styles/`)
- Fonts: Dela Gothic One (cover titles/SFX), Yuji Syuku (brush names), Zen Kaku Gothic New (UI + clue numbers)
- Motion (`motion/react`) for overlay and HUD springs
- Zustand: one vanilla store per puzzle (`src/game/store.ts`) plus a persisted settings store
- Postgres via Drizzle ORM (`postgres` driver). Anonymous players are identified by an httpOnly cookie set in `src/proxy.ts`
- Vitest for the engine, solver and level validation; Playwright for level previews

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | dev server |
| `npm run build` / `npm start` | production build / serve |
| `npm test` | unit tests, including **every level is valid and uniquely solvable** |
| `npm run typecheck` / `npm run lint` | TS / ESLint |
| `npm run levels:new -- <id> "<Name>"` | scaffold and register a new level |
| `npm run levels:check` | validate all levels (art, palette, unique logical solution) and print a computed difficulty |
| `npm run levels:fix -- <id>` | suggest the fewest cell flips that make a picture uniquely solvable |
| `npm run levels:preview [-- <id>…]` | render proof PNGs to `.level-previews/` |
| `npm run db:generate` | create a SQL migration after editing `src/lib/db/schema.ts` |
| `npm run db:migrate` | apply migrations to `DATABASE_URL` |

`DATABASE_URL` lives in `.env.local` (git-ignored; see `.env.example`). **Never commit credentials.**

## Map of the code

```
src/
├── app/                       routes (server components) + server actions
│   ├── page.tsx               title screen
│   ├── map/page.tsx           world map
│   ├── play/[levelId]/        the puzzle screen
│   ├── grimoire/              collection of familiars
│   └── actions.ts             saveGame / completeLevel / resetProgress (validated)
├── content/                   ← GAME CONTENT (levels, chapters, elements)
│   ├── levels/NN-id/          one folder per level: level.ts + illustration.tsx
│   ├── levels/index.ts        registry; array order = game order
│   ├── registry.ts            derived data (clues, ink regions, unlock rules)
│   ├── ink.tsx                the ink kit: colours, screentones, brush filters, Sparkle, FocusLines
│   └── chapters.ts, elements.ts, types.ts
├── game/                      pure TS engine, no React (unit tested)
│   ├── solver.ts              line solver (validation, hints, difficulty rating)
│   ├── engine.ts              rules for both modes, save encoding, auto-cross, clue state, stars
│   ├── store.ts               zustand store: strokes, undo/redo, hints, game events
│   ├── trace.ts               pixel mask → smooth ink outlines (the solved-picture reveal)
│   └── uniquify.ts            greedy fixer behind `levels:fix`
├── components/
│   ├── game/                  board, HUD, toolbar, intro/victory/defeat overlays
│   ├── map/                   world map + scenery props
│   ├── grimoire/, familiar/   collection UI, lazy illustration loader (+ ink-on draw animation), InkPicture
│   ├── scenery/               title scene, starfield, motes
│   └── ui/                    buttons, native <dialog>, icons
├── lib/                       db (schema/client), progress queries, audio synth, haptics, settings
├── styles/                    board.css, art.css (idle animations), transitions.css
└── proxy.ts                   assigns the anonymous player cookie
```

## Rules of the game (as implemented)

- **Classic mode (default):** nothing is checked. Undo/redo work per stroke. A clue turns red only when the player's own marks make that line impossible. The puzzle is won when the filled cells exactly match the picture.
- **Guided mode:** every move is checked. A wrong fill or cross costs one of 3 hearts and shows the truth. At 0 hearts the puzzle is lost.
- Drags lock to one row/column and show a live run counter. Right-click marks. Pinch, ctrl+wheel or the zoom button enlarge big boards, and the clues stay sticky.
- When a line's drawn runs match its clues, it auto-crosses (setting). Lines with no filled cells start crossed.
- Hints: in classic mode they first erase wrong marks. Otherwise they reveal everything logic can deduce in the most informative line.
- Stars: classic 3/2/1 for 0/1/2+ hints; guided 3/2/1 for 0/1/2+ (mistakes + hints). Best stars, time, fewest hints and fewest mistakes are kept per level.
- Level *n* unlocks when level *n − 1* is completed.

## Conventions

- Level `id`s are permanent database keys: **never rename or reorder shipped levels**; append new ones.
- Keep `src/game` free of React/DOM imports.
- Art direction is ink manga: ink, paper, screentone, one red accent, hard offset shadows. No gradients or glows in UI or art. Use the tokens and utilities in `globals.css` and the ink kit in `src/content/ink.tsx`.
- Illustrations: `viewBox 0 0 400 400`, all ids through `useId()`, paper fill → tone → ink outline, shared `a-*` animation classes, and they must read as a black silhouette.
- Interactive UI must work with touch, mouse and keyboard (the board supports arrows, Space/F/X, H for hint, T to switch tool).
- Respect `prefers-reduced-motion` (handled globally in `globals.css`; don't override it).
- Database schema changes: edit `src/lib/db/schema.ts`, run `npm run db:generate`, commit the generated SQL in `drizzle/`, then `npm run db:migrate`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

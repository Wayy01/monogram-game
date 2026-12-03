# AGENTS.md: working on Glimmergrid

Glimmergrid is an original nonogram (picross) game for the web, drawn in an **ink manga** style: black ink on warm paper, screentone dots, brush lines and one vermilion accent. Players solve picture-logic puzzles across a world map (25 levels in 5 chapters, 5×5 up to 30×30 expert line-art). Each solved puzzle is re-inked as a smooth brush drawing and "awakens" a familiar with a hand-inked SVG illustration, which goes into the Grimoire.

Around the story levels: each chapter ends in a **manga page** (a finale split into panel puzzles), there is a generated **Daily Inkblot**, awakened familiars lend **charms**, 3-star clears unlock each familiar's **tale**, and a **recovery code** moves progress between devices.

The cosy layer: a **companion** familiar reacts under the board, familiars can be **petted** in the Grimoire and grow **affection** (hearts unlock accessories), they send **letters** and chat on the map, there is a **sticker book**, a **Studio** of unlockable stamps / papers / accent inks, **postcards**, musical line completions and "did you know?" **fun facts**.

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
│   ├── map/page.tsx           world map (+ daily card)
│   ├── play/[levelId]/        the puzzle screen for story levels
│   ├── page/[pageId]/         a chapter-finale manga page, and [panel]/ to play one panel
│   ├── daily/                 today's inkblot (UTC)
│   ├── studio/                unlockable stamps, papers and accent inks
│   ├── grimoire/              collection of familiars, charms and tales (?tale=<id> opens one)
│   └── actions.ts             saveGame / completeLevel / pet / sticker / resetProgress / recovery code + restore (validated)
├── content/                   ← GAME CONTENT (levels, chapters, elements)
│   ├── levels/NN-id/          one folder per level: level.ts (incl. its tale) + illustration.tsx
│   ├── levels/index.ts        registry; array order = game order
│   ├── pages/                 chapter-finale manga pages (one per chapter) + registry
│   ├── registry.ts            derived data: levels, pages/panels, getPuzzle(id), unlock rules, ink regions
│   ├── puzzle.ts              the shared Puzzle shape every board plays (level, panel or daily)
│   ├── charms.ts              element → charm (name, blurb, effect), withCharm()
│   ├── daily.ts               daily inkblot: date keys, size by weekday, names, streaks
│   ├── voices.ts              every familiar's lines, letters, chirp pitch and folklore fact
│   ├── bonds.ts, accessories.tsx  affection → hearts → accessories (+ where each sits on each familiar)
│   ├── stats.ts               PlayerStats: what stickers and Studio unlocks are measured against
│   ├── stickers.ts, studio.ts sticker book; stamps / papers / accents and their unlock goals
│   └── facts.ts               "did you know?" facts and solving tips
│   ├── ink.tsx                the ink kit: colours, screentones, brush filters, Sparkle, FocusLines
│   └── chapters.ts, elements.ts, types.ts
├── game/                      pure TS engine, no React (unit tested)
│   ├── solver.ts              line solver (validation, hints, difficulty rating)
│   ├── engine.ts              rules for both modes, save encoding, auto-cross, clue state, stars
│   ├── store.ts               zustand store: strokes, undo/redo, hints, game events
│   ├── trace.ts               pixel mask → smooth ink outlines (the solved-picture reveal)
│   ├── charm.ts               charm effects: which cells a charm reveals, heart/hint bonuses
│   ├── inkblot.ts             seeded symmetric blot generator (+ uniquify) for the daily
│   └── uniquify.ts            greedy fixer behind `levels:fix`
├── components/
│   ├── game/                  board, HUD, toolbar, companion, intro/victory/defeat overlays, play-target (level | panel | daily)
│   ├── studio/, letters.tsx, sticker.tsx, look-manager.tsx (applies the Studio look to <html>)
│   ├── page/                  the manga-page view
│   ├── map/                   world map + scenery props
│   ├── grimoire/, familiar/   collection UI, lazy illustration loader (+ ink-on draw animation), InkPicture
│   ├── scenery/               title scene, starfield, motes
│   └── ui/                    buttons, native <dialog>, icons
├── lib/                       db (schema/client), progress queries (+ daily standing, bonds, stickers, recovery merge), recovery codes, postcards, audio, haptics, settings
├── styles/                    board.css, art.css (idle animations), transitions.css
└── proxy.ts                   assigns the anonymous player cookie
```

## Rules of the game (as implemented)

- **Classic mode (default):** nothing is checked. Undo/redo work per stroke. A clue turns red only when the player's own marks make that line impossible. The puzzle is won when the filled cells exactly match the picture.
- **Guided mode:** every move is checked. A wrong fill or cross costs one of 3 hearts and shows the truth. At 0 hearts the puzzle is lost.
- Drags lock to one row/column and show a live run counter. **Nothing is painted until the drag is let go**: while dragging, the stroke is a preview (pale marks with a red edge) that can grow and shrink freely, the clues judge the previewed board (a red clue / red counter means the stroke breaks that line, a ✓ means it completes it) and the crosses auto-cross would add are shown faintly. Releasing commits the stroke as one undo step; in guided mode that is also when it is checked and hearts are lost. A second finger or a cancelled pointer drops the preview. Right-click marks. Pinch, ctrl+wheel or the zoom button enlarge big boards, and the clues stay sticky.
- When a line's drawn runs match its clues, it auto-crosses (setting). Lines with no filled cells start crossed.
- Hints: in classic mode they first erase wrong marks. Otherwise they reveal everything logic can deduce in the most informative line.
- Stars: classic 3/2/1 for 0/1/2+ hints; guided 3/2/1 for 0/1/2+ (mistakes + hints). Best stars, time, fewest hints and fewest mistakes are kept per level.
- **Everything is unlocked:** every level, chapter and finale page can be played from the start (`EVERYTHING_UNLOCKED` in `src/content/registry.ts`; set it to `false` to bring back "level *n* opens when level *n − 1* is solved"). The map still marks the first unsolved level as the current one.
- **Every story level has at least one full row or column** (a ground line, a beam, a sea line, wings tip to tip…) so there is always an obvious first stroke. `levels:check` and the tests enforce it; aim for 1–3.
- **Restart** (↺ at the right end of the bottom toolbar / Shift+R) is instant with no confirmation. In classic mode the next undo brings the old board back.
- **Charms:** on a level's or panel's intro, pick an awakened familiar from the charm cards (each shown in its element's environment). Its element decides the perk (`src/content/charms.ts`): ink the fullest row/column, cross the border blanks, reveal a centre patch, +1 heart (guided only), +1 hint… In the puzzle the familiar sits on the artboard as a draggable token (`charm-token.tsx`); board-changing charms are **cast by dropping it on the board** (or Enter on the token), and the gift ripples out from where it lands. It is not undoable, a quick reset asks for it again, and saves remember an uncast charm (`cast: false`). Heart / hint charms count as cast from the start. A charmed clear completes the puzzle and unlocks what's next, but records **0 stars and no records**; it earns a seal (`charm_id`) instead. Not available on the daily.
- **The artboard** (`artboard.tsx`): the board sits on endless dotted paper, Excalidraw style. Wheel / two-finger scroll pans, Ctrl/⌘ + wheel and pinch zoom around the pointer, dragging the empty paper or the clue margins (or with the middle button) pans, with momentum after a flick on touch. Mouse-wheel notches ease; trackpads and fingers follow 1:1. Clues are part of the board (never sticky). Z toggles fit/zoom, + / − / 0 zoom and fit, and the board steps back to fit when it is solved. The header and toolbar float above it.
- **Environments** (`environment.tsx`): every board sits in its chapter's scenery (forest, mountain, shrine, abyss, harbor); a charm brings its element's world instead (embers, snow, tide pools, moon and stars…), the daily an ink-splashed sheet. A faint wash + drifting particles in screen space, and scenery drawn around the board in world space.
- **Tales** unlock at 3 stars (so never through a charm).
- **Chapters:** Whisperwood, Mistpeak Pass, Moonlit Shrine, The Inkwell Abyss, Lantern Harbor (map scenery: forest, mountain, shrine, abyss, harbor).
- **Manga pages** are open from the start too (with `EVERYTHING_UNLOCKED` off they open once every level in their chapter is awake). They never gate the next chapter. Panels can be solved in any order.
- **Daily inkblot:** one per UTC day, sized by weekday (Mon–Tue 10, Wed–Fri 15, Sat–Sun 20). Ranked by time + 30 s per hint, using the **first** clear only. Today's and yesterday's dailies are playable; streaks count consecutive solved days.
- **Puzzle ids** in `level_progress.level_id`: level slugs, `pg-<page id>-<n>` for panels, `daily-YYYY-MM-DD` for dailies. All of them are permanent keys.
- **Recovery codes** (Settings → Backup): 16 Crockford-base32 characters, created on first view. Restoring on another device merges that device's progress, bonds and stickers into the code's player (best of both) and switches the cookie.
- **Affection** (`familiar_bonds`): +2 when a familiar's own puzzle is solved, +2 when its charm helps, +1 when it was your companion, +1 for the first pet of the (UTC) day. Hearts and accessory unlocks are in `src/content/bonds.ts`.
- **Stickers** (`player_stickers`): goal stickers are re-checked on the server after every clear and pet; event stickers come from the clear (local hour, speed, hints, hearts left) or from two whitelisted browser events (postcard, Studio).
- **Per-device** (localStorage settings): Studio look, companion choice, accessories, letters. The look is set on `<html data-stamp/paper/accent>` by a boot script before first paint. Illustrations use `INK`/`PAPER`/`RED` from the ink kit, which are CSS variables with fallbacks, so papers and accents recolour the art too.

## Conventions

- Level `id`s are permanent database keys: **never rename or reorder shipped levels**; append new ones. The same goes for manga page ids and the order of their panels.
- Every level needs a `tale` (2–4 paragraphs), a `VOICES` entry in `src/content/voices.ts` and an `ACCESSORY_ANCHORS` entry in `src/content/accessories.tsx`. `levels:check` and the tests enforce them.
- Sticker ids and Studio ids are permanent keys too (stickers live in the database, looks in saved settings).
- Fun facts and folklore must be true. If unsure, leave it out.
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

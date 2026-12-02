<img src="assets/icon.svg" width="64" height="64" alt="">

# Glimmergrid: An Ink Nonogram Tale

An original nonogram (picross) game for the web, drawn in an ink manga style: black ink on paper, screentones, brush lines and one vermilion accent. Solve hand-crafted picture-logic puzzles across five chapters to wake twenty-five sleeping familiars. Each one is a hand-inked SVG illustration, drawn entirely in code.

- **25 puzzles** from gentle 5×5 sketches to 30×30 expert line-art, each verified to have exactly one solution reachable by logic and rated for difficulty
- **Classic mode** for experienced solvers: nothing is checked, undo/redo, impossible lines turn red. **Guided mode** checks every move and uses hearts
- Drag-to-paint with axis lock and a live run counter, mark tool, auto-cross, per-clue progress, pinch/ctrl-wheel zoom with sticky clues
- Solved pictures are re-inked as smooth brush drawings, and the familiar inks itself in on the victory screen
- **Daily Inkblot**: one generated, uniquely solvable Rorschach-style blot per day, the same for everyone, with a leaderboard rank and a streak
- **Manga-page finales**: each chapter ends in a manga page split into panel puzzles; solve them all to reveal the page
- **Familiar charms**: take an awakened familiar into a puzzle for a perk (an inked row, an extra heart…). Charmed clears earn a seal instead of stars
- **Tales**: every familiar has a short story in the Grimoire, unlocked by a 3-star clear
- **Cosy bits**: a companion familiar that cheers you on, petting and affection hearts (which unlock accessories), letters from your familiars, map chatter, a sticker book, shareable postcards, musical line completions and "did you know?" facts
- **Studio**: unlockable cell stamps (paw prints, sakura, hanko…), paper themes (kraft, newsprint, night ink) and accent inks
- World map drawn as manga pages, Grimoire collection, stars, best times, instant restart (undoable in classic mode)
- Progress saved to Postgres with anonymous cookie-based players, resumable boards, and a **recovery code** to bring progress to another device
- Synthesised sound (Web Audio, no files), haptics, full keyboard play, reduced-motion support

## Getting started

```bash
cp .env.example .env.local      # then set DATABASE_URL
npm install
npm run db:migrate              # creates / updates the players + level_progress tables
npm run dev                     # http://localhost:3000
```

## Adding levels

```bash
npm run levels:new -- frostling "Frostling"
npm run levels:check
npm run levels:fix -- frostling      # only if the check says it's ambiguous
npm run levels:preview -- frostling
```

The whole workflow, art rules and house style are in [docs/ADDING_LEVELS.md](docs/ADDING_LEVELS.md). Architecture and conventions for contributors and AI agents are in [AGENTS.md](AGENTS.md).

## Scripts

| | |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm test` | Vitest: engine, solver, charms, the inkblot generator, and every level's and panel's validity |
| `npm run typecheck` / `lint` | TypeScript / ESLint |
| `npm run levels:*` | `new`, `check`, `fix`, `preview` |
| `npm run db:generate` / `db:migrate` / `db:studio` | Drizzle migrations |

Built with Next.js 16, React 19, Tailwind CSS 4, Motion, Zustand, Drizzle ORM and PostgreSQL.

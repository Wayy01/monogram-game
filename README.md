<img src="assets/icon.svg" width="64" height="64" alt="">

# Glimmergrid: An Ink Nonogram Tale

An original nonogram (picross) game for the web, drawn in an ink manga style: black ink on paper, screentones, brush lines and one vermilion accent. Solve hand-crafted picture-logic puzzles across four chapters to wake twenty sleeping familiars. Each one is a hand-inked SVG illustration, drawn entirely in code.

- **20 puzzles** from gentle 5×5 sketches to 30×30 expert line-art, each verified to have exactly one solution reachable by logic and rated for difficulty
- **Classic mode** for experienced solvers: nothing is checked, undo/redo, impossible lines turn red. **Guided mode** checks every move and uses hearts
- Drag-to-paint with axis lock and a live run counter, mark tool, auto-cross, per-clue progress, pinch/ctrl-wheel zoom with sticky clues
- Solved pictures are re-inked as smooth brush drawings, and the familiar inks itself in on the victory screen
- World map drawn as manga pages, Grimoire collection, stars, best times
- Progress saved to Postgres with anonymous cookie-based players and resumable boards
- Synthesised sound (Web Audio, no files), haptics, full keyboard play, reduced-motion support

## Getting started

```bash
cp .env.example .env.local      # then set DATABASE_URL
npm install
npm run db:migrate              # creates the players + level_progress tables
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
| `npm test` | Vitest: engine, solver, and every level's validity |
| `npm run typecheck` / `lint` | TypeScript / ESLint |
| `npm run levels:*` | `new`, `check`, `fix`, `preview` |
| `npm run db:generate` / `db:migrate` / `db:studio` | Drizzle migrations |

Built with Next.js 16, React 19, Tailwind CSS 4, Motion, Zustand, Drizzle ORM and PostgreSQL.

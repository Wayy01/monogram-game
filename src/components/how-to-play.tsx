import { HeartGem } from "./ui/icons";

function MiniRow({ clue, cells }: { clue: string; cells: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-10 text-right font-sans text-base font-black tabular-nums">{clue}</span>
      <div className="flex border-2 border-ink bg-[#fbf8f1]">
        {[...cells].map((c, i) => (
          <span key={i} className="relative grid size-6 place-items-center border-r border-line last:border-r-0">
            {c === "#" && <span className="absolute inset-[3px] bg-ink" />}
            {c === "x" && (
              <span aria-hidden className="absolute inset-[5px] bg-graphite [mask:var(--brush-x)_center/contain_no-repeat]" />
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

const steps = [
  {
    title: "Numbers are runs",
    body: "Each clue is a run of filled squares in that row or column, in order, with at least one gap between runs.",
    demo: <MiniRow clue="3 1" cells="###.#" />,
  },
  {
    title: "Ink it",
    body: "Tap or drag to fill. A drag locks to its row or column, counts the cells, and only inks them when you let go, so you can drag back if you went too far.",
    demo: <MiniRow clue="4" cells=".####" />,
  },
  {
    title: "Mark the blanks",
    body: "Switch to MARK to cross out squares you know are empty. Finished lines cross themselves out.",
    demo: <MiniRow clue="2" cells="xx##x" />,
  },
  {
    title: "Move around the paper",
    body: "The board sits on an endless sheet. Scroll (or drag the empty paper) to move it, Ctrl + scroll or pinch to zoom, 0 to fit it back.",
    demo: <MiniRow clue="5" cells="#####" />,
  },
  {
    title: "Classic or Guided",
    body: "Classic checks nothing until the end — undo freely, clues turn red if a line becomes impossible. Guided checks every move and costs a heart per slip.",
    demo: (
      <div className="flex gap-1">
        <HeartGem size={24} />
        <HeartGem size={24} />
        <HeartGem size={24} broken />
      </div>
    ),
  },
];

export function HowToPlay() {
  return (
    <ol className="mt-4 space-y-3">
      {steps.map((s, i) => (
        <li key={s.title} className="flex gap-3 border-2 border-ink p-3">
          <span className="grid size-8 shrink-0 place-items-center bg-ink font-display text-sm text-paper">{i + 1}</span>
          <div className="min-w-0 space-y-2">
            <h3 className="font-display text-[15px]">{s.title}</h3>
            <p className="text-sm leading-relaxed text-ink-3">{s.body}</p>
            <div className="pt-0.5">{s.demo}</div>
          </div>
        </li>
      ))}
      <li className="border-2 border-ink bg-ink p-3 text-center text-sm text-paper">
        Shortcuts: <b>arrows</b> move · <b>Space</b> use tool · <b>F</b>/<b>X</b> fill/mark · <b>T</b> switch · <b>H</b> hint · <b>Z</b> zoom · <b>+</b>/<b>−</b>/<b>0</b> zoom in, out, fit · <b>Ctrl+Z</b> undo · <b>Shift+R</b> restart · right-click marks · middle-drag pans
      </li>
    </ol>
  );
}

"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

import { stickerAction } from "@/app/actions";
import { goalMet, goalProgress, type PlayerStats, type StatGoal } from "@/content/stats";
import { ACCENTS, DEFAULT_LOOK, PAPERS, STAMPS, type AccentId, type PaperId, type StampId } from "@/content/studio";
import { play } from "@/lib/audio";
import { useSettings, useSettingsHydrated } from "@/lib/settings";

import { StickerToast } from "../grimoire/grimoire";
import { LockIcon } from "../ui/icons";

/** A little heart, drawn in the chosen stamp. */
const HEART = [
  ".##.##.",
  "#######",
  "#######",
  ".#####.",
  "..###..",
  "...#...",
];

function MiniBoard({ stamp, cell = 14, style }: { stamp: StampId; cell?: number; style?: CSSProperties }) {
  return (
    <div
      data-stamp={stamp}
      aria-hidden
      className="grid border-2 border-ink bg-[var(--grid-bg,#fbf8f1)]"
      style={{ gridTemplateColumns: `repeat(${HEART[0]!.length}, ${cell}px)`, gridAutoRows: `${cell}px`, ["--line" as string]: "var(--color-line)", ...style }}
    >
      {HEART.join("")
        .split("")
        .map((ch, i) => (
          <div key={i} className="cell" data-v={ch === "#" ? 1 : 2}>
            <span className="cell-mark" />
          </div>
        ))}
    </div>
  );
}

function Tile({
  selected,
  goal,
  stats,
  onSelect,
  name,
  children,
}: {
  selected: boolean;
  goal: StatGoal | null;
  stats: PlayerStats;
  onSelect: () => void;
  name: string;
  children: ReactNode;
}) {
  const open = goalMet(goal, stats);
  const prog = goal ? goalProgress(goal, stats) : null;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-disabled={!open}
      onClick={() => (open ? onSelect() : play("erase"))}
      aria-label={open ? name : `${name}, locked: ${goal?.label}`}
      className={`relative flex flex-col items-center gap-2 border-[2.5px] p-3 text-center transition-[translate,box-shadow] duration-150 ${
        selected ? "border-ink bg-paper shadow-[4px_4px_0_var(--color-red)]" : open ? "border-ink bg-paper shadow-[3px_3px_0_var(--color-ink)] hover:-translate-y-px" : "border-dashed border-ink/50 bg-paper-2"
      }`}
    >
      <div className={open ? "" : "opacity-35 grayscale"}>{children}</div>
      <span className={`font-display text-[12px] ${open ? "" : "text-graphite"}`}>{name}</span>
      {!open && goal && prog && (
        <span className="w-full">
          <span className="flex items-center justify-center gap-1 text-[11px] font-bold leading-tight text-ink-3">
            <LockIcon size={12} /> {goal.label}
          </span>
          <span className="mt-1 block h-1.5 w-full border border-ink bg-paper">
            <span className="block h-full bg-ink" style={{ width: `${(prog.have / prog.want) * 100}%` }} />
          </span>
        </span>
      )}
      {selected && <span className="absolute -right-2 -top-2 rotate-6 border-2 border-ink bg-red px-1.5 font-display text-[10px] text-paper">ON</span>}
    </button>
  );
}

/** Pick your stamp, paper and accent ink. Everything unlocks by playing. */
export function Studio({ stats }: { stats: PlayerStats }) {
  const hydrated = useSettingsHydrated();
  const stamp = useSettings((s) => s.stamp);
  const paper = useSettings((s) => s.paper);
  const accent = useSettings((s) => s.accent);
  const set = useSettings((s) => s.set);
  const [toast, setToast] = useState<string[]>([]);

  const choose = (key: "stamp" | "paper" | "accent", value: StampId | PaperId | AccentId) => {
    play("tap");
    set(key, value as never);
    if (value !== DEFAULT_LOOK[key]) {
      void stickerAction("new-look")
        .then((res) => {
          if (res.ok && res.data.stickers.length) {
            play("sticker");
            setToast(res.data.stickers);
            setTimeout(() => setToast([]), 3200);
          }
        })
        .catch(() => {});
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      {/* live preview */}
      <div className="mb-8 flex items-center gap-5 border-[3px] border-ink bg-paper p-4 shadow-[6px_6px_0_var(--color-ink)]">
        <MiniBoard stamp={stamp} cell={18} />
        <div className="min-w-0">
          <p className="font-display text-[11px] tracking-[0.2em] text-red">YOUR LOOK</p>
          <p className="font-brush text-2xl leading-tight">Make it yours</p>
          <p className="mt-1 text-sm text-ink-3">New stamps, papers and inks unlock as you play. Your choice is saved on this device.</p>
        </div>
      </div>

      <Section title="Stamp" hint="How a filled cell looks.">
        {STAMPS.map((s) => (
          <Tile key={s.id} selected={hydrated && stamp === s.id} goal={s.goal} stats={stats} name={s.name} onSelect={() => choose("stamp", s.id)}>
            <MiniBoard stamp={s.id} cell={11} />
          </Tile>
        ))}
      </Section>

      <Section title="Paper" hint="The page everything is printed on.">
        {PAPERS.map((p) => (
          <Tile key={p.id} selected={hydrated && paper === p.id} goal={p.goal} stats={stats} name={p.name} onSelect={() => choose("paper", p.id)}>
            <span className="relative block size-14 overflow-hidden rounded-full border-[2.5px] border-ink" style={{ background: p.swatch[0] }}>
              <span className="absolute inset-y-0 right-0 w-1/2" style={{ background: p.swatch[1] }} />
            </span>
          </Tile>
        ))}
      </Section>

      <Section title="Accent ink" hint="The one spot colour: stars, seals, flames and blush.">
        {ACCENTS.map((a) => (
          <Tile key={a.id} selected={hydrated && accent === a.id} goal={a.goal} stats={stats} name={a.name} onSelect={() => choose("accent", a.id)}>
            <span className="block size-14 rounded-full border-[2.5px] border-ink shadow-[3px_3px_0_var(--color-ink)]" style={{ background: a.color }} />
          </Tile>
        ))}
      </Section>

      <StickerToast ids={toast} />
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <section className="mb-10" aria-label={title}>
      <h2 className="inline-block -rotate-1 bg-ink px-3 py-1 font-brush text-xl text-paper">{title}</h2>
      <p className="mb-4 mt-2 text-sm text-ink-3">{hint}</p>
      <div role="radiogroup" aria-label={title} className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {children}
      </div>
    </section>
  );
}

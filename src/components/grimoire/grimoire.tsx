"use client";

import { motion } from "motion/react";
import { useState } from "react";

import { chaptersWithLevels, DIFFICULTY_LABEL, LEVELS, levelNo, type Level } from "@/content/registry";
import { play } from "@/lib/audio";
import { formatTime } from "@/lib/format";
import type { ProgressMap } from "@/lib/progress-types";

import { FamiliarArt } from "../familiar/familiar-art";
import { InkPicture } from "../familiar/ink-picture";
import { ButtonLink } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { DifficultyMarks, PlayIcon, StarGem } from "../ui/icons";

export function Grimoire({ progress }: { progress: ProgressMap }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = LEVELS.find((l) => l.id === openId);
  const awakened = LEVELS.filter((l) => progress[l.id]?.completed).length;

  return (
    <>
      <div className="mb-8 flex items-end justify-between gap-4 border-b-[3px] border-ink pb-3">
        <p className="font-brush text-2xl leading-tight">Familiars recorded</p>
        <p className="font-display text-3xl leading-none">
          {awakened}
          <span className="text-lg text-ink-3">/{LEVELS.length}</span>
        </p>
      </div>

      {chaptersWithLevels().map(({ chapter, levels }) => (
        <section key={chapter.id} className="mb-10" aria-labelledby={`g-${chapter.id}`}>
          <h2 id={`g-${chapter.id}`} className="mb-4 inline-block -rotate-1 bg-ink px-3 py-1 font-brush text-xl text-paper">
            {chapter.name}
          </h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {levels.map((level, i) => {
              const awake = Boolean(progress[level.id]?.completed);
              return (
                <motion.li
                  key={level.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ delay: 0.04 * i, type: "spring", stiffness: 300, damping: 26 }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      play("tap");
                      setOpenId(level.id);
                    }}
                    className={`group relative flex w-full flex-col items-center border-[2.5px] border-ink p-2.5 pb-3 text-center shadow-[4px_4px_0_var(--color-ink)] transition-[translate,box-shadow] duration-150 hover:-translate-x-px hover:-translate-y-px hover:shadow-[6px_6px_0_var(--color-ink)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--color-ink)] ${awake ? "bg-paper" : "bg-paper-2"}`}
                    aria-label={awake ? `${level.name}, ${level.epithet}` : `Familiar ${level.number}, still asleep`}
                  >
                    <span className="absolute left-2 top-1.5 font-display text-xs">No.{levelNo(level.number)}</span>
                    {awake && (
                      <span className="absolute right-2 top-1.5 flex gap-px">
                        {[0, 1, 2].map((s) => (
                          <StarGem key={s} size={12} filled={s < (progress[level.id]?.bestStars ?? 0)} />
                        ))}
                      </span>
                    )}
                    <div className="relative mt-3 aspect-square w-full">
                      {!awake && <div aria-hidden className="tone absolute inset-4 rounded-full opacity-20" />}
                      <FamiliarArt levelId={level.id} variant={awake ? "full" : "silhouette"} animated={false} className="relative size-full" />
                    </div>
                    <span className={`mt-1 ${awake ? "font-brush text-xl" : "font-display text-base tracking-widest text-ink-3"}`}>{awake ? level.name : "? ? ?"}</span>
                    <span className="mt-1">
                      <DifficultyMarks value={level.difficulty} size={7} />
                    </span>
                  </button>
                </motion.li>
              );
            })}
          </ul>
        </section>
      ))}

      <Dialog open={Boolean(open)} onClose={() => setOpenId(null)} title={open ? `No.${levelNo(open.number)} · ${open.width}×${open.height}` : undefined}>
        {open && <Entry level={open} progress={progress} />}
      </Dialog>
    </>
  );
}

function Entry({ level, progress }: { level: Level; progress: ProgressMap }) {
  const p = progress[level.id];
  const awake = Boolean(p?.completed);
  const el = level.elementStyle;
  return (
    <div className="text-center">
      <div className="relative mx-auto mt-3 aspect-square w-[min(64vw,260px)]">
        <div aria-hidden className="focus-lines absolute inset-0 opacity-15" />
        <FamiliarArt levelId={level.id} variant={awake ? "full" : "silhouette"} className="relative size-full" />
      </div>
      <h2 className="font-brush text-4xl leading-tight">{awake ? level.name : "A sleeping familiar"}</h2>
      <p className="mt-1 text-sm font-bold text-ink-3">{awake ? level.epithet : `“${level.intro}”`}</p>
      <p className="mt-2 inline-flex items-center gap-2 border-2 border-ink px-2 py-0.5 text-xs font-bold">
        <span style={{ color: el.accent }}>{el.glyph}</span> {el.label} · {DIFFICULTY_LABEL[level.difficulty]}
        <DifficultyMarks value={level.difficulty} size={7} />
      </p>

      {awake ? (
        <>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-2">{level.lore}</p>
          <div className="mt-5 flex items-center gap-4 border-[2.5px] border-ink p-3 text-left">
            <InkPicture level={level} className="size-20 shrink-0 border-2 border-ink" />
            <dl className="grid flex-1 grid-cols-2 gap-x-3 gap-y-1 text-sm">
              <dt className="font-bold text-ink-3">Best time</dt>
              <dd className="text-right font-display tabular-nums">{p?.bestTimeMs != null ? formatTime(p.bestTimeMs) : "—"}</dd>
              <dt className="font-bold text-ink-3">Fewest hints</dt>
              <dd className="text-right font-display tabular-nums">{p?.fewestHints ?? "—"}</dd>
              <dt className="font-bold text-ink-3">Solved</dt>
              <dd className="text-right font-display tabular-nums">{p?.timesCompleted ?? 0}×</dd>
            </dl>
          </div>
        </>
      ) : (
        <p className="mt-4 text-[15px] text-ink-2">
          Solve its {level.width}×{level.height} pattern to wake it and learn its story.
        </p>
      )}
      <ButtonLink href={`/play/${level.id}`} transitionTypes={["nav-forward"]} variant="red" className="mt-5 w-full" size="lg">
        <PlayIcon size={18} /> {awake ? "Solve again" : "Go to puzzle"}
      </ButtonLink>
    </div>
  );
}

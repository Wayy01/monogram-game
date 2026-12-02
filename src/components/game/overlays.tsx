"use client";

import { motion, type Variants } from "motion/react";
import { useEffect, type ReactNode } from "react";

import { DIFFICULTY_LABEL, levelNo, type Level } from "@/content/registry";
import { starsFor } from "@/game/engine";
import type { GameMode } from "@/game/types";
import { play } from "@/lib/audio";
import { formatTime } from "@/lib/format";
import type { CompletionResult } from "@/lib/progress-types";

import { FamiliarArt } from "../familiar/familiar-art";
import { InkPicture } from "../familiar/ink-picture";
import { Button, ButtonLink } from "../ui/button";
import { BookIcon, DifficultyMarks, HeartGem, MapIcon, PlayIcon, RetryIcon, StarGem } from "../ui/icons";

function Backdrop({ children, lines = false }: { children: ReactNode; lines?: boolean }) {
  return (
    <motion.div
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-paper/80 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {lines && (
        <motion.div
          aria-hidden
          className="focus-lines pointer-events-none fixed inset-[-20%] opacity-25"
          initial={{ scale: 1.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.25 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        />
      )}
      {/* min-h-full + items-end anchors short cards near the thumb, yet lets tall ones scroll */}
      <div className="relative flex min-h-full items-end justify-center p-3 pb-[max(14px,var(--safe-bottom))] pt-[max(14px,var(--safe-top))] sm:items-center sm:p-6">
        {children}
      </div>
    </motion.div>
  );
}

/* ── Intro ───────────────────────────────────────────────────────── */

const MODE_COPY: Record<GameMode, { title: string; body: string }> = {
  classic: { title: "Classic", body: "Nothing is checked until the picture is done. Undo, redo, solve it your way." },
  guided: { title: "Guided", body: "Every move is checked. A wrong guess costs one of three hearts." },
};

export function IntroCard({
  level,
  mode,
  onMode,
  onBegin,
}: {
  level: Level;
  mode: GameMode;
  onMode: (m: GameMode) => void;
  onBegin: () => void;
}) {
  return (
    <Backdrop>
      <motion.div
        className="panel pop relative w-full max-w-sm border-[3px] p-0"
        initial={{ y: 50, rotate: -2, opacity: 0 }}
        animate={{ y: 0, rotate: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
      >
        <div className="flex items-center justify-between border-b-[3px] border-ink bg-ink px-5 py-3 text-paper">
          <span className="font-display text-3xl leading-none">No.{levelNo(level.number)}</span>
          <span className="text-right">
            <span className="block font-display text-sm">
              {level.width}×{level.height}
            </span>
            <span className="block text-[11px] font-bold uppercase tracking-widest text-paper/70">{DIFFICULTY_LABEL[level.difficulty]}</span>
          </span>
        </div>
        <div className="p-5 text-center">
          <div className="relative mx-auto size-40">
            <div aria-hidden className="tone absolute inset-3 rounded-full opacity-25" />
            <FamiliarArt levelId={level.id} variant="silhouette" className="relative size-full" />
          </div>
          <h2 className="mt-1 font-brush text-2xl">A sleeping familiar…</h2>
          <p className="mt-1 text-[15px] text-ink-3">“{level.intro}”</p>
          <div className="mt-3 flex justify-center">
            <DifficultyMarks value={level.difficulty} size={11} />
          </div>

          <fieldset className="mt-5 text-left">
            <legend className="mb-2 font-display text-[11px] tracking-[0.2em] text-ink-3">MODE</legend>
            <div className="grid grid-cols-2 border-[2.5px] border-ink">
              {(["classic", "guided"] as const).map((m) => (
                <label
                  key={m}
                  className={`cursor-pointer px-3 py-2.5 text-center font-display text-sm transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-red ${mode === m ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-paper-2"}`}
                >
                  <input type="radio" name="mode" value={m} checked={mode === m} onChange={() => onMode(m)} className="sr-only" />
                  {MODE_COPY[m].title}
                </label>
              ))}
            </div>
            <p className="mt-2 min-h-[2.6em] text-[13px] leading-snug text-ink-3">{MODE_COPY[mode].body}</p>
          </fieldset>

          <Button variant="red" size="lg" className="mt-4 w-full" autoFocus onClick={onBegin}>
            <PlayIcon size={18} /> Begin
          </Button>
        </div>
      </motion.div>
    </Backdrop>
  );
}

/* ── Victory ─────────────────────────────────────────────────────── */

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.9 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 340, damping: 26 } },
};

export function VictoryCard({
  level,
  mode,
  timeMs,
  mistakes,
  hintsUsed,
  result,
  nextLevel,
  onReplay,
}: {
  level: Level;
  mode: GameMode;
  timeMs: number;
  mistakes: number;
  hintsUsed: number;
  result: CompletionResult | null;
  nextLevel?: Level;
  onReplay: () => void;
}) {
  const stars = result?.stars ?? starsFor(mode, mistakes, hintsUsed);

  useEffect(() => {
    const timers = Array.from({ length: stars }, (_, i) => setTimeout(() => play("star", i), 1700 + i * 240));
    return () => timers.forEach(clearTimeout);
  }, [stars]);

  return (
    <Backdrop lines>
      <motion.section
        aria-labelledby="victory-title"
        className="relative w-full max-w-md"
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 24 }}
      >
        {/* SFX lettering */}
        <motion.p
          aria-hidden
          className="sfx pointer-events-none absolute -top-3 left-0 z-20 -rotate-[9deg] text-[clamp(2.6rem,12vw,3.8rem)] leading-none"
          initial={{ scale: 2.4, opacity: 0, rotate: -20 }}
          animate={{ scale: 1, opacity: 1, rotate: -9 }}
          transition={{ type: "spring", stiffness: 400, damping: 18, delay: 0.15 }}
        >
          AWAKE!!
        </motion.p>

        <div className="panel pop relative overflow-hidden border-[3px] p-0">
          {/* illustration stage */}
          <div className="relative border-b-[3px] border-ink bg-paper">
            <div aria-hidden className="focus-lines absolute inset-0 opacity-[0.14]" />
            <div className="relative mx-auto aspect-square w-[min(70vw,300px,34dvh)]">
              <FamiliarArt levelId={level.id} draw className="size-full" />
            </div>
            <div className="absolute bottom-2 left-2 size-16 border-[2.5px] border-ink bg-paper p-1 shadow-[3px_3px_0_var(--color-ink)]" title="Your solved picture">
              <InkPicture level={level} className="size-full" />
            </div>
            <motion.div
              className="absolute right-3 top-3 grid size-[72px] place-items-center rounded-full border-[3px] border-red text-center font-display leading-none text-red"
              initial={{ opacity: 0, scale: 2, rotate: -30 }}
              animate={{ opacity: 1, scale: 1, rotate: -8 }}
              transition={{ delay: 1.5, type: "spring", stiffness: 500, damping: 16 }}
              aria-hidden
            >
              <span>
                <span className="block text-2xl">{stars}</span>
                <span className="block text-[9px] tracking-widest">STARS</span>
              </span>
            </motion.div>
          </div>

          <motion.div variants={stagger} initial="hidden" animate="show" className="px-5 pb-5 pt-4 text-center sm:px-6">
            <motion.p variants={rise} className="font-display text-[11px] tracking-[0.25em] text-red">
              No.{levelNo(level.number)} · {result?.firstClear === false ? "RENEWED" : "FAMILIAR AWAKENED"}
            </motion.p>
            <motion.h2 variants={rise} id="victory-title" className="mt-1 font-brush text-[2.6rem] leading-none">
              {level.name}
            </motion.h2>
            <motion.p variants={rise} className="mt-1 text-sm font-bold text-ink-3">
              {level.epithet}
            </motion.p>

            <motion.div variants={rise} className="mt-3 flex items-end justify-center gap-1" aria-label={`${stars} of 3 stars`}>
              {[0, 1, 2].map((i) => (
                <div key={i} className={`relative ${i === 1 ? "-translate-y-1.5" : ""}`}>
                  <StarGem size={i === 1 ? 44 : 36} filled={false} />
                  {i < stars && (
                    <motion.div
                      className="absolute inset-0"
                      initial={{ scale: 0, rotate: -40 }}
                      animate={{ scale: [0, 1.3, 1], rotate: 0 }}
                      transition={{ delay: 1.7 + i * 0.24, duration: 0.4, ease: "easeOut" }}
                    >
                      <StarGem size={i === 1 ? 44 : 36} />
                    </motion.div>
                  )}
                </div>
              ))}
            </motion.div>

            <motion.dl variants={rise} className="mt-4 grid grid-cols-3 border-[2.5px] border-ink">
              <Stat label="Time" value={formatTime(timeMs)} badge={result?.newBestTime && result.firstClear === false ? "BEST" : undefined} />
              <Stat label={mode === "guided" ? "Slips" : "Mode"} value={mode === "guided" ? String(mistakes) : "Classic"} />
              <Stat label="Hints" value={String(hintsUsed)} last />
            </motion.dl>

            <motion.p variants={rise} className="mt-4 text-[14px] leading-relaxed text-ink-2">
              {level.lore}
            </motion.p>

            <motion.div variants={rise} className="mt-5 grid gap-3">
              {nextLevel ? (
                <ButtonLink href={`/play/${nextLevel.id}`} transitionTypes={["nav-forward"]} variant="red" size="lg" className="w-full">
                  <PlayIcon size={18} /> Next · No.{levelNo(nextLevel.number)}
                </ButtonLink>
              ) : (
                <ButtonLink href="/grimoire" transitionTypes={["nav-forward"]} variant="red" size="lg" className="w-full">
                  <BookIcon size={20} /> Open the Grimoire
                </ButtonLink>
              )}
              <div className="grid grid-cols-2 gap-3">
                <ButtonLink href="/map" transitionTypes={["nav-back"]} variant="paper">
                  <MapIcon size={18} /> Map
                </ButtonLink>
                <Button variant="paper" onClick={onReplay}>
                  <RetryIcon size={18} /> Replay
                </Button>
              </div>
              {!nextLevel && <p className="pt-1 font-brush text-lg text-ink-3">Every familiar is awake. The next scroll is still drying…</p>}
            </motion.div>
          </motion.div>
        </div>
      </motion.section>
    </Backdrop>
  );
}

function Stat({ label, value, badge, last = false }: { label: string; value: string; badge?: string; last?: boolean }) {
  return (
    <div className={`relative py-2 ${last ? "" : "border-r-[2.5px] border-ink"}`}>
      <dt className="text-[10px] font-black uppercase tracking-widest text-ink-3">{label}</dt>
      <dd className="font-display text-lg tabular-nums">{value}</dd>
      {badge && <span className="absolute -right-1 -top-3 rotate-6 border-2 border-ink bg-red px-1.5 font-display text-[10px] text-paper">{badge}</span>}
    </div>
  );
}

/* ── Defeat ──────────────────────────────────────────────────────── */

export function DefeatCard({ level, onRetry }: { level: Level; onRetry: () => void }) {
  return (
    <Backdrop>
      <motion.section
        aria-labelledby="defeat-title"
        className="panel pop relative w-full max-w-sm border-[3px] p-7 text-center"
        initial={{ y: 50, rotate: 3, opacity: 0 }}
        animate={{ y: 0, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 22, delay: 0.3 }}
      >
        <motion.div className="mx-auto flex w-fit" animate={{ rotate: [0, -8, 8, -4, 0] }} transition={{ delay: 0.6, duration: 0.5 }}>
          <HeartGem size={72} broken />
        </motion.div>
        <h2 id="defeat-title" className="mt-3 font-display text-2xl">
          THE INK RAN DRY…
        </h2>
        <p className="mt-2 text-ink-3">The familiar stirs, yawns, and drifts back to sleep. Your marks fade, but the pattern remembers you.</p>
        <div className="mt-6 grid gap-3">
          <Button variant="red" size="lg" className="w-full" autoFocus onClick={onRetry}>
            <RetryIcon size={20} /> Try again
          </Button>
          <ButtonLink href="/map" transitionTypes={["nav-back"]} variant="paper">
            <MapIcon size={18} /> Back to map
          </ButtonLink>
        </div>
        <p className="mt-4 font-display text-xs text-ink-3">No.{levelNo(level.number)}</p>
      </motion.section>
    </Backdrop>
  );
}

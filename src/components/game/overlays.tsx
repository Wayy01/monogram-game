"use client";

import { motion, type Variants } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { stickerAction } from "@/app/actions";
import { AccessoryOverlay } from "@/content/accessories";
import { dateKey, msUntilNextDaily } from "@/content/daily";
import { factFor } from "@/content/facts";
import { DIFFICULTY_LABEL, getLevel, levelNo, type Level, type Panel } from "@/content/registry";
import { getSticker } from "@/content/stickers";
import { starsFor } from "@/game/engine";
import type { GameMode } from "@/game/types";
import { play } from "@/lib/audio";
import { formatTime } from "@/lib/format";
import { makePostcard, sharePostcard } from "@/lib/postcard";
import type { CompletionResult } from "@/lib/progress-types";
import { useSettings } from "@/lib/settings";

import { FamiliarArt } from "../familiar/familiar-art";
import { InkPicture } from "../familiar/ink-picture";
import { StickerBadge } from "../sticker";
import { Button, ButtonLink } from "../ui/button";
import { BookIcon, CharmIcon, CharmSeal, DifficultyMarks, DropIcon, HeartGem, MapIcon, PageIcon, PlayIcon, RetryIcon, ScrollIcon, StarGem } from "../ui/icons";
import type { ResolvedPlay } from "./play-target";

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

function IntroHeader({ play }: { play: ResolvedPlay }) {
  const p = play.puzzle;
  const big = play.kind === "level" ? `No.${levelNo(play.level.number)}` : play.kind === "panel" ? `PANEL ${play.panel.number}` : `No.${play.daily.number}`;
  const small = play.kind === "level" ? null : play.kind === "panel" ? `of ${play.page.panels.length}` : "INKBLOT";
  return (
    <div className="flex items-center justify-between border-b-[3px] border-ink bg-ink px-5 py-3 text-paper">
      <span className="flex items-baseline gap-2">
        <span className="font-display text-3xl leading-none">{big}</span>
        {small && <span className="font-display text-[11px] tracking-[0.2em] text-paper/70">{small}</span>}
      </span>
      <span className="text-right">
        <span className="block font-display text-sm">
          {p.width}×{p.height}
        </span>
        <span className="block text-[11px] font-bold uppercase tracking-widest text-paper/70">{DIFFICULTY_LABEL[p.difficulty]}</span>
      </span>
    </div>
  );
}

function CharmPicker({
  charms,
  charm,
  mode,
  onCharm,
}: {
  charms: readonly Level[];
  charm: string | null;
  mode: GameMode;
  onCharm: (id: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const chosen = charms.find((c) => c.id === charm);
  return (
    <fieldset className="mt-4 text-left">
      <legend className="mb-2 font-display text-[11px] tracking-[0.2em] text-ink-3">CHARM</legend>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          play("tap");
          setOpen((o) => !o);
        }}
        className="flex w-full items-center gap-3 border-[2.5px] border-ink bg-paper px-3 py-2 text-left transition-colors hover:bg-paper-2 focus-visible:outline-3 focus-visible:outline-red"
      >
        {chosen ? (
          <>
            <InkPicture level={chosen} framed className="size-9 shrink-0 border-2 border-ink" />
            <span className="min-w-0 flex-1">
              <span className="block font-display text-sm">
                <span style={{ color: chosen.elementStyle.accent }}>{chosen.elementStyle.glyph}</span> {chosen.charm.name}
              </span>
              <span className="block truncate text-xs text-ink-3">{chosen.name}</span>
            </span>
          </>
        ) : (
          <>
            <span className="grid size-9 shrink-0 place-items-center border-2 border-dashed border-ink/50 text-ink-3">
              <CharmIcon size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-sm">No charm</span>
              <span className="block text-xs text-ink-3">Take an awakened familiar along for help</span>
            </span>
          </>
        )}
        <span aria-hidden className={`font-display text-xs transition-transform ${open ? "rotate-180" : ""}`}>
          ▾
        </span>
      </button>

      {open && (
        <div role="radiogroup" aria-label="Choose a charm" className="mt-2 grid max-h-56 grid-cols-1 gap-1.5 overflow-y-auto border-[2.5px] border-ink bg-paper-2 p-1.5">
          <CharmOption selected={!charm} onSelect={() => (onCharm(null), setOpen(false))} title="No charm" body="Solve it on your own and earn stars." />
          {charms.map((c) => {
            const blocked = c.charm.guidedOnly && mode === "classic";
            return (
              <CharmOption
                key={c.id}
                selected={charm === c.id}
                disabled={blocked}
                onSelect={() => (onCharm(c.id), setOpen(false))}
                title={`${c.elementStyle.glyph} ${c.charm.name}`}
                accent={c.elementStyle.accent}
                body={`${c.name}: ${c.charm.blurb}`}
                thumb={<InkPicture level={c} framed className="size-8 shrink-0 border-2 border-ink" />}
              />
            );
          })}
        </div>
      )}
      <p className="mt-2 text-[13px] leading-snug text-ink-3">
        {chosen ? chosen.charm.blurb + " " : ""}Charmed clears earn a seal instead of stars.
      </p>
    </fieldset>
  );
}

function CharmOption({
  selected,
  disabled = false,
  onSelect,
  title,
  body,
  accent,
  thumb,
}: {
  selected: boolean;
  disabled?: boolean;
  onSelect: () => void;
  title: string;
  body: string;
  accent?: string;
  thumb?: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={() => {
        play("tap");
        onSelect();
      }}
      className={`flex items-center gap-2.5 border-2 px-2 py-1.5 text-left transition-colors disabled:opacity-40 ${selected ? "border-ink bg-ink text-paper" : "border-transparent bg-paper hover:border-ink"}`}
    >
      {thumb}
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[13px]" style={!selected && accent ? { color: accent } : undefined}>
          {title}
        </span>
        <span className={`block text-xs leading-snug ${selected ? "text-paper/75" : "text-ink-3"}`}>{disabled ? "Guided mode only." : body}</span>
      </span>
    </button>
  );
}

export function IntroCard({
  play: p,
  mode,
  onMode,
  charms,
  charm,
  onCharm,
  onBegin,
}: {
  play: ResolvedPlay;
  mode: GameMode;
  onMode: (m: GameMode) => void;
  charms: readonly Level[];
  charm: string | null;
  onCharm: (id: string | null) => void;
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
        <IntroHeader play={p} />
        <div className="p-5 text-center">
          {p.kind === "level" ? (
            <>
              <div className="relative mx-auto size-40">
                <div aria-hidden className="tone absolute inset-3 rounded-full opacity-25" />
                <FamiliarArt levelId={p.level.id} variant="silhouette" className="relative size-full" />
              </div>
              <h2 className="mt-1 font-brush text-2xl">A sleeping familiar…</h2>
              <p className="mt-1 text-[15px] text-ink-3">“{p.level.intro}”</p>
            </>
          ) : (
            <>
              <div className="relative mx-auto w-fit border-[2.5px] border-ink shadow-[3px_3px_0_var(--color-ink)]">
                <InkPicture level={p.puzzle} mode="mystery" className={p.puzzle.width > p.puzzle.height ? "h-24 w-48" : "size-32"} />
              </div>
              <h2 className="mt-3 font-brush text-2xl">{p.kind === "panel" ? p.page.title : "What do you see?"}</h2>
              <p className="mt-1 text-[15px] text-ink-3">
                {p.kind === "panel"
                  ? `Panel ${p.panel.number} of ${p.page.panels.length}. Ink it to fill in the page.`
                  : "Everyone gets the same blot today. Each hint adds 30 seconds to your time."}
              </p>
            </>
          )}
          <div className="mt-3 flex justify-center">
            <DifficultyMarks value={p.puzzle.difficulty} size={11} />
          </div>
          <FunFact puzzleId={p.puzzle.id} />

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

          {charms.length > 0 && <CharmPicker charms={charms} charm={charm} mode={mode} onCharm={onCharm} />}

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

function untilNext(ms: number): string {
  const h = Math.floor(ms / 3_600_000);
  const m = Math.max(1, Math.ceil((ms % 3_600_000) / 60_000));
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function VictoryCard({
  play: p,
  mode,
  timeMs,
  mistakes,
  hintsUsed,
  charm,
  result,
  nextPanel,
  onReplay,
}: {
  play: ResolvedPlay;
  mode: GameMode;
  timeMs: number;
  mistakes: number;
  hintsUsed: number;
  /** The familiar whose charm helped, if any. */
  charm: Level | null;
  result: CompletionResult | null;
  /** Panels only: the next unsolved panel on the page. */
  nextPanel?: Panel;
  onReplay: () => void;
}) {
  const stars = charm ? 0 : (result?.stars ?? starsFor(mode, mistakes, hintsUsed));
  const daily = result?.daily;
  const artRef = useRef<HTMLDivElement>(null);
  const insetRef = useRef<HTMLDivElement>(null);
  const accessory = useSettings((s) => (p.kind === "level" ? s.accessories[p.level.id] : undefined));
  const [extraStickers, setExtraStickers] = useState<string[]>([]);

  useEffect(() => {
    const timers = Array.from({ length: stars }, (_, i) => setTimeout(() => play("star", i), 1700 + i * 240));
    return () => timers.forEach(clearTimeout);
  }, [stars]);

  const sfx = p.kind === "level" ? "AWAKE!!" : p.kind === "panel" ? "INKED!" : "BLOT!!";
  const kicker =
    p.kind === "level"
      ? `No.${levelNo(p.level.number)} · ${result?.firstClear === false ? "RENEWED" : "FAMILIAR AWAKENED"}`
      : p.kind === "panel"
        ? `PANEL ${p.panel.number} OF ${p.page.panels.length}`
        : `DAILY INKBLOT No.${p.daily.number}`;
  const title = p.kind === "level" ? p.level.name : p.kind === "panel" ? p.page.title : p.daily.name;
  const subtitle = p.kind === "level" ? p.level.epithet : p.kind === "panel" ? (p.panel.speech ? `“${p.panel.speech}”` : (p.panel.caption ?? p.panel.sfx)) : "What did you see?";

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
          {sfx}
        </motion.p>

        <div className="panel pop relative overflow-hidden border-[3px] p-0">
          {/* illustration stage */}
          <div className="relative border-b-[3px] border-ink bg-paper">
            <div aria-hidden className="focus-lines absolute inset-0 opacity-[0.14]" />
            {p.kind === "level" ? (
              <>
                <div ref={artRef} className="relative mx-auto aspect-square w-[min(70vw,300px,34dvh)]">
                  <FamiliarArt levelId={p.level.id} draw className="size-full" />
                  {accessory && <AccessoryOverlay familiarId={p.level.id} accessory={accessory} />}
                </div>
                <div ref={insetRef} className="absolute bottom-2 left-2 size-16 border-[2.5px] border-ink bg-paper p-1 shadow-[3px_3px_0_var(--color-ink)]" title="Your solved picture">
                  <InkPicture level={p.level} className="size-full" />
                </div>
              </>
            ) : (
              <div className="relative flex min-h-[min(60vw,240px,30dvh)] items-center justify-center px-6 py-7">
                <motion.div
                  ref={artRef}
                  className="border-[2.5px] border-ink bg-paper shadow-[4px_4px_0_var(--color-ink)]"
                  initial={{ scale: 0.6, rotate: -4, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
                >
                  <InkPicture
                    level={p.puzzle}
                    framed
                    className={p.puzzle.width > p.puzzle.height ? "h-[min(28vw,120px,15dvh)] w-[min(56vw,240px,30dvh)]" : "size-[min(52vw,200px,26dvh)]"}
                  />
                </motion.div>
              </div>
            )}
            <motion.div
              className="absolute right-3 top-3 grid size-[72px] place-items-center rounded-full border-[3px] border-red text-center font-display leading-none text-red"
              initial={{ opacity: 0, scale: 2, rotate: -30 }}
              animate={{ opacity: 1, scale: 1, rotate: -8 }}
              transition={{ delay: 1.5, type: "spring", stiffness: 500, damping: 16 }}
              aria-hidden
            >
              {charm ? (
                <span>
                  <span className="block text-2xl">{charm.elementStyle.glyph}</span>
                  <span className="block text-[9px] tracking-widest">SEALED</span>
                </span>
              ) : (
                <span>
                  <span className="block text-2xl">{stars}</span>
                  <span className="block text-[9px] tracking-widest">STARS</span>
                </span>
              )}
            </motion.div>
          </div>

          <motion.div variants={stagger} initial="hidden" animate="show" className="px-5 pb-5 pt-4 text-center sm:px-6">
            <motion.p variants={rise} className="font-display text-[11px] tracking-[0.25em] text-red">
              {kicker}
            </motion.p>
            <motion.h2 variants={rise} id="victory-title" className="mt-1 font-brush text-[2.6rem] leading-none">
              {title}
            </motion.h2>
            <motion.p variants={rise} className="mt-1 text-sm font-bold text-ink-3">
              {subtitle}
            </motion.p>

            {charm ? (
              <motion.div variants={rise} className="mx-auto mt-3 flex w-fit items-center gap-3 border-[2.5px] border-red px-3 py-2 text-left">
                <CharmSeal glyph={charm.elementStyle.glyph} size={34} />
                <span className="text-[13px] leading-snug text-ink-2">
                  <b>{charm.name}</b> lent you <b>{charm.charm.name}</b>. Charmed clears earn a seal; solve it alone for stars.
                </span>
              </motion.div>
            ) : (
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
            )}

            <motion.dl variants={rise} className="mt-4 grid grid-cols-3 border-[2.5px] border-ink">
              <Stat label="Time" value={formatTime(timeMs)} badge={result?.newBestTime && result.firstClear === false ? "BEST" : undefined} />
              {p.kind === "daily" ? (
                <>
                  <Stat label="Hints" value={hintsUsed ? `${hintsUsed} (+${hintsUsed * 30}s)` : "0"} />
                  <Stat label="Rank" value={daily ? `#${daily.rank}` : "…"} last />
                </>
              ) : (
                <>
                  <Stat label={mode === "guided" ? "Slips" : "Mode"} value={mode === "guided" ? String(mistakes) : "Classic"} />
                  <Stat label="Hints" value={String(hintsUsed)} last />
                </>
              )}
            </motion.dl>

            {p.kind === "level" && (
              <motion.p variants={rise} className="mt-4 text-[14px] leading-relaxed text-ink-2">
                {p.level.lore}
              </motion.p>
            )}
            {p.kind === "panel" && p.panel.caption && p.panel.speech && (
              <motion.p variants={rise} className="mt-4 text-[14px] leading-relaxed text-ink-2">
                {p.panel.caption}
              </motion.p>
            )}
            {p.kind === "daily" && (
              <motion.div variants={rise} className="mt-4 space-y-1 text-[14px] leading-relaxed text-ink-2">
                {daily ? (
                  <p>
                    <b>#{daily.rank}</b> of {daily.solvers} {daily.solvers === 1 ? "solver" : "solvers"} today
                    {daily.rank > 1 ? ` · fastest ${formatTime(daily.bestScoreMs)}` : " · the fastest so far!"}
                  </p>
                ) : (
                  result === null && <p className="text-ink-3">Checking today&apos;s scroll…</p>
                )}
                {daily && daily.streak > 0 && (
                  <p className="inline-flex items-center gap-1.5 font-display text-sm text-red">
                    <DropIcon size={16} /> {daily.streak}-day streak
                  </p>
                )}
                <p className="text-ink-3">A new blot in {untilNext(msUntilNextDaily())}.</p>
              </motion.div>
            )}

            <Rewards result={result} extra={extraStickers} />

            {result?.taleUnlocked && p.kind === "level" && (
              <motion.div variants={rise}>
                <ButtonLink
                  href={`/grimoire?tale=${p.level.id}`}
                  transitionTypes={["nav-forward"]}
                  variant="paper"
                  className="mt-4 w-full border-red! text-red!"
                >
                  <ScrollIcon size={18} /> New tale · Read it
                </ButtonLink>
              </motion.div>
            )}

            <motion.div variants={rise} className="mt-5 grid gap-3">
              <VictoryActions play={p} nextPanel={nextPanel} onReplay={onReplay} />
              <PostcardButton
                make={() => {
                  // A familiar's illustration + accessory are 400×400 layers; panels and blots are one inked picture.
                  const svgs = [...(artRef.current?.querySelectorAll<SVGSVGElement>("svg") ?? [])];
                  const art = p.kind === "level" ? svgs.filter((svg) => svg.viewBox.baseVal.width === 400) : svgs.slice(0, 1);
                  return makePostcard({
                    kicker,
                    title,
                    subtitle,
                    stats: [formatTime(timeMs), `${hintsUsed} ${hintsUsed === 1 ? "hint" : "hints"}`, mode === "guided" ? "Guided" : "Classic"].join("  ·  "),
                    art,
                    inset: p.kind === "level" ? insetRef.current?.querySelector("svg") : null,
                    stamp: charm ? { big: charm.elementStyle.glyph, small: "SEALED" } : { big: String(stars), small: "STARS" },
                  });
                }}
                filename={`glimmergrid-${p.puzzle.id}.png`}
                title={title}
                onStickers={(ids) => setExtraStickers((s) => [...s, ...ids])}
              />
            </motion.div>
          </motion.div>
        </div>
      </motion.section>
    </Backdrop>
  );
}

function VictoryActions({ play: p, nextPanel, onReplay }: { play: ResolvedPlay; nextPanel?: Panel; onReplay: () => void }) {
  const replay = (
    <Button variant="paper" onClick={onReplay}>
      <RetryIcon size={18} /> Replay
    </Button>
  );
  if (p.kind === "panel") {
    return (
      <>
        {nextPanel ? (
          <ButtonLink href={`/page/${p.page.id}/${nextPanel.number}`} transitionTypes={["nav-forward"]} variant="red" size="lg" className="w-full">
            <PlayIcon size={18} /> Next · Panel {nextPanel.number}
          </ButtonLink>
        ) : (
          <ButtonLink href={`/page/${p.page.id}`} transitionTypes={["nav-forward"]} variant="red" size="lg" className="w-full">
            <PageIcon size={20} /> See the whole page!
          </ButtonLink>
        )}
        <div className="grid grid-cols-2 gap-3">
          <ButtonLink href={`/page/${p.page.id}`} transitionTypes={["nav-back"]} variant="paper">
            <PageIcon size={18} /> Page
          </ButtonLink>
          {replay}
        </div>
      </>
    );
  }
  if (p.kind === "daily") {
    return (
      <div className="grid grid-cols-2 gap-3">
        <ButtonLink href="/map" transitionTypes={["nav-back"]} variant="red">
          <MapIcon size={18} /> Map
        </ButtonLink>
        {replay}
      </div>
    );
  }
  return (
    <>
      {p.next ? (
        <ButtonLink href={`/play/${p.next.id}`} transitionTypes={["nav-forward"]} variant="red" size="lg" className="w-full">
          <PlayIcon size={18} /> Next · No.{levelNo(p.next.number)}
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
        {replay}
      </div>
      {!p.next && <p className="pt-1 font-brush text-lg text-ink-3">Every familiar is awake. The next scroll is still drying…</p>}
    </>
  );
}

/* ── Rewards, postcards, fun facts ───────────────────────────────── */

/** Affection gained and stickers earned by this clear. */
function Rewards({ result, extra }: { result: CompletionResult | null; extra: string[] }) {
  const bonds = (result?.bonds ?? []).filter((b) => b.gained > 0);
  const stickers = [...new Set([...(result?.stickers ?? []), ...extra])].map(getSticker).filter((s) => s !== undefined);
  useEffect(() => {
    if (stickers.length) {
      const t = setTimeout(() => play("sticker"), 2300);
      return () => clearTimeout(t);
    }
  }, [stickers.length]);
  if (!bonds.length && !stickers.length) return null;
  return (
    <motion.ul variants={rise} className="mt-4 flex flex-wrap justify-center gap-2" aria-label="Rewards">
      {bonds.map((b) => {
        const f = getLevel(b.familiarId);
        return (
          <li key={b.familiarId} className="flex items-center gap-1.5 border-2 border-ink bg-paper px-2 py-1 text-[12px] font-bold">
            <HeartGem size={15} /> {f?.name} +{b.gained}
            {b.heartUp && <span className="ml-1 bg-red px-1 font-display text-[10px] text-paper">NEW HEART!</span>}
          </li>
        );
      })}
      {stickers.map((s) => (
        <li key={s.id} className="flex items-center gap-1.5 border-2 border-red bg-paper py-0.5 pl-1 pr-2 text-[12px] font-bold">
          <StickerBadge sticker={s} earned size={26} />
          <span>
            <span className="block font-display text-[9px] leading-none tracking-[0.15em] text-red">NEW STICKER</span>
            {s.name}
          </span>
        </li>
      ))}
    </motion.ul>
  );
}

function PostcardButton({
  make,
  filename,
  title,
  onStickers,
}: {
  make: () => Promise<Blob>;
  filename: string;
  title: string;
  onStickers: (ids: string[]) => void;
}) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  return (
    <Button
      variant="ghost"
      size="sm"
      className="w-full border-ink! border-dashed!"
      disabled={state === "busy"}
      onClick={async () => {
        setState("busy");
        try {
          await sharePostcard(await make(), filename, title);
          setState("done");
          const res = await stickerAction("pen-pal");
          if (res.ok) onStickers(res.data.stickers);
        } catch {
          setState("idle");
        }
      }}
    >
      ✉ {state === "busy" ? "Inking…" : state === "done" ? "Postcard made!" : "Make a postcard"}
    </Button>
  );
}

/** Now and then the intro card shares a fun fact or a solving tip. */
function FunFact({ puzzleId }: { puzzleId: string }) {
  const fact = factFor(puzzleId, dateKey());
  if (!fact) return null;
  return (
    <p className="mx-auto mt-4 max-w-[30ch] border-l-[3px] border-red bg-paper-2 px-3 py-2 text-left text-[12.5px] leading-snug text-ink-2">
      <span className="mb-0.5 block font-display text-[10px] tracking-[0.2em] text-red">DID YOU KNOW?</span>
      {fact}
    </p>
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

export function DefeatCard({ label, onRetry }: { label: string; onRetry: () => void }) {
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
        <p className="mt-4 font-display text-xs text-ink-3">{label}</p>
      </motion.section>
    </Backdrop>
  );
}

"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { petAction, stickerAction } from "@/app/actions";
import { AccessoryIcon, AccessoryOverlay } from "@/content/accessories";
import { ACCESSORIES, accessoryUnlocked, heartsFor, MAX_HEARTS, toNextHeart, type AccessoryId, type BondMap } from "@/content/bonds";
import { chaptersWithLevels, DIFFICULTY_LABEL, getLevel, isTaleUnlocked, LEVELS, levelNo, type Level } from "@/content/registry";
import { STICKERS, getSticker } from "@/content/stickers";
import { parseLetterId, VOICES } from "@/content/voices";
import { play } from "@/lib/audio";
import { formatTime } from "@/lib/format";
import { makePostcard, sharePostcard } from "@/lib/postcard";
import type { ProgressMap } from "@/lib/progress-types";
import { useSettings } from "@/lib/settings";

import { FamiliarArt } from "../familiar/familiar-art";
import { InkPicture } from "../familiar/ink-picture";
import { LetterPaper } from "../letters";
import { StickerBadge } from "../sticker";
import { Button, ButtonLink } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { BackIcon, CharmIcon, CharmSeal, DifficultyMarks, HeartGem, PlayIcon, ScrollIcon, StarGem } from "../ui/icons";

export function Grimoire({
  progress,
  bonds: initialBonds,
  stickers: initialStickers,
  initialTale,
}: {
  progress: ProgressMap;
  bonds: BondMap;
  stickers: string[];
  initialTale?: string;
}) {
  const startTale = initialTale && isTaleUnlocked(progress[initialTale]?.bestStars) ? initialTale : null;
  const [openId, setOpenId] = useState<string | null>(startTale);
  const [view, setView] = useState<"entry" | "tale">(startTale ? "tale" : "entry");
  const [tab, setTab] = useState<"familiars" | "stickers">("familiars");
  const [bonds, setBonds] = useState(initialBonds);
  const [stickers, setStickers] = useState(initialStickers);
  const [toast, setToast] = useState<string[]>([]);
  const accessories = useSettings((s) => s.accessories);
  const open = LEVELS.find((l) => l.id === openId);
  const awakened = LEVELS.filter((l) => progress[l.id]?.completed).length;
  const tales = LEVELS.filter((l) => isTaleUnlocked(progress[l.id]?.bestStars)).length;

  const earned = (ids: string[]) => {
    if (!ids.length) return;
    setStickers((s) => [...new Set([...s, ...ids])]);
    setToast(ids);
    play("sticker");
    setTimeout(() => setToast([]), 3200);
  };

  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-4 border-b-[3px] border-ink pb-3">
        <p className="font-brush text-2xl leading-tight">Familiars recorded</p>
        <div className="flex items-end gap-5">
          <p className="flex items-center gap-1.5 font-display text-lg leading-none" aria-label={`${tales} of ${LEVELS.length} tales unlocked`}>
            <ScrollIcon size={18} />
            {tales}
            <span className="text-sm text-ink-3">/{LEVELS.length}</span>
          </p>
          <p className="font-display text-3xl leading-none" aria-label={`${awakened} of ${LEVELS.length} familiars awake`}>
            {awakened}
            <span className="text-lg text-ink-3">/{LEVELS.length}</span>
          </p>
        </div>
      </div>

      <div role="tablist" aria-label="Grimoire sections" className="mb-8 inline-grid grid-cols-2 border-[2.5px] border-ink">
        {(["familiars", "stickers"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => {
              play("tap");
              setTab(t);
            }}
            className={`px-4 py-2 font-display text-sm tracking-wide ${tab === t ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-paper-2"}`}
          >
            {t === "familiars" ? "Familiars" : `Stickers ${stickers.filter((id) => getSticker(id)).length}/${STICKERS.length}`}
          </button>
        ))}
      </div>

      {tab === "familiars" ? (
        chaptersWithLevels().map(({ chapter, levels }) => (
          <section key={chapter.id} className="mb-10" aria-labelledby={`g-${chapter.id}`}>
            <h2 id={`g-${chapter.id}`} className="mb-4 inline-block -rotate-1 bg-ink px-3 py-1 font-brush text-xl text-paper">
              {chapter.name}
            </h2>
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {levels.map((level, i) => {
                const awake = Boolean(progress[level.id]?.completed);
                const stars = progress[level.id]?.bestStars ?? 0;
                const seal = awake && stars === 0 ? (getLevel(progress[level.id]?.charmId ?? "")?.elementStyle.glyph ?? "✦") : null;
                const tale = isTaleUnlocked(stars);
                const hearts = heartsFor(bonds[level.id]?.affection ?? 0);
                const accessory = accessories[level.id];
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
                        setView("entry");
                        setOpenId(level.id);
                      }}
                      className={`group relative flex w-full flex-col items-center border-[2.5px] border-ink p-2.5 pb-3 text-center shadow-[4px_4px_0_var(--color-ink)] transition-[translate,box-shadow] duration-150 hover:-translate-x-px hover:-translate-y-px hover:shadow-[6px_6px_0_var(--color-ink)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--color-ink)] ${awake ? "bg-paper" : "bg-paper-2"}`}
                      aria-label={awake ? `${level.name}, ${level.epithet}, ${hearts} of ${MAX_HEARTS} hearts` : `Familiar ${level.number}, still asleep`}
                    >
                      <span className="absolute left-2 top-1.5 font-display text-xs">No.{levelNo(level.number)}</span>
                      {awake && (
                        <span className="absolute right-2 top-1.5 flex items-center gap-px">
                          {seal ? <CharmSeal glyph={seal} size={16} /> : [0, 1, 2].map((s) => <StarGem key={s} size={12} filled={s < stars} />)}
                        </span>
                      )}
                      {tale && (
                        <span className="absolute left-2 top-6 text-red" title="Tale unlocked">
                          <ScrollIcon size={15} />
                        </span>
                      )}
                      <div className="relative mt-3 aspect-square w-full">
                        {!awake && <div aria-hidden className="tone absolute inset-4 rounded-full opacity-20" />}
                        <FamiliarArt levelId={level.id} variant={awake ? "full" : "silhouette"} animated={false} className="relative size-full" />
                        {awake && accessory && accessoryUnlocked(accessory, hearts) && <AccessoryOverlay familiarId={level.id} accessory={accessory} />}
                      </div>
                      <span className={`mt-1 ${awake ? "font-brush text-xl" : "font-display text-base tracking-widest text-ink-3"}`}>{awake ? level.name : "? ? ?"}</span>
                      <span className="mt-1 flex items-center gap-2">
                        <DifficultyMarks value={level.difficulty} size={7} />
                        {awake && hearts > 0 && (
                          <span className="flex items-center gap-0.5 font-display text-[11px] text-red" aria-hidden>
                            ♥{hearts}
                          </span>
                        )}
                      </span>
                    </button>
                  </motion.li>
                );
              })}
            </ul>
          </section>
        ))
      ) : (
        <StickerBook earned={stickers} />
      )}

      <Dialog
        open={Boolean(open)}
        onClose={() => setOpenId(null)}
        title={open ? (view === "tale" ? "THE TALE" : `No.${levelNo(open.number)} · ${open.width}×${open.height}`) : undefined}
      >
        {open && view === "entry" && (
          <Entry
            key={open.id}
            level={open}
            progress={progress}
            affection={bonds[open.id]?.affection ?? 0}
            onTale={() => setView("tale")}
            onBond={(affection) => setBonds((b) => ({ ...b, [open.id]: { pets: b[open.id]?.pets ?? 0, affection } }))}
            onStickers={earned}
          />
        )}
        {open && view === "tale" && <Tale level={open} onBack={() => setView("entry")} />}
      </Dialog>

      <StickerToast ids={toast} />
    </>
  );
}

/* ── Sticker book ────────────────────────────────────────────────── */

function StickerBook({ earned }: { earned: string[] }) {
  const have = new Set(earned);
  return (
    <section aria-label="Sticker book" className="mb-10 border-[3px] border-ink bg-paper p-4 shadow-[6px_6px_0_var(--color-ink)] sm:p-6">
      <p className="mb-5 text-sm text-ink-3">Every sticker is earned by playing. Locked ones say how.</p>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4">
        {STICKERS.map((s) => {
          const got = have.has(s.id);
          return (
            <li key={s.id} className="flex flex-col items-center text-center">
              <StickerBadge sticker={s} earned={got} size={88} />
              <p className={`mt-2 font-display text-[13px] ${got ? "text-ink" : "text-graphite"}`}>{got ? s.name : "? ? ?"}</p>
              <p className="mt-0.5 text-xs leading-snug text-ink-3">{s.hint}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function StickerToast({ ids }: { ids: string[] }) {
  const sticker = ids.length ? getSticker(ids[0]!) : undefined;
  return (
    <AnimatePresence>
      {sticker && (
        <motion.div
          role="status"
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 60, opacity: 0 }}
          transition={{ type: "spring", stiffness: 380, damping: 26 }}
          className="fixed bottom-[max(16px,var(--safe-bottom))] left-1/2 z-[60] flex -translate-x-1/2 items-center gap-3 border-[2.5px] border-ink bg-paper py-2 pl-2 pr-4 shadow-[4px_4px_0_var(--color-red)]"
        >
          <StickerBadge sticker={sticker} earned size={44} />
          <span>
            <span className="block font-display text-[10px] tracking-[0.2em] text-red">NEW STICKER{ids.length > 1 ? `S ×${ids.length}` : ""}</span>
            <span className="block font-display text-sm">{sticker.name}</span>
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── Entry ───────────────────────────────────────────────────────── */

function Hearts({ affection }: { affection: number }) {
  const hearts = heartsFor(affection);
  const next = toNextHeart(affection);
  return (
    <div className="mt-2 flex items-center justify-center gap-2">
      <span className="flex gap-0.5" role="img" aria-label={`${hearts} of ${MAX_HEARTS} hearts`}>
        {Array.from({ length: MAX_HEARTS }, (_, i) => (
          <HeartGem key={i} size={20} broken={i >= hearts} />
        ))}
      </span>
      <span className="text-xs text-ink-3">{next === null ? "Best friends!" : `${next} to the next heart`}</span>
    </div>
  );
}

type Pop = { id: number; x: number };

function Entry({
  level,
  progress,
  affection,
  onTale,
  onBond,
  onStickers,
}: {
  level: Level;
  progress: ProgressMap;
  affection: number;
  onTale: () => void;
  onBond: (affection: number) => void;
  onStickers: (ids: string[]) => void;
}) {
  const p = progress[level.id];
  const awake = Boolean(p?.completed);
  const el = level.elementStyle;
  const stars = p?.bestStars ?? 0;
  const voice = VOICES[level.id];
  const hearts = heartsFor(affection);
  const accessory = useSettings((s) => s.accessories[level.id]);
  const companion = useSettings((s) => s.companion);
  const received = useSettings((s) => s.mail.received);
  const set = useSettings((s) => s.set);
  const artRef = useRef<HTMLDivElement>(null);
  const pictureRef = useRef<HTMLDivElement>(null);

  /* Petting: a heart per tap, a purr for a flurry; synced to the server in batches. */
  const [pops, setPops] = useState<Pop[]>([]);
  const [said, setSaid] = useState<{ text: string; key: number } | null>(null);
  const [wiggle, setWiggle] = useState(0);
  const [gain, setGain] = useState<number | null>(null);
  const pending = useRef(0);
  const flushTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const taps = useRef<number[]>([]);
  const seq = useRef(0);

  const flush = () => {
    if (flushTimer.current) clearTimeout(flushTimer.current);
    const n = pending.current;
    pending.current = 0;
    if (!n) return;
    void petAction(level.id, n)
      .then((res) => {
        if (!res.ok) return;
        onBond(res.data.bond.affection);
        if (res.data.bond.gained) {
          setGain(res.data.bond.gained);
          setTimeout(() => setGain(null), 1600);
        }
        onStickers(res.data.stickers);
      })
      .catch(() => {});
  };
  // Send any last pets when the page closes.
  const flushRef = useRef(flush);
  useEffect(() => {
    flushRef.current = flush;
  });
  useEffect(() => () => flushRef.current(), []);

  const pet = () => {
    if (!voice) return;
    const now = performance.now();
    taps.current = [...taps.current.filter((t) => now - t < 2500), now];
    const id = ++seq.current;
    setPops((list) => [...list, { id, x: Math.random() * 60 + 20 }]);
    setTimeout(() => setPops((list) => list.filter((x) => x.id !== id)), 950);
    setWiggle(id);
    if (taps.current.length >= 5) {
      taps.current = [];
      play("purr");
      setSaid({ text: voice.pet[voice.pet.length - 1]!, key: id });
    } else {
      play("chirp", voice.pitch, "happy");
      if (Math.random() < 0.4) setSaid({ text: voice.pet[0]!, key: id });
    }
    pending.current++;
    if (flushTimer.current) clearTimeout(flushTimer.current);
    flushTimer.current = setTimeout(flush, 1200);
  };

  const [cardState, setCardState] = useState<"idle" | "busy" | "done">("idle");
  const postcard = async () => {
    // The illustration and its accessory: both are 400×400 SVG layers.
    const art = [...(artRef.current?.querySelectorAll<SVGSVGElement>("svg") ?? [])].filter((s) => s.viewBox.baseVal.width === 400);
    const inset = pictureRef.current?.querySelector("svg");
    if (!art.length) return;
    setCardState("busy");
    try {
      const blob = await makePostcard({
        kicker: `No.${levelNo(level.number)} · ${el.label}`,
        title: level.name,
        subtitle: level.epithet,
        stats: [stars ? "★".repeat(stars) : null, p?.bestTimeMs != null ? `best ${formatTime(p.bestTimeMs)}` : null, hearts ? `${"♥".repeat(hearts)}` : null]
          .filter(Boolean)
          .join("  ·  "),
        art,
        inset,
        stamp: stars ? { big: String(stars), small: "STARS" } : undefined,
      });
      await sharePostcard(blob, `glimmergrid-${level.id}.png`, level.name);
      setCardState("done");
      const res = await stickerAction("pen-pal");
      if (res.ok) onStickers(res.data.stickers);
    } catch {
      setCardState("idle");
    }
  };

  const letters = (voice?.letters ?? []).map((_, i) => `${level.id}:${i}`).filter((id) => received.includes(id));

  return (
    <div className="text-center">
      <div className="relative mx-auto mt-3 aspect-square w-[min(64vw,260px)]">
        <div aria-hidden className="focus-lines absolute inset-0 opacity-15" />
        {awake ? (
          <button type="button" onClick={pet} aria-label={`Pet ${level.name}`} className="group relative block size-full cursor-grab rounded-full outline-none focus-visible:outline-3 focus-visible:outline-red active:cursor-grabbing">
            <motion.div key={wiggle} ref={artRef} className="relative size-full" animate={wiggle ? { scale: [1, 1.06, 0.97, 1], rotate: [0, -3, 3, 0] } : undefined} transition={{ duration: 0.45 }}>
              <FamiliarArt levelId={level.id} className="relative size-full" />
              {accessory && accessoryUnlocked(accessory, hearts) && <AccessoryOverlay familiarId={level.id} accessory={accessory} />}
            </motion.div>
            {pops.map((h) => (
              <span key={h.id} aria-hidden className="pointer-events-none absolute top-1/3 animate-[heart-pop_0.95s_var(--ease-out-expo)_forwards] font-display text-2xl text-red" style={{ left: `${h.x}%` }}>
                ♥
              </span>
            ))}
            <AnimatePresence>
              {said && (
                <motion.span
                  key={said.key}
                  initial={{ opacity: 0, y: 6, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  onAnimationComplete={() => setTimeout(() => setSaid((s) => (s?.key === said.key ? null : s)), 1800)}
                  className="absolute -top-2 right-0 max-w-[60%] rounded-2xl border-2 border-ink bg-paper px-2.5 py-1 text-[12px] font-bold leading-snug shadow-[2px_2px_0_var(--color-ink)]"
                >
                  {said.text}
                </motion.span>
              )}
            </AnimatePresence>
            {gain !== null && (
              <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 animate-[rise_0.4s_var(--ease-out-expo)_both] border-2 border-ink bg-red px-2 font-display text-xs text-paper">
                +{gain} ♥
              </span>
            )}
          </button>
        ) : (
          <FamiliarArt levelId={level.id} variant="silhouette" className="relative size-full" />
        )}
      </div>
      <h2 className="font-brush text-4xl leading-tight">{awake ? level.name : "A sleeping familiar"}</h2>
      <p className="mt-1 text-sm font-bold text-ink-3">{awake ? level.epithet : `“${level.intro}”`}</p>
      {awake && <Hearts affection={affection} />}
      <p className="mt-2 inline-flex items-center gap-2 border-2 border-ink px-2 py-0.5 text-xs font-bold">
        <span style={{ color: el.accent }}>{el.glyph}</span> {el.label} · {DIFFICULTY_LABEL[level.difficulty]}
        <DifficultyMarks value={level.difficulty} size={7} />
      </p>

      {awake ? (
        <>
          <p className="mt-1 text-xs text-ink-3">Tap {level.name} to pet it.</p>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-2">{level.lore}</p>

          {/* accessory + companion */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {[null, ...ACCESSORIES].map((a) => {
              const id = a?.id ?? null;
              const ok = !a || accessoryUnlocked(a.id, hearts);
              const on = (accessory ?? null) === id;
              return (
                <button
                  key={id ?? "none"}
                  type="button"
                  disabled={!ok}
                  aria-pressed={on}
                  title={a ? (ok ? a.name : `${a.name}: ${a.hearts} hearts`) : "No accessory"}
                  onClick={() => {
                    play("tap");
                    const next = { ...useSettings.getState().accessories };
                    if (id) next[level.id] = id as AccessoryId;
                    else delete next[level.id];
                    set("accessories", next);
                  }}
                  className={`relative grid size-11 place-items-center border-[2.5px] border-ink ${on ? "bg-ink text-paper" : "bg-paper"} disabled:opacity-40`}
                >
                  {a ? <AccessoryIcon accessory={a.id} size={30} /> : <span className="font-display text-[10px]">NONE</span>}
                  {a && !ok && <span className="absolute -bottom-2 -right-2 border-2 border-ink bg-paper px-1 font-display text-[9px]">♥{a.hearts}</span>}
                </button>
              );
            })}
            <Button
              variant={companion === level.id ? "ink" : "paper"}
              size="sm"
              className="ml-1"
              aria-pressed={companion === level.id}
              onClick={() => {
                play("tap");
                set("companion", companion === level.id ? null : level.id);
              }}
            >
              {companion === level.id ? "★ Companion" : "Make companion"}
            </Button>
          </div>

          {isTaleUnlocked(stars) ? (
            <Button
              variant="ink"
              className="mt-4 w-full"
              onClick={() => {
                play("tap");
                onTale();
              }}
            >
              <ScrollIcon size={18} /> Read its tale
            </Button>
          ) : (
            <div className="mt-4 flex items-center gap-3 border-[2.5px] border-dashed border-ink/60 p-3 text-left">
              <ScrollIcon size={24} className="shrink-0 text-ink-3" />
              <p className="flex-1 text-sm text-ink-3">
                Its tale is sealed. Solve the puzzle with <b className="text-ink">3 stars</b>, without a charm, to read it.
              </p>
              <span className="flex shrink-0 gap-px" aria-label={`Best: ${stars} of 3 stars`}>
                {[0, 1, 2].map((s) => (
                  <StarGem key={s} size={14} filled={s < stars} />
                ))}
              </span>
            </div>
          )}

          <div className="mt-3 flex items-start gap-3 border-[2.5px] border-ink p-3 text-left">
            <span className="grid size-9 shrink-0 place-items-center border-2 border-ink" style={{ color: el.accent }}>
              <CharmIcon size={20} />
            </span>
            <p className="text-sm">
              <span className="block font-display">
                Charm · <span style={{ color: el.accent }}>{el.glyph}</span> {level.charm.name}
              </span>
              <span className="text-ink-3">{level.charm.blurb} Choose it on any other puzzle&apos;s intro.</span>
            </p>
          </div>

          {voice && (
            <div className="mt-3 border-[2.5px] border-ink bg-paper-2 p-3 text-left">
              <p className="font-display text-[11px] tracking-[0.2em] text-red">FOLKLORE</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-2">{voice.folklore}</p>
            </div>
          )}

          {letters.length > 0 && (
            <details className="mt-3 border-[2.5px] border-ink p-3 text-left">
              <summary className="cursor-pointer font-display text-sm">
                Letters from {level.name} ({letters.length})
              </summary>
              <div className="mt-4 space-y-5">
                {letters.map((id) => {
                  const l = parseLetterId(id)!;
                  return <LetterPaper key={id} familiarId={level.id} text={voice!.letters[l.index]!} />;
                })}
              </div>
            </details>
          )}

          <div className="mt-5 flex items-center gap-4 border-[2.5px] border-ink p-3 text-left">
            <div ref={pictureRef} className="size-20 shrink-0">
              <InkPicture level={level} className="size-full border-2 border-ink" />
            </div>
            <dl className="grid flex-1 grid-cols-2 gap-x-3 gap-y-1 text-sm">
              <dt className="font-bold text-ink-3">Best time</dt>
              <dd className="text-right font-display tabular-nums">{p?.bestTimeMs != null ? formatTime(p.bestTimeMs) : "—"}</dd>
              <dt className="font-bold text-ink-3">Fewest hints</dt>
              <dd className="text-right font-display tabular-nums">{p?.fewestHints ?? "—"}</dd>
              <dt className="font-bold text-ink-3">Solved</dt>
              <dd className="text-right font-display tabular-nums">{p?.timesCompleted ?? 0}×</dd>
            </dl>
          </div>
          <Button variant="paper" className="mt-3 w-full" disabled={cardState === "busy"} onClick={postcard}>
            ✉ {cardState === "busy" ? "Inking…" : cardState === "done" ? "Postcard made! Another?" : "Make a postcard"}
          </Button>
        </>
      ) : (
        <p className="mt-4 text-[15px] text-ink-2">
          Solve its {level.width}×{level.height} pattern to wake it and learn its story.
        </p>
      )}
      <ButtonLink href={`/play/${level.id}`} transitionTypes={["nav-forward"]} variant="red" className="mt-3 w-full" size="lg">
        <PlayIcon size={18} /> {awake ? "Solve again" : "Go to puzzle"}
      </ButtonLink>
    </div>
  );
}

/** A familiar's tale, set like a storybook page with a brush drop cap. */
function Tale({ level, onBack }: { level: Level; onBack: () => void }) {
  return (
    <article className="text-left">
      <div className="mt-3 flex items-center gap-4">
        <div className="relative size-24 shrink-0">
          <div aria-hidden className="tone absolute inset-2 rounded-full opacity-20" />
          <FamiliarArt levelId={level.id} className="relative size-full" />
        </div>
        <div className="min-w-0">
          <h3 className="font-brush text-4xl leading-tight">{level.name}</h3>
          <p className="text-sm font-bold text-ink-3">{level.epithet}</p>
        </div>
      </div>
      <div className="mt-4 space-y-3 border-t-[3px] border-ink pt-4 text-[15px] leading-relaxed text-ink-2">
        {level.tale.map((para, i) => (
          <p key={i} className={i === 0 ? "first-letter:float-left first-letter:mr-2 first-letter:font-brush first-letter:text-5xl first-letter:leading-[0.85] first-letter:text-red" : ""}>
            {para}
          </p>
        ))}
      </div>
      <p className="mt-4 text-right font-brush text-lg text-ink-3">— from the Grimoire</p>
      <Button variant="paper" className="mt-4 w-full" onClick={onBack}>
        <BackIcon size={18} /> Back
      </Button>
    </article>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

import { INK, InkDefs, PAPER, RED, rough } from "@/content/ink";
import { chaptersWithLevels, getLevel, isPageUnlocked, isUnlocked, LEVELS, levelNo, pageForChapter, type Level, type MangaPage } from "@/content/registry";
import type { ChapterDefinition, Scenery } from "@/content/types";
import { VOICES } from "@/content/voices";
import { seeded } from "@/lib/format";
import type { ProgressMap } from "@/lib/progress-types";

import { FamiliarArt } from "../familiar/familiar-art";
import { ensoPath } from "../logo";
import { CharmSeal, DifficultyMarks, LockIcon, StarGem } from "../ui/icons";
import { MapProp, type PropKind } from "./props";

const VB_W = 400;
const TOP = 150;
const GAP = 196;
const BOTTOM = 120;

/** Which props each scenery scatters (with weights), and whether the page is inverted. */
const SCENERY: Record<Scenery, { props: [PropKind, number][]; inverted: boolean }> = {
  forest: { props: [["pine", 5], ["oak", 4], ["bush", 3], ["mushroom", 2], ["grass", 4], ["rock", 2]], inverted: false },
  mountain: { props: [["peak", 4], ["pine", 4], ["cloud", 3], ["rock", 3], ["grass", 2]], inverted: false },
  shrine: { props: [["torii", 2], ["lantern", 3], ["bamboo", 4], ["sakura", 3], ["rock", 2], ["grass", 3]], inverted: false },
  abyss: { props: [["wave", 5], ["kelp", 4], ["swirl", 3], ["rock", 3]], inverted: true },
  harbor: { props: [["wave", 6], ["boat", 3], ["gull", 3], ["buoy", 2], ["lighthouse", 1], ["rock", 2]], inverted: false },
};

/** Rounded so server (Node) and browser Math.sin agree to the last digit. */
const round1 = (n: number) => Math.round(n * 10) / 10;

function nodePositions(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    x: round1(VB_W / 2 + Math.sin(i * 1.3 + 0.5) * 96),
    y: TOP + i * GAP,
  }));
}

/** Catmull–Rom spline through the points, as an SVG path. */
function smoothPath(points: { x: number; y: number }[]) {
  if (points.length < 2) return "";
  let d = `M${points[0]!.x} ${points[0]!.y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function scatterProps(scenery: Scenery, nodes: { x: number; y: number }[], height: number, seed: number) {
  const rand = seeded(seed);
  const table = SCENERY[scenery].props;
  const total = table.reduce((s, [, w]) => s + w, 0);
  const pick = (): PropKind => {
    let r = rand() * total;
    for (const [k, w] of table) if ((r -= w) <= 0) return k;
    return table[0]![0];
  };
  const props: { kind: PropKind; x: number; y: number; s: number; flip: boolean }[] = [];
  for (let y = 50; y < height - 10; y += 30) {
    for (const side of [0, 1]) {
      if (rand() < 0.4) continue;
      const x = side === 0 ? 14 + rand() * 110 : VB_W - 14 - rand() * 110;
      const py = y + rand() * 22;
      const near = nodes.some((n) => Math.hypot((n.x - x) * 0.9, n.y + 18 - py) < 88);
      const trailX = VB_W / 2 + Math.sin(((py - TOP) / GAP) * 1.3 + 0.5) * 96;
      if (near || Math.abs(trailX - x) < 48) continue;
      props.push({ kind: pick(), x: round1(x), y: round1(py), s: round1(0.85 + rand() * 0.45), flip: rand() < 0.5 });
    }
  }
  return props.sort((a, b) => a.y - b.y);
}

export function WorldMap({ progress }: { progress: ProgressMap }) {
  const completed = new Set(Object.values(progress).filter((p) => p.completed).map((p) => p.levelId));
  const currentRef = useRef<HTMLAnchorElement>(null);
  const currentId = LEVELS.find((l) => isUnlocked(l, completed) && !completed.has(l.id))?.id;

  useEffect(() => {
    const el = currentRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < 90 || rect.bottom > innerHeight - 40) el.scrollIntoView({ block: "center" });
  }, []);

  /* Now and then an awake familiar on screen says something. */
  const [chatter, setChatter] = useState<{ id: string; text: string; key: number } | null>(null);
  useEffect(() => {
    let n = 0;
    let hide: ReturnType<typeof setTimeout> | null = null;
    const tick = () => {
      if (document.visibilityState !== "visible") return;
      const visible = [...document.querySelectorAll<HTMLElement>("[data-chatter]")].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.top > 80 && r.bottom < innerHeight - 20;
      });
      const el = visible[Math.floor(Math.random() * visible.length)];
      const voice = el ? VOICES[el.dataset.chatter!] : undefined;
      if (!el || !voice) return;
      const lines = [voice.idle, voice.greet, ...voice.cheer];
      setChatter({ id: el.dataset.chatter!, text: lines[Math.floor(Math.random() * lines.length)]!, key: ++n });
      if (hide) clearTimeout(hide);
      hide = setTimeout(() => setChatter(null), 3600);
    };
    const first = setTimeout(tick, 2500);
    const id = setInterval(tick, 7500);
    return () => {
      clearTimeout(first);
      clearInterval(id);
      if (hide) clearTimeout(hide);
    };
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-[470px] flex-col gap-14 pb-12">
      {chaptersWithLevels().map(({ chapter, levels }, ci) => (
        <ChapterPage
          key={chapter.id}
          chapter={chapter}
          index={ci}
          levels={levels}
          progress={progress}
          completed={completed}
          currentId={currentId}
          currentRef={currentRef}
          chatter={chatter}
        />
      ))}
      <ComingSoon />
    </div>
  );
}

function ChapterPage({
  chapter,
  index,
  levels,
  progress,
  completed,
  currentId,
  currentRef,
  chatter,
}: {
  chapter: ChapterDefinition;
  index: number;
  levels: Level[];
  progress: ProgressMap;
  completed: Set<string>;
  currentId: string | undefined;
  currentRef: React.RefObject<HTMLAnchorElement | null>;
  chatter: { id: string; text: string; key: number } | null;
}) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const { inverted } = SCENERY[chapter.scenery];
  const fg = inverted ? PAPER : INK;
  const bg = inverted ? INK : PAPER;
  const page = pageForChapter(chapter.id);
  const nodes = nodePositions(levels.length + (page ? 1 : 0));
  const height = TOP + (nodes.length - 1) * GAP + BOTTOM;
  const props = scatterProps(chapter.scenery, nodes, height, 17 + index * 31);
  const trail = smoothPath([{ x: VB_W / 2, y: 0 }, ...nodes, { x: VB_W / 2, y: height }]);
  const done = levels.filter((l) => completed.has(l.id)).length;
  const ink = { fg, bg, toneFill: `url(#${u(inverted ? "tone-inv" : "tone")})`, red: RED };

  return (
    <section aria-labelledby={`ch-${chapter.id}`} className="relative px-3">
      {/* chapter title card */}
      <header className="relative z-10 mb-[-18px] ml-1 flex items-end gap-3">
        <div className="-rotate-2 border-[3px] border-ink bg-ink px-4 py-2 text-paper shadow-[4px_4px_0_var(--color-red)]">
          <p className="flex items-center justify-between gap-4 font-display text-[11px] tracking-[0.25em] text-red">
            <span>CHAPTER {levelNo(index + 1)}</span>
            <span className="tracking-normal text-paper/70">
              {done}/{levels.length}
            </span>
          </p>
          <h2 id={`ch-${chapter.id}`} className="font-brush text-[26px] leading-tight">
            {chapter.name}
          </h2>
        </div>
      </header>

      <div
        className="relative overflow-hidden border-[3px] border-ink shadow-[6px_6px_0_var(--color-ink)]"
        style={{ aspectRatio: `${VB_W} / ${height}`, background: bg }}
      >
        <svg className="art absolute inset-0 size-full" viewBox={`0 0 ${VB_W} ${height}`} aria-hidden="true">
          <defs>
            <InkDefs u={u} scale={0.7} />
            <pattern id={u("tone-inv")} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="5" height="5" fill={INK} />
              <circle cx="2.5" cy="2.5" r="1.1" fill={PAPER} />
            </pattern>
          </defs>
          {!inverted && <rect width={VB_W} height={height} fill={PAPER} />}
          <Backdrop scenery={chapter.scenery} height={height} u={u} />

          {/* the trail: a dry brush stroke with stepping-stone dashes */}
          <g filter={rough(u)}>
            <path d={trail} fill="none" stroke={fg} strokeWidth="13" strokeLinecap="round" opacity={inverted ? 0.85 : 1} />
            <path d={trail} fill="none" stroke={bg} strokeWidth="7" strokeLinecap="round" />
            <path d={trail} fill="none" stroke={fg} strokeWidth="2.4" strokeDasharray="1 11" strokeLinecap="round" />
          </g>
          <g filter={rough(u)}>
            {props.map((p, i) => (
              <MapProp key={i} {...p} ink={ink} />
            ))}
          </g>
        </svg>

        {levels.map((level, i) => {
          const unlocked = isUnlocked(level, completed);
          const isDone = completed.has(level.id);
          const isCurrent = level.id === currentId;
          const pos = nodes[i]!;
          return (
            <LevelNode
              key={level.id}
              ref={isCurrent ? currentRef : undefined}
              level={level}
              inverted={inverted}
              stars={progress[level.id]?.bestStars ?? 0}
              state={isDone ? "done" : isCurrent ? "current" : unlocked ? "open" : "locked"}
              inProgress={Boolean(progress[level.id]?.savedGame)}
              sealGlyph={progress[level.id]?.charmId ? getLevel(progress[level.id]!.charmId!)?.elementStyle.glyph : undefined}
              says={chatter?.id === level.id ? chatter : null}
              style={{ left: `${(pos.x / VB_W) * 100}%`, top: `${(pos.y / height) * 100}%` }}
            />
          );
        })}
        {page && (
          <FinaleNode
            page={page}
            inverted={inverted}
            unlocked={isPageUnlocked(page, completed)}
            done={page.panels.filter((p) => completed.has(p.id)).length}
            solved={page.panels.map((p) => completed.has(p.id))}
            style={{ left: `${(nodes[levels.length]!.x / VB_W) * 100}%`, top: `${(nodes[levels.length]!.y / height) * 100}%` }}
          />
        )}
      </div>
      <p className="mt-3 text-right font-brush text-base text-ink-3">— {chapter.subtitle}</p>
    </section>
  );
}

function Backdrop({ scenery, height, u }: { scenery: Scenery; height: number; u: (n: string) => string }) {
  const rand = seeded(height + scenery.length);
  switch (scenery) {
    case "forest":
      return (
        <g opacity="0.5">
          {Array.from({ length: 5 }, (_, i) => (
            <ellipse key={i} cx={round1(rand() * VB_W)} cy={round1(80 + rand() * (height - 160))} rx={round1(60 + rand() * 60)} ry={round1(16 + rand() * 10)} fill={`url(#${u("tone-light")})`} />
          ))}
        </g>
      );
    case "mountain":
      return (
        <g>
          {Array.from({ length: Math.ceil(height / 260) }, (_, i) => {
            const y = 120 + i * 260;
            return (
              <path
                key={i}
                d={`M0 ${y + 60} L${round1(60 + rand() * 40)} ${y - 20} L${round1(150 + rand() * 30)} ${y + 30} L${round1(250 + rand() * 30)} ${y - 40} L${round1(340 + rand() * 20)} ${y + 20} L400 ${y} L400 ${y + 80} L0 ${y + 80} Z`}
                fill={`url(#${u("tone-light")})`}
                opacity="0.55"
              />
            );
          })}
        </g>
      );
    case "shrine":
      return (
        <g>
          <circle cx={VB_W - 70} cy={90} r={46} fill={RED} opacity="0.9" />
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M0 ${round1(140 + i * (height / 6))} Q ${VB_W / 2} ${round1(120 + i * (height / 6))} ${VB_W} ${round1(150 + i * (height / 6))}`} stroke={INK} strokeOpacity="0.08" strokeWidth="18" fill="none" />
          ))}
        </g>
      );
    case "harbor":
      // A rolling sea: long swell lines and patches of light tone, with a red moon low on the water.
      return (
        <g>
          <circle cx={74} cy={96} r={34} fill={RED} opacity="0.9" />
          {Array.from({ length: Math.ceil(height / 70) }, (_, i) => {
            const y = 150 + i * 70;
            const a = round1(4 + rand() * 6);
            return <path key={i} d={`M0 ${y} Q 50 ${y - a} 100 ${y} T 200 ${y} T 300 ${y} T 400 ${y}`} stroke={INK} strokeOpacity="0.1" strokeWidth="3" fill="none" />;
          })}
          {Array.from({ length: 4 }, (_, i) => (
            <ellipse key={`t${i}`} cx={round1(rand() * VB_W)} cy={round1(160 + rand() * (height - 240))} rx={round1(70 + rand() * 60)} ry={round1(12 + rand() * 8)} fill={`url(#${u("tone-light")})`} opacity="0.45" />
          ))}
        </g>
      );
    case "abyss":
      return (
        <g>
          {Array.from({ length: 26 }, (_, i) => (
            <circle key={i} className={`a-drift d${(i % 5) + 1}`} cx={round1(rand() * VB_W)} cy={round1(rand() * height)} r={round1(1 + rand() * 3)} fill="none" stroke={PAPER} strokeOpacity="0.5" strokeWidth="1.2" />
          ))}
        </g>
      );
  }
}

function LevelNode({
  level,
  state,
  stars,
  inProgress,
  sealGlyph,
  says,
  inverted,
  style,
  ref,
}: {
  level: Level;
  state: "done" | "current" | "open" | "locked";
  stars: number;
  inProgress: boolean;
  /** Element glyph of the charm behind a charmed clear (shown while there are no stars). */
  sealGlyph?: string;
  /** A line of map chatter, while this familiar is talking. */
  says?: { text: string; key: number } | null;
  inverted: boolean;
  style: CSSProperties;
  ref?: React.Ref<HTMLAnchorElement>;
}) {
  const sealed = state === "done" && stars === 0;
  const label = state === "done" ? level.name : state === "locked" ? "· · ·" : `No.${levelNo(level.number)}`;
  const ring = state === "current" ? RED : INK;

  const medallion = (
    <span className={`relative grid size-[86px] place-items-center transition-transform duration-200 ease-(--ease-spring) ${state === "locked" ? "" : "group-hover:scale-105 group-active:scale-95"}`}>
      {/* brushed ring */}
      <svg viewBox="0 0 100 100" className={`absolute inset-0 size-full ${state === "current" ? "animate-[spin_18s_linear_infinite]" : ""}`} aria-hidden="true">
        {state === "locked" ? (
          <circle cx="50" cy="50" r="40" fill={PAPER} stroke={INK} strokeOpacity="0.55" strokeWidth="3" strokeDasharray="6 7" />
        ) : (
          <>
            <circle cx="50" cy="50" r="38" fill={PAPER} />
            <path d={ensoPath(50, 50, 41, state === "current" ? 11 : 8, -100 + level.number * 37, 330)} fill={ring} />
          </>
        )}
      </svg>
      <span className="relative grid size-[62px] place-items-center overflow-hidden rounded-full">
        {state === "done" ? (
          // An awakened familiar shows itself on the map (its solved picture is on the board and in the Grimoire).
          <FamiliarArt levelId={level.id} animated={false} className="size-full scale-[1.22]" />
        ) : state === "locked" ? (
          <LockIcon size={24} className="text-graphite" />
        ) : (
          <span className="font-display text-[26px] leading-none text-ink">{levelNo(level.number)}</span>
        )}
      </span>
      {state === "done" && !sealed && (
        <span className="absolute -right-1 -top-1 grid size-7 -rotate-12 place-items-center border-2 border-ink bg-red font-display text-xs text-paper shadow-[2px_2px_0_var(--color-ink)]">
          {stars}
        </span>
      )}
      {sealed && <CharmSeal glyph={sealGlyph ?? "✦"} size={28} className="absolute -right-1 -top-1 shadow-[2px_2px_0_var(--color-ink)]" />}
    </span>
  );

  const content = (
    <>
      {says && (
        <span
          key={says.key}
          aria-hidden
          className="pointer-events-none absolute -top-12 left-1/2 z-10 w-max max-w-[170px] -translate-x-1/2 animate-[rise_0.35s_var(--ease-out-expo)_both] rounded-2xl border-2 border-ink bg-paper px-2.5 py-1 text-center text-[11.5px] font-bold leading-snug text-ink shadow-[2px_2px_0_var(--color-ink)]"
        >
          {says.text}
          <span className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-ink bg-paper" />
        </span>
      )}
      {state === "current" && (
        <span aria-hidden className="absolute -top-11 left-1/2 -translate-x-1/2 animate-float">
          <span className={`relative block border-[2.5px] border-ink bg-paper px-3 py-1 font-display text-xs tracking-wider text-ink ${inverted ? "shadow-[3px_3px_0_var(--color-red)]" : "shadow-[3px_3px_0_var(--color-ink)]"}`}>
            {inProgress ? "RESUME!" : "PLAY!"}
            <span className={`absolute -bottom-[9px] left-1/2 h-0 w-0 -translate-x-1/2 border-x-[7px] border-t-[8px] border-x-transparent ${inverted ? "border-t-paper" : "border-t-ink"}`} />
          </span>
        </span>
      )}
      {medallion}
      <span
        className={`mt-0.5 whitespace-nowrap px-2 py-0.5 text-center font-display text-[11px] tracking-wide ${
          state === "locked" ? (inverted ? "text-paper/50" : "text-graphite") : "border-2 border-ink bg-paper text-ink"
        }`}
      >
        {label}
      </span>
      {state !== "locked" && (
        <span className="mt-1 flex items-center gap-1.5 bg-paper/90 px-1.5 py-0.5">
          {sealed ? (
            <span className="font-display text-[10px] tracking-widest text-red">SEALED</span>
          ) : state === "done" ? (
            [0, 1, 2].map((i) => <StarGem key={i} size={13} filled={i < stars} />)
          ) : (
            <DifficultyMarks value={level.difficulty} size={8} />
          )}
        </span>
      )}
    </>
  );

  const className = "group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center outline-none";

  if (state === "locked") {
    return (
      <div className={className} style={style} aria-label={`Level ${level.number}, locked`}>
        {content}
      </div>
    );
  }
  return (
    <Link
      ref={ref}
      data-chatter={state === "done" ? level.id : undefined}
      href={`/play/${level.id}`}
      transitionTypes={["nav-forward"]}
      className={className}
      style={style}
      aria-label={`${state === "done" ? level.name : `Level ${level.number}`}, ${level.width} by ${level.height}${sealed ? ", sealed with a charm" : state === "done" ? `, ${stars} stars` : ""}`}
    >
      {content}
    </Link>
  );
}

/** The chapter finale: a little manga page whose panels fill in as they are solved. */
function FinaleNode({
  page,
  inverted,
  unlocked,
  done,
  solved,
  style,
}: {
  page: MangaPage;
  inverted: boolean;
  unlocked: boolean;
  done: number;
  solved: boolean[];
  style: CSSProperties;
}) {
  const complete = done === page.panels.length;
  const tiers = page.tiers;
  const thumb = (
    <span
      className={`relative flex h-[92px] w-[70px] flex-col gap-[3px] border-[2.5px] bg-paper p-[4px] transition-transform duration-200 ease-(--ease-spring) ${
        unlocked ? "border-ink shadow-[4px_4px_0_var(--color-red)] group-hover:-rotate-2 group-hover:scale-105" : "border-dashed border-ink/60"
      }`}
    >
      {tiers.map((tier, t) => (
        <span key={t} className="flex min-h-0 flex-1 gap-[3px]">
          {tier.map((n) => {
            const panel = page.panels[n - 1]!;
            return (
              <span
                key={n}
                className={`min-w-0 border-[1.5px] ${unlocked ? "border-ink" : "border-ink/40"} ${solved[n - 1] ? "bg-ink" : "tone opacity-60 [--tone-size:4px]"}`}
                style={{ flex: `${panel.width / panel.height} 1 0` }}
              />
            );
          })}
        </span>
      ))}
      {!unlocked && (
        <span className="absolute inset-0 grid place-items-center">
          <LockIcon size={22} className="text-graphite" />
        </span>
      )}
      {complete && (
        <span className="absolute -right-3 -top-3 grid size-9 -rotate-12 place-items-center rounded-full border-[2.5px] border-red bg-paper font-display text-[10px] text-red shadow-[2px_2px_0_var(--color-ink)]">
          FIN
        </span>
      )}
    </span>
  );
  const content = (
    <>
      {thumb}
      <span
        className={`mt-1.5 whitespace-nowrap px-2 py-0.5 text-center font-display text-[11px] tracking-wide ${
          unlocked ? "border-2 border-ink bg-paper text-ink" : inverted ? "text-paper/50" : "text-graphite"
        }`}
      >
        {unlocked ? "FINALE" : "· · ·"}
      </span>
      {unlocked && (
        <span className="mt-1 bg-paper/90 px-1.5 py-0.5 font-display text-[10px] tracking-wider text-ink">
          {done}/{page.panels.length} PANELS
        </span>
      )}
    </>
  );
  const className = "group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center outline-none";
  if (!unlocked) {
    return (
      <div className={className} style={style} aria-label={`Chapter finale, ${page.title}. Wake every familiar in this chapter to open it.`}>
        {content}
      </div>
    );
  }
  return (
    <Link
      href={`/page/${page.id}`}
      transitionTypes={["nav-forward"]}
      className={className}
      style={style}
      aria-label={`Chapter finale: ${page.title}, ${done} of ${page.panels.length} panels inked`}
    >
      {content}
    </Link>
  );
}

function ComingSoon() {
  return (
    <div className="mx-3 flex flex-col items-center border-[3px] border-dashed border-ink/50 px-6 py-10 text-center">
      <p className="font-display text-xs tracking-[0.3em] text-red">TO BE CONTINUED</p>
      <h3 className="mt-2 font-brush text-2xl text-ink">The next scroll is still drying…</h3>
      <p className="mt-2 max-w-xs text-sm text-ink-3">More chapters and familiars are being inked. Solve them all and come back soon.</p>
    </div>
  );
}

import Link from "next/link";
import type { CSSProperties } from "react";

import { getChapter, getLevel, levelNo, type MangaPage, type Panel } from "@/content/registry";
import type { ProgressMap } from "@/lib/progress-types";

import { InkPicture } from "../familiar/ink-picture";
import { ButtonLink } from "../ui/button";
import { CharmSeal, DifficultyMarks, LockIcon, MapIcon, PlayIcon, StarGem } from "../ui/icons";

/**
 * A chapter-finale manga page. Unsolved panels are screentone squares with
 * their number; solved ones show the inked picture with its caption, speech
 * bubble or sound effect. Once every panel is inked the page is stamped FIN.
 */
export function MangaPageView({ page, progress, unlocked }: { page: MangaPage; progress: ProgressMap; unlocked: boolean }) {
  const chapter = getChapter(page.chapter);
  const done = page.panels.filter((p) => progress[p.id]?.completed).length;
  const complete = done === page.panels.length;

  return (
    <div className="mx-auto w-full max-w-[560px]">
      <div className="relative animate-[rise_0.6s_var(--ease-out-expo)_both] border-[3px] border-ink bg-paper p-3 shadow-[6px_6px_0_var(--color-ink)] sm:p-4">
        {/* chapter title strip */}
        <div className="mb-3 flex items-end justify-between gap-3 border-b-[3px] border-ink pb-2">
          <div className="min-w-0">
            <p className="font-display text-[11px] tracking-[0.25em] text-red">FINALE · {chapter?.name.toUpperCase()}</p>
            <h1 className="font-brush text-[28px] leading-tight sm:text-[34px]">{page.title}</h1>
          </div>
          <p className="shrink-0 font-display text-sm tabular-nums" aria-label={`${done} of ${page.panels.length} panels inked`}>
            {done}
            <span className="text-ink-3">/{page.panels.length}</span>
          </p>
        </div>

        <div className={`flex flex-col gap-2 sm:gap-2.5 ${unlocked ? "" : "pointer-events-none opacity-50 grayscale"}`}>
          {page.tiers.map((tier, t) => (
            <div key={t} className="flex gap-2 sm:gap-2.5">
              {tier.map((n) => {
                const panel = page.panels[n - 1]!;
                return <PanelCell key={panel.id} panel={panel} page={page} progress={progress} unlocked={unlocked} index={n} />;
              })}
            </div>
          ))}
        </div>

        {complete && (
          <div
            aria-hidden
            className="absolute -bottom-5 -right-3 grid size-24 animate-[stamp-in_0.7s_var(--ease-snap)_0.3s_both] place-items-center rounded-full border-[4px] border-red bg-paper font-display text-3xl text-red shadow-[3px_3px_0_var(--color-ink)]"
          >
            FIN
          </div>
        )}
      </div>

      <div className="mt-8 text-center">
        {!unlocked ? (
          <p className="mx-auto flex max-w-sm items-center justify-center gap-2 border-2 border-ink bg-paper px-4 py-3 text-sm font-bold">
            <LockIcon size={18} /> Wake every familiar in {chapter?.name} to open this page.
          </p>
        ) : complete ? (
          <p className="font-brush text-xl text-ink-2">The chapter is complete. Every panel is inked.</p>
        ) : (
          <p className="text-[15px] text-ink-3">{page.intro} Solve the panels in any order.</p>
        )}
        <ButtonLink href="/map" transitionTypes={["nav-back"]} variant="paper" className="mt-5">
          <MapIcon size={18} /> Back to map
        </ButtonLink>
      </div>
    </div>
  );
}

function PanelCell({ panel, page, progress, unlocked, index }: { panel: Panel; page: MangaPage; progress: ProgressMap; unlocked: boolean; index: number }) {
  const p = progress[panel.id];
  const solved = Boolean(p?.completed);
  const style: CSSProperties = { flex: `${panel.width / panel.height} 1 0`, aspectRatio: `${panel.width} / ${panel.height}`, animationDelay: `${0.08 * index}s` };
  const label = solved ? `Panel ${panel.number}, solved. Play again` : `Panel ${panel.number}, ${panel.width} by ${panel.height}${p?.savedGame ? ", in progress" : ""}`;

  return (
    <Link
      href={`/page/${page.id}/${panel.number}`}
      transitionTypes={["nav-forward"]}
      aria-label={label}
      tabIndex={unlocked ? undefined : -1}
      className="group relative block min-w-0 animate-[rise_0.5s_var(--ease-out-expo)_both] overflow-hidden border-[2.5px] border-ink bg-paper outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-red"
      style={style}
    >
      {solved ? (
        <>
          <InkPicture level={panel} className="absolute inset-0 size-full" />
          {panel.caption && (
            <span className="absolute left-0 top-0 max-w-[72%] border-b-2 border-r-2 border-ink bg-paper px-2 py-1 text-left text-[11px] font-bold leading-snug sm:text-xs">
              {panel.caption}
            </span>
          )}
          {panel.speech && (
            <span className="absolute bottom-2 right-2 max-w-[80%] rounded-[50%] border-2 border-ink bg-paper px-3 py-2 text-center text-[11px] font-bold leading-tight sm:text-xs">
              {panel.speech}
              <span aria-hidden className="absolute -top-[7px] left-1/4 h-3 w-3 rotate-45 border-l-2 border-t-2 border-ink bg-paper" />
            </span>
          )}
          {panel.sfx && (
            <span aria-hidden className="sfx pointer-events-none absolute right-1 top-1 -rotate-12 text-[clamp(1.1rem,6vw,1.9rem)] leading-none">
              {panel.sfx}
            </span>
          )}
          <span className="absolute bottom-1 left-1 flex items-center gap-px bg-paper/90 px-1 py-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            {p?.bestStars ? (
              [0, 1, 2].map((i) => <StarGem key={i} size={11} filled={i < p.bestStars} />)
            ) : p?.charmId ? (
              <CharmSeal glyph={getLevel(p.charmId)?.elementStyle.glyph ?? "✦"} size={14} />
            ) : null}
          </span>
        </>
      ) : (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 transition-colors group-hover:bg-paper-2">
          <span aria-hidden className="tone absolute inset-0 opacity-[0.16] [--tone-size:7px]" />
          <span className="relative font-display text-[clamp(1.6rem,8vw,2.6rem)] leading-none">{levelNo(panel.number)}</span>
          <span className="relative flex items-center gap-1.5 bg-paper px-1.5 font-display text-[10px] tracking-wider text-ink-3">
            {panel.width}×{panel.height}
            <DifficultyMarks value={panel.difficulty} size={6} />
          </span>
          {unlocked && (
            <span className="relative mt-1 inline-flex items-center gap-1 border-2 border-ink bg-paper px-2 py-0.5 font-display text-[10px] tracking-wider shadow-[2px_2px_0_var(--color-ink)] transition-transform group-hover:-translate-y-px">
              <PlayIcon size={10} /> {p?.savedGame ? "RESUME" : "INK IT"}
            </span>
          )}
        </span>
      )}
    </Link>
  );
}

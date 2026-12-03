"use client";

import { AnimatePresence } from "motion/react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useStore } from "zustand";

import { completeLevelAction, saveGameAction } from "@/app/actions";
import { withCharm } from "@/content/charms";
import { getChapter, getLevel, LEVELS, type Level, type Panel } from "@/content/registry";
import { decodeSnapshot, encodeSnapshot, type GameSnapshot } from "@/game/engine";
import { createGameStore } from "@/game/store";
import type { GameMode } from "@/game/types";
import { play, puzzleTune } from "@/lib/audio";
import { haptic } from "@/lib/haptics";
import type { CompletionResult, LevelProgress } from "@/lib/progress-types";
import { useSettings } from "@/lib/settings";

import { preloadFamiliar } from "../familiar/familiar-art";
import { HowToPlay } from "../how-to-play";
import { SettingsButton } from "../settings-button";
import { Button, IconLink } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { BackIcon, DifficultyMarks } from "../ui/icons";
import { Artboard, type ArtboardApi, type Rect } from "./artboard";
import { Board } from "./board";
import { charmPerch, CharmToken } from "./charm-token";
import { Companion, pickCompanion } from "./companion";
import { Ambience, SceneryLayer, type EnvId } from "./environment";
import { Hearts, InkCount, Timer } from "./hud";
import { DefeatCard, IntroCard, VictoryCard } from "./overlays";
import { allowsCharms, backHref, playLabel, playTitle, resolvePlay, type PlayTarget, type ResolvedPlay } from "./play-target";
import { Toolbar, ZoomIsland } from "./toolbar";

const SAVE_DEBOUNCE_MS = 800;

/** An awakened familiar usable as a charm on this puzzle, or null. */
function charmFamiliar(play: ResolvedPlay, id: string | null | undefined): Level | null {
  if (!id || !allowsCharms(play)) return null;
  return getLevel(id) ?? null;
}

function makeStore(play: ResolvedPlay, mode: GameMode, charmId: string | null, saved: GameSnapshot | null, autoCross: boolean) {
  const familiar = charmFamiliar(play, charmId);
  const effect = familiar?.charm.effect ?? null;
  return createGameStore(withCharm(play.puzzle, effect), mode, saved, {
    autoCross,
    charm: familiar && effect ? { id: familiar.id, effect } : null,
  });
}

export function GameScreen({
  target,
  progress,
  awakened = [],
  solvedPanels = [],
}: {
  target: PlayTarget;
  progress: LevelProgress | null;
  /** Ids of awakened familiars (offered as charms). */
  awakened?: string[];
  /** Panels only: ids of the page's panels already solved. */
  solvedPanels?: string[];
}) {
  // Stable per puzzle (see resolvePlay), so a server refresh doesn't restart the effects below.
  const p = resolvePlay(target);
  const puzzle = p.puzzle;
  const preferredMode = useSettings((s) => s.mode);
  const autoCross = useSettings((s) => s.autoCross);
  const tutorialSeen = useSettings((s) => s.tutorialSeen);
  const companionOn = useSettings((s) => s.companionOn);
  const chosenCompanion = useSettings((s) => s.companion);
  const setSetting = useSettings((s) => s.set);

  const [store, setStore] = useState(() => {
    const raw = progress?.savedGame ?? null;
    const familiar = charmFamiliar(p, raw?.charm);
    const saved = raw ? decodeSnapshot(withCharm(puzzle, familiar?.charm.effect ?? null), raw) : null;
    return makeStore(p, saved?.mode ?? "classic", familiar?.id ?? null, saved, autoCross);
  });
  /** Bumped whenever a new board replaces the store, so the board remounts cleanly. */
  const [generation, setGeneration] = useState(0);
  const swapStore = (next: typeof store) => {
    setStore(next);
    setGeneration((g) => g + 1);
  };
  const status = useStore(store, (s) => s.status);
  const started = useStore(store, (s) => s.started);
  const mode = useStore(store, (s) => s.mode);
  const charmId = useStore(store, (s) => s.charm);
  const charm = charmFamiliar(p, charmId);
  // Your chosen (or newest) friend keeps you company; a charm's familiar sits on the artboard itself.
  const picked = companionOn ? pickCompanion(chosenCompanion, awakened, LEVELS) : null;
  const companion = picked && picked.id !== charm?.id ? picked : null;

  const boardRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const artboardRef = useRef<ArtboardApi | null>(null);
  const dropStrokeRef = useRef<(() => void) | null>(null);
  const [boardSize, setBoardSize] = useState<{ w: number; h: number } | null>(null);
  const [announce, setAnnounce] = useState("");
  const [showVictory, setShowVictory] = useState(false);
  const [result, setResult] = useState<CompletionResult | null>(null);
  const [final, setFinal] = useState({ timeMs: 0, mistakes: 0, hintsUsed: 0 });
  const [helpOpen, setHelpOpen] = useState(false);
  const [introMode, setIntroMode] = useState<GameMode | null>(null);
  const [introCharm, setIntroCharm] = useState<string | null>(charmId);
  const [solved, setSolved] = useState(() => new Set(solvedPanels));

  const charmOptions = useMemo(
    () => (allowsCharms(p) ? LEVELS.filter((l) => awakened.includes(l.id) && l.id !== puzzle.id) : []),
    [p, awakened, puzzle.id],
  );

  // Where the board sits: a charm brings its element's world, otherwise the chapter's scenery (the daily is an ink-splashed sheet).
  const chapterId = p.kind === "level" ? p.level.chapter : p.kind === "panel" ? p.page.chapter : null;
  const env: EnvId = charm?.element ?? (chapterId ? getChapter(chapterId)?.scenery : undefined) ?? "inkblot";
  const envSeed = useMemo(() => [...puzzle.id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7), [puzzle.id]);

  // "Fit" frames the board, plus the charm token's perch above it when a charm is along.
  const fitRect = useMemo<Rect | null>(() => {
    if (!boardSize) return null;
    if (!charm) return { x: 0, y: 0, w: boardSize.w, h: boardSize.h };
    const perch = charmPerch(boardSize.w, boardSize.h);
    return { x: 0, y: perch.y, w: Math.max(boardSize.w, perch.size), h: boardSize.h - perch.y };
  }, [boardSize, charm]);

  // Read by the win handler without restarting the event subscription below.
  const companionRef = useRef<string | null>(null);
  const companionId = companion?.id ?? null;
  useEffect(() => {
    companionRef.current = companionId;
  }, [companionId]);

  /* The board's own size (world units: it is drawn at one fixed cell size and the artboard scales it). */
  useLayoutEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const measure = () => setBoardSize((prev) => (prev && prev.w === el.offsetWidth && prev.h === el.offsetHeight ? prev : { w: el.offsetWidth, h: el.offsetHeight }));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [generation]);

  useEffect(() => {
    if (p.kind === "level") preloadFamiliar(p.level.id);
  }, [p]);
  useEffect(() => store.getState().setAutoCross(autoCross), [store, autoCross]);

  /* Sound, haptics, board shake — and the victory sequence — from game events. */
  useEffect(() => {
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const onWin = () => {
      const s = store.getState();
      setResult(null);
      setFinal({ timeMs: s.elapsedMs, mistakes: s.mistakes, hintsUsed: s.hintsUsed });
      if (p.kind === "panel") setSolved((prev) => new Set(prev).add(puzzle.id));
      completeLevelAction(puzzle.id, {
        timeMs: s.elapsedMs,
        mistakes: s.mistakes,
        hintsUsed: s.hintsUsed,
        mode: s.mode,
        charm: s.charm,
        companion: companionRef.current,
        localHour: new Date().getHours(),
        heartsLeft: s.heartsLeft,
      })
        .then((res) => {
          if (!cancelled && res.ok) setResult(res.data);
        })
        .catch(() => {});
      timers.push(
        setTimeout(() => {
          play("win", puzzleTune(puzzle.solution));
          haptic("win");
        }, 250),
      );
      // Step back so the whole picture is in view while it's re-inked, then reveal the card.
      artboardRef.current?.fit();
      timers.push(setTimeout(() => setShowVictory(true), 1900));
    };

    const unsubscribe = store.subscribeEvents((e) => {
      switch (e.type) {
        case "fill":
          play("fill");
          haptic("fill");
          break;
        case "cross":
          play("cross");
          haptic("cross");
          break;
        case "erase":
        case "undo":
        case "redo":
          play("erase");
          break;
        case "mistake": {
          play("mistake");
          haptic("mistake");
          const board = boardRef.current;
          board?.removeAttribute("data-shake");
          void board?.offsetWidth;
          board?.setAttribute("data-shake", "");
          setTimeout(() => board?.removeAttribute("data-shake"), 450);
          setAnnounce(`Mistake! ${e.heartsLeft} ${e.heartsLeft === 1 ? "heart" : "hearts"} left.`);
          break;
        }
        case "preview":
          // Feel the drag grow cell by cell; the marks are stamped in on release.
          if (e.grew) {
            play(e.tool === "fill" ? "fill" : "cross");
            haptic("tap");
          }
          break;
        case "lines":
          play("line", e.lines);
          haptic("line");
          break;
        case "charm":
          setAnnounce(`The charm inked ${e.cells} ${e.cells === 1 ? "cell" : "cells"}.`);
          break;
        case "hint":
          play("hint");
          setAnnounce(
            e.fixed ? `Hint erased ${e.fixed} wrong ${e.fixed === 1 ? "mark" : "marks"}.` : `Hint revealed cells in ${e.deduction?.axis} ${(e.deduction?.index ?? 0) + 1}.`,
          );
          break;
        case "won":
          onWin();
          break;
        case "lost":
          play("lose");
          break;
      }
    });

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      unsubscribe();
    };
  }, [store, p, puzzle.id, puzzle.solution]);

  /* Timer: real elapsed time while visible and playing. */
  useEffect(() => {
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const delta = now - last;
      last = now;
      if (document.visibilityState === "visible") store.getState().tick(Math.min(delta, 1000));
    }, 250);
    return () => clearInterval(id);
  }, [store]);

  /* Persist the in-progress board (debounced) and on tab hide. */
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const save = () => {
      const s = store.getState();
      if (s.status === "won") return; // completion is recorded separately
      void saveGameAction(puzzle.id, s.status === "lost" ? null : encodeSnapshot(s)).catch(() => {});
    };
    const unsub = store.subscribe((s, prev) => {
      if (s.revision === prev.revision) return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(save, SAVE_DEBOUNCE_MS);
    });
    const onHide = () => {
      const s = store.getState();
      if (document.visibilityState === "hidden" && s.started && s.status === "playing") save();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      unsub();
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [store, puzzle.id]);

  /* Instant restart, no confirmation: in classic mode an undo brings the board back. */
  const quickReset = () => {
    const st = store.getState();
    if (st.status !== "playing" || !st.started) return;
    st.quickReset();
    play("whoosh");
    haptic("tap");
    setAnnounce(st.mode === "classic" ? "Puzzle reset. Undo to bring your board back." : "Puzzle reset.");
  };


  /* Keyboard shortcuts outside the grid. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, dialog")) return;
      const key = e.key.toLowerCase();
      const st = store.getState();
      if ((e.metaKey || e.ctrlKey) && key === "z") {
        e.preventDefault();
        if (e.shiftKey) st.redo();
        else st.undo();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && key === "y") {
        e.preventDefault();
        st.redo();
        return;
      }
      if (e.metaKey || e.ctrlKey) return;
      // Shift+R, not R: R sits right next to F (fill) and T (switch tool), so a slip would wipe the board.
      if (key === "r" && e.shiftKey) quickReset();
      else if (key === "h") st.requestHint();
      else if (key === "t") {
        st.toggleTool();
        play("tap");
      } else if (key === "z") artboardRef.current?.toggle();
      else if (key === "+" || key === "=") artboardRef.current?.zoomBy(1.3);
      else if (key === "-" || key === "_") artboardRef.current?.zoomBy(1 / 1.3);
      else if (key === "0") artboardRef.current?.fit();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const chosenMode = introMode ?? preferredMode;
  // A guided-only charm (extra heart) does nothing in classic mode, so it isn't taken along.
  const chosenCharm = (() => {
    const f = charmOptions.find((c) => c.id === introCharm);
    return f && !(f.charm.guidedOnly && chosenMode === "classic") ? f.id : null;
  })();

  const begin = () => {
    const st = store.getState();
    if (st.mode !== chosenMode || st.charm !== chosenCharm) {
      // A different mode or charm means a different board: start a fresh one and save it straight away.
      const next = makeStore(p, chosenMode, chosenCharm, null, autoCross);
      next.getState().start();
      swapStore(next);
      void saveGameAction(puzzle.id, encodeSnapshot(next.getState())).catch(() => {});
    } else st.start();
    setSetting("mode", chosenMode);
    play("whoosh");
    if (p.kind === "level" && p.level.number === 1 && !tutorialSeen) setHelpOpen(true);
  };

  /** Replay goes back to the intro, so mode and charm can be chosen again. */
  const replay = () => {
    setShowVictory(false);
    setResult(null);
    setIntroMode(mode);
    setIntroCharm(charmId);
    swapStore(makeStore(p, mode, charmId, null, autoCross));
  };

  const nextPanel: Panel | undefined =
    p.kind === "panel" ? (p.page.panels.find((x) => x.number > p.panel.number && !solved.has(x.id)) ?? p.page.panels.find((x) => !solved.has(x.id))) : undefined;

  const showIntro = !started && status === "playing";
  const label = playLabel(p);

  return (
    <div className="relative h-dvh overflow-hidden">
      {/* The artboard: the board sits on endless paper in its environment; pan and zoom it like a canvas. */}
      <Artboard
        fitRect={fitRect}
        chromeTop={headerRef}
        chromeBottom={footerRef}
        apiRef={artboardRef}
        onGesture={() => dropStrokeRef.current?.()}
        ambience={<Ambience env={env} seed={envSeed} />}
      >
        <div className="absolute left-0 top-0">
          {boardSize && <SceneryLayer key={env} env={env} bw={boardSize.w} bh={boardSize.h} seed={envSeed} />}
          <Board key={generation} level={puzzle} store={store} boardRef={boardRef} dropStrokeRef={dropStrokeRef} onAnnounce={setAnnounce} />
          {charm && boardSize && (
            <CharmToken key={`${generation}-${charm.id}`} familiar={charm} store={store} boardRef={boardRef} artboard={artboardRef} bw={boardSize.w} bh={boardSize.h} />
          )}
        </div>
      </Artboard>

      {/* Header: floats over the artboard */}
      <header ref={headerRef} className="pointer-events-none absolute inset-x-0 top-0 z-20 px-2 pt-[max(8px,var(--safe-top))] sm:px-3">
        <div className="pointer-events-auto mx-auto flex max-w-3xl items-center gap-2.5 border-[2.5px] border-ink bg-paper px-2 py-1.5 shadow-[3px_3px_0_var(--color-ink)] max-[359px]:gap-1.5 sm:gap-3 sm:px-2.5">
          <IconLink href={backHref(p)} transitionTypes={["nav-back"]} label={p.kind === "panel" ? "Back to the page" : "Back to map"} className="max-[359px]:size-9">
            <BackIcon size={22} />
          </IconLink>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              <h1 className="truncate font-display text-lg leading-tight">
                {status === "won" ? <span className="font-brush text-2xl">{playTitle(p)}</span> : label}
              </h1>
              {/* Guided mode's hearts take the room, so the level number and timer keep priority on phones. */}
              <span className={`shrink-0 font-display text-[11px] text-ink-3 ${mode === "guided" ? "max-[359px]:hidden" : ""}`}>
                {puzzle.width}×{puzzle.height}
              </span>
              <DifficultyMarks value={puzzle.difficulty} size={8} className={`shrink-0 ${mode === "guided" ? "max-[419px]:hidden" : "max-[360px]:hidden"}`} />
            </div>
            <div className="mt-1 flex items-center gap-3">
              <InkCount store={store} compact={mode === "guided"} />
              <Timer store={store} />
            </div>
          </div>
          {mode === "guided" && <Hearts store={store} />}
          <SettingsButton className="size-10! max-[359px]:size-9!" onHelp={() => setHelpOpen(true)} />
        </div>
      </header>

      {/* Tools: float over the artboard too */}
      <footer ref={footerRef} className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-1.5 px-3 pb-[max(14px,var(--safe-bottom))] pt-1">
        {companion && <Companion key={`${generation}-${companion.id}`} familiar={companion} store={store} />}
        <div className="pointer-events-auto flex w-full max-w-xl justify-center">
          <Toolbar store={store} artboard={artboardRef} onRestart={quickReset} />
        </div>
        <ZoomIsland artboard={artboardRef} className="pointer-events-auto absolute bottom-[max(14px,var(--safe-bottom))] left-4 max-lg:hidden" />
      </footer>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      <AnimatePresence>
        {showIntro && (
          <IntroCard
            key="intro"
            play={p}
            mode={chosenMode}
            onMode={setIntroMode}
            charms={charmOptions}
            charm={introCharm}
            onCharm={setIntroCharm}
            onBegin={begin}
          />
        )}
        {status === "lost" && <DefeatCard key="defeat" label={label} onRetry={() => store.getState().restart()} />}
        {status === "won" && showVictory && (
          <VictoryCard
            key="victory"
            play={p}
            mode={mode}
            timeMs={final.timeMs}
            mistakes={final.mistakes}
            hintsUsed={final.hintsUsed}
            charm={charm}
            result={result}
            nextPanel={nextPanel}
            onReplay={replay}
          />
        )}
      </AnimatePresence>

      <Dialog
        open={helpOpen}
        onClose={() => {
          setHelpOpen(false);
          setSetting("tutorialSeen", true);
        }}
        title="HOW TO PLAY"
      >
        <HowToPlay />
        <Button
          variant="ink"
          className="mt-5 w-full"
          onClick={() => {
            setHelpOpen(false);
            setSetting("tutorialSeen", true);
          }}
        >
          Got it
        </Button>
      </Dialog>
    </div>
  );
}

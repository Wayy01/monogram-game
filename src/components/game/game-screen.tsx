"use client";

import { AnimatePresence } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useStore } from "zustand";

import { completeLevelAction, saveGameAction } from "@/app/actions";
import { getLevel, getNextLevel, levelNo } from "@/content/registry";
import { decodeSnapshot, encodeSnapshot } from "@/game/engine";
import { createGameStore } from "@/game/store";
import type { GameMode } from "@/game/types";
import { play } from "@/lib/audio";
import { haptic } from "@/lib/haptics";
import type { CompletionResult, LevelProgress } from "@/lib/progress-types";
import { useSettings } from "@/lib/settings";

import { preloadFamiliar } from "../familiar/familiar-art";
import { HowToPlay } from "../how-to-play";
import { SettingsButton } from "../settings-button";
import { Button, IconLink } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { BackIcon, DifficultyMarks } from "../ui/icons";
import { Board, fitCellSize, MAX_CELL, ZOOM_CELL } from "./board";
import { Hearts, InkCount, Timer } from "./hud";
import { DefeatCard, IntroCard, VictoryCard } from "./overlays";
import { Toolbar } from "./toolbar";

const SAVE_DEBOUNCE_MS = 800;

export function GameScreen({ levelId, progress }: { levelId: string; progress: LevelProgress | null }) {
  const level = getLevel(levelId)!;
  const nextLevel = getNextLevel(levelId);
  const preferredMode = useSettings((s) => s.mode);
  const autoCross = useSettings((s) => s.autoCross);
  const tutorialSeen = useSettings((s) => s.tutorialSeen);
  const setSetting = useSettings((s) => s.set);

  const [store] = useState(() => {
    const saved = progress?.savedGame ? decodeSnapshot(level, progress.savedGame) : null;
    return createGameStore(level, saved?.mode ?? "classic", saved);
  });
  const status = useStore(store, (s) => s.status);
  const started = useStore(store, (s) => s.started);
  const mode = useStore(store, (s) => s.mode);

  const stageRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [fitCell, setFitCell] = useState(0);
  const [cellOverride, setCellOverride] = useState<number | null>(null);
  const [announce, setAnnounce] = useState("");
  const [showVictory, setShowVictory] = useState(false);
  const [result, setResult] = useState<CompletionResult | null>(null);
  const [final, setFinal] = useState({ timeMs: 0, mistakes: 0, hintsUsed: 0 });
  const [helpOpen, setHelpOpen] = useState(false);
  const [introMode, setIntroMode] = useState<GameMode | null>(null);

  const cell = Math.max(fitCell, cellOverride ?? fitCell);
  const zoomed = cell > fitCell + 0.5;
  const zoomable = fitCell > 0 && (fitCell < 26 || level.width >= 20);

  /* Fit the board to the available stage. */
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => setFitCell(fitCellSize(level, el.getBoundingClientRect()));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [level]);

  useEffect(() => preloadFamiliar(level.id), [level.id]);
  useEffect(() => store.getState().setAutoCross(autoCross), [store, autoCross]);

  /* Sound, haptics, board shake — and the victory sequence — from game events. */
  useEffect(() => {
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const onWin = () => {
      const s = store.getState();
      setResult(null);
      setCellOverride(null);
      setFinal({ timeMs: s.elapsedMs, mistakes: s.mistakes, hintsUsed: s.hintsUsed });
      completeLevelAction(level.id, { timeMs: s.elapsedMs, mistakes: s.mistakes, hintsUsed: s.hintsUsed, mode: s.mode })
        .then((res) => {
          if (!cancelled && res.ok) setResult(res.data);
        })
        .catch(() => {});
      timers.push(
        setTimeout(() => {
          play("win");
          haptic("win");
        }, 250),
      );
      // Reveal the card once the picture has been re-inked.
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
        case "lines":
          play("line");
          haptic("line");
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
  }, [store, level]);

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
      void saveGameAction(level.id, s.status === "lost" ? null : encodeSnapshot(s)).catch(() => {});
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
  }, [store, level.id]);

  const toggleZoom = () => {
    play("tap");
    setCellOverride(zoomed ? null : Math.min(MAX_CELL, Math.max(ZOOM_CELL, Math.round(fitCell * 1.7))));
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
      if (key === "h") st.requestHint();
      else if (key === "t") {
        st.toggleTool();
        play("tap");
      } else if (key === "z" && zoomable) toggleZoom();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const chosenMode = introMode ?? preferredMode;

  const begin = () => {
    const st = store.getState();
    if (st.mode !== chosenMode) st.restart(chosenMode);
    else st.start();
    setSetting("mode", chosenMode);
    play("whoosh");
    if (level.number === 1 && !tutorialSeen) setHelpOpen(true);
  };

  const replay = () => {
    setShowVictory(false);
    setResult(null);
    store.getState().restart();
  };

  const showIntro = !started && status === "playing";

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden">
      {/* Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-3xl items-center gap-2.5 px-3 pt-[max(10px,var(--safe-top))] sm:gap-3 sm:px-4">
        <IconLink href="/map" transitionTypes={["nav-back"]} label="Back to map">
          <BackIcon size={22} />
        </IconLink>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <h1 className="truncate font-display text-lg leading-tight">
              {status === "won" ? <span className="font-brush text-2xl">{level.name}</span> : `No.${levelNo(level.number)}`}
            </h1>
            <span className="shrink-0 font-display text-[11px] text-ink-3">
              {level.width}×{level.height}
            </span>
            <DifficultyMarks value={level.difficulty} size={8} className="shrink-0 max-[360px]:hidden" />
          </div>
          <div className="mt-1 flex items-center gap-3">
            <InkCount store={store} />
            <Timer store={store} />
          </div>
        </div>
        {mode === "guided" && <Hearts store={store} />}
        <SettingsButton className="size-10!" onHelp={() => setHelpOpen(true)} />
      </header>

      {/* Board stage — becomes a scroller when zoomed */}
      <main
        ref={stageRef}
        className={`relative flex min-h-0 flex-1 px-2 py-3 ${zoomed ? "overflow-auto overscroll-contain" : "items-center justify-center overflow-hidden"}`}
      >
        {fitCell > 0 && (
          <Board
            level={level}
            store={store}
            cell={cell}
            zoomed={zoomed}
            minCell={fitCell}
            boardRef={boardRef}
            stageRef={stageRef}
            onCellChange={(c) => setCellOverride(c <= fitCell + 0.5 ? null : c)}
            onAnnounce={setAnnounce}
          />
        )}
      </main>

      {/* Tools */}
      <footer className="relative z-10 flex justify-center px-3 pb-[max(14px,var(--safe-bottom))] pt-1">
        <Toolbar store={store} zoomable={zoomable} zoomed={zoomed} onToggleZoom={toggleZoom} />
      </footer>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>

      <AnimatePresence>
        {showIntro && <IntroCard key="intro" level={level} mode={chosenMode} onMode={setIntroMode} onBegin={begin} />}
        {status === "lost" && <DefeatCard key="defeat" level={level} onRetry={() => store.getState().restart()} />}
        {status === "won" && showVictory && (
          <VictoryCard
            key="victory"
            level={level}
            mode={mode}
            timeMs={final.timeMs}
            mistakes={final.mistakes}
            hintsUsed={final.hintsUsed}
            result={result}
            nextLevel={nextLevel}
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

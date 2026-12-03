"use client";

import { AnimatePresence, motion, type TargetAndTransition } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { AccessoryOverlay } from "@/content/accessories";
import type { Level } from "@/content/registry";
import { VOICES } from "@/content/voices";
import type { GameStoreApi } from "@/game/store";
import { play } from "@/lib/audio";
import { useSettings } from "@/lib/settings";

import { FamiliarArt } from "../familiar/familiar-art";

type Mood = "still" | "hop" | "shake" | "cheer" | "sleep" | "pet";

const MOODS: Record<Mood, TargetAndTransition> = {
  still: { y: 0, x: 0, rotate: 0, scale: 1 },
  hop: { y: [0, -12, 0], transition: { duration: 0.4 } },
  shake: { x: [0, -5, 5, -4, 4, 0], transition: { duration: 0.45 } },
  cheer: { y: [0, -16, 0, -9, 0], rotate: [0, -8, 8, -4, 0], transition: { duration: 0.9 } },
  sleep: { rotate: 9, y: 3, transition: { duration: 0.8 } },
  pet: { scale: [1, 1.12, 0.94, 1.04, 1], transition: { duration: 0.5 } },
};

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]!;

const IDLE_MS = 22_000;
const BUBBLE_MS = 2800;
const CHEER_EVERY_MS = 4000;

/**
 * A familiar keeps you company under the board: it greets you, hops at
 * finished lines, winces at slips, dozes off when you're idle and cheers
 * when the picture is done. Tap it for a little chirp.
 */
export function Companion({ familiar, store }: { familiar: Level; store: GameStoreApi }) {
  const voice = VOICES[familiar.id];
  const accessory = useSettings((s) => s.accessories[familiar.id]);
  const [bubble, setBubble] = useState<{ text: string; key: number; sticky?: boolean } | null>(null);
  const [mood, setMood] = useState<{ mood: Mood; key: number }>({ mood: "still", key: 0 });
  const seq = useRef(0);
  const lastCheer = useRef(0);
  const lastChirp = useRef(0);

  useEffect(() => {
    if (!voice) return;
    let hideTimer: ReturnType<typeof setTimeout> | null = null;
    let idleTimer: ReturnType<typeof setTimeout> | null = null;

    const say = (text: string, sticky = false) => {
      if (hideTimer) clearTimeout(hideTimer);
      setBubble({ text, key: ++seq.current, sticky });
      if (!sticky) hideTimer = setTimeout(() => setBubble(null), BUBBLE_MS);
    };
    const act = (m: Mood) => setMood({ mood: m, key: ++seq.current });
    const chirp = (m: "happy" | "sad" | "hello", force = false) => {
      const now = performance.now();
      if (!force && now - lastChirp.current < 1200) return;
      lastChirp.current = now;
      play("chirp", voice.pitch, m);
    };
    const resetIdle = () => {
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        const s = store.getState();
        if (s.status !== "playing" || !s.started) return;
        act("sleep");
        say(voice.idle, true);
      }, IDLE_MS);
    };
    const greet = () => {
      act("hop");
      say(voice.greet);
      chirp("hello", true);
      resetIdle();
    };

    if (store.getState().started && store.getState().status === "playing") greet();
    const offState = store.subscribe((s, prev) => {
      if (s.started && !prev.started) greet();
    });
    const offEvents = store.subscribeEvents((e) => {
      resetIdle();
      switch (e.type) {
        case "lines": {
          act("hop");
          chirp("happy");
          const now = performance.now();
          if (now - lastCheer.current > CHEER_EVERY_MS && Math.random() < 0.6) {
            lastCheer.current = now;
            say(pick(voice.cheer));
          }
          break;
        }
        case "mistake":
          act("shake");
          chirp("sad", true);
          say(voice.oops);
          break;
        case "hint":
          act("hop");
          say(e.fixed ? "Tidied up a little!" : "Ooh, a clue!");
          break;
        case "won":
          if (idleTimer) clearTimeout(idleTimer);
          act("cheer");
          say(voice.win, true);
          setTimeout(() => chirp("happy", true), 700);
          break;
        case "lost":
          act("shake");
          say("We'll get it next time.", true);
          break;
        default:
          // Any stroke wakes it up.
          setMood((m) => (m.mood === "sleep" ? { mood: "still", key: ++seq.current } : m));
          setBubble((b) => (b?.sticky && store.getState().status === "playing" ? null : b));
      }
    });
    return () => {
      offState();
      offEvents();
      if (hideTimer) clearTimeout(hideTimer);
      if (idleTimer) clearTimeout(idleTimer);
    };
  }, [store, voice, familiar]);

  if (!voice) return null;

  const poke = () => {
    setMood({ mood: "pet", key: ++seq.current });
    setBubble({ text: pick(voice.pet), key: ++seq.current });
    play("chirp", voice.pitch, "happy");
  };

  return (
    // Floats over the artboard: only the familiar and its bubble catch the pointer, the gaps let you pan.
    <div className="pointer-events-none flex w-full max-w-xl items-end gap-2 [@media(max-height:640px)]:hidden" aria-live="polite">
      <button
        type="button"
        onClick={poke}
        aria-label={`${familiar.name}, your companion. Tap to say hi.`}
        className="pointer-events-auto relative size-14 shrink-0 rounded-full outline-none focus-visible:outline-3 focus-visible:outline-red"
      >
        <motion.span key={mood.key} className="absolute inset-0 block" animate={MOODS[mood.mood]}>
          <FamiliarArt levelId={familiar.id} animated={mood.mood !== "sleep"} className="size-full" />
          {accessory && <AccessoryOverlay familiarId={familiar.id} accessory={accessory} />}
        </motion.span>
        {mood.mood === "sleep" && (
          <span aria-hidden className="absolute -right-1 -top-2 animate-float font-display text-xs text-ink-3">
            z<span className="text-[9px]">z</span>
          </span>
        )}
      </button>
      <div className="min-h-9 min-w-0 flex-1">
        <AnimatePresence mode="wait">
          {bubble && (
            <motion.p
              key={bubble.key}
              initial={{ opacity: 0, scale: 0.7, x: -8 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ type: "spring", stiffness: 520, damping: 26 }}
              className="pointer-events-auto relative mb-2 inline-block max-w-full origin-bottom-left rounded-2xl border-2 border-ink bg-paper px-3 py-1.5 text-[12.5px] font-bold leading-snug text-ink shadow-[2px_2px_0_var(--color-ink)]"
            >
              <span aria-hidden className="absolute -left-[7px] bottom-2 h-3 w-3 rotate-45 border-b-2 border-l-2 border-ink bg-paper" />
              <span className="relative">{bubble.text}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** The companion for a puzzle: the chosen familiar if it's awake, otherwise the newest awake one. */
export function pickCompanion(chosen: string | null, awakened: readonly string[], levels: readonly Level[]): Level | null {
  if (chosen && awakened.includes(chosen)) return levels.find((l) => l.id === chosen) ?? null;
  const awake = levels.filter((l) => awakened.includes(l.id));
  return awake[awake.length - 1] ?? null;
}

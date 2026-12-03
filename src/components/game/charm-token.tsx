"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { useStore } from "zustand";

import { Sparkle } from "@/content/ink";
import type { Level } from "@/content/registry";
import { VOICES } from "@/content/voices";
import type { GameStoreApi } from "@/game/store";
import { play } from "@/lib/audio";
import { haptic } from "@/lib/haptics";

import { FamiliarArt } from "../familiar/familiar-art";
import type { ArtboardApi } from "./artboard";
import { BOARD_CELL } from "./board";

interface Point {
  x: number;
  y: number;
}

/** Where the token rests (world units, relative to the board's top-left) and how big it is. */
export function charmPerch(bw: number, bh: number) {
  const size = Math.round(Math.min(170, Math.max(84, Math.max(bw, bh) * 0.2)));
  return { x: 0, y: -size - 14, size };
}

/**
 * The charm's familiar, sitting on the artboard beside the board. Drag it
 * anywhere; drop it on the board to cast the charm, and its gift is inked in
 * rippling out from where it landed. Tap it (or press Enter) to hear from it,
 * or to cast it on the middle of the board without dragging.
 */
export function CharmToken({
  familiar,
  store,
  boardRef,
  artboard,
  bw,
  bh,
}: {
  familiar: Level;
  store: GameStoreApi;
  boardRef: RefObject<HTMLDivElement | null>;
  artboard: RefObject<ArtboardApi | null>;
  bw: number;
  bh: number;
}) {
  const perch = charmPerch(bw, bh);
  const cast = useStore(store, (s) => s.charmCast);
  const started = useStore(store, (s) => s.started);
  const playing = useStore(store, (s) => s.status === "playing");
  const voice = VOICES[familiar.id];
  const style = familiar.elementStyle;

  const [pos, setPos] = useState<Point>({ x: perch.x, y: perch.y });
  const [dragging, setDragging] = useState(false);
  const [over, setOver] = useState(false);
  const [bubble, setBubble] = useState<{ text: string; key: number } | null>(null);
  const [burst, setBurst] = useState<{ x: number; y: number; key: number } | null>(null);
  const drag = useRef<{ id: number; start: Point; from: Point; moved: boolean } | null>(null);
  const seq = useRef(0);

  // Back to the perch whenever a fresh board (a quick reset) asks for the charm again.
  const [wasCast, setWasCast] = useState(cast);
  if (wasCast !== cast) {
    setWasCast(cast);
    if (!cast) setPos({ x: perch.x, y: perch.y });
  }

  const say = (text: string) => setBubble({ text, key: ++seq.current });
  useEffect(() => {
    if (!bubble) return;
    const t = setTimeout(() => setBubble(null), 2600);
    return () => clearTimeout(t);
  }, [bubble]);
  useEffect(() => {
    if (!burst) return;
    const t = setTimeout(() => setBurst(null), 1100);
    return () => clearTimeout(t);
  }, [burst]);

  /** The board cell under a screen point, or null if it's not over the grid. */
  const cellAt = (clientX: number, clientY: number): number | null => {
    const grid = boardRef.current?.querySelector<HTMLElement>(".grid-cells");
    const r = grid?.getBoundingClientRect();
    if (!grid || !r || clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom) return null;
    const { width: w, height: h } = store.getState().spec;
    const c = Math.min(w - 1, Math.floor(((clientX - r.left) / r.width) * w));
    const row = Math.min(h - 1, Math.floor(((clientY - r.top) / r.height) * h));
    return row * w + c;
  };

  const castAt = (index: number | undefined, at: Point) => {
    const st = store.getState();
    if (!st.started || st.status !== "playing") return;
    if (st.castCharm(index)) {
      setBurst({ ...at, key: ++seq.current });
      say(`${familiar.charm.name}!`);
      play("hint");
      haptic("line");
      // Hop back to its perch once the gift is given.
      setTimeout(() => setPos({ x: perch.x, y: perch.y }), 650);
    } else {
      say(voice ? voice.cheer[seq.current % voice.cheer.length]! : "Already helping!");
      play("chirp", voice?.pitch ?? 72, "happy");
    }
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, start: { x: e.clientX, y: e.clientY }, from: pos, moved: false };
  };

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const k = artboard.current?.scale() ?? 1;
    const dx = (e.clientX - d.start.x) / k;
    const dy = (e.clientY - d.start.y) / k;
    if (!d.moved && Math.hypot(e.clientX - d.start.x, e.clientY - d.start.y) < 5) return;
    if (!d.moved) {
      d.moved = true;
      setDragging(true);
      play("tap");
    }
    setPos({ x: d.from.x + dx, y: d.from.y + dy });
    const isOver = cellAt(e.clientX, e.clientY) !== null;
    setOver(isOver);
    boardRef.current?.toggleAttribute("data-charm-over", isOver && !store.getState().charmCast);
  };

  const onPointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    setOver(false);
    boardRef.current?.removeAttribute("data-charm-over");
    if (e.type === "pointercancel") return;
    if (!d.moved) {
      // A tap: say hello, and say what to do if the charm is still waiting.
      if (!store.getState().charmCast && store.getState().started) say("Drag me onto the board!");
      else say(voice ? voice.pet[seq.current % voice.pet.length]! : "Hi!");
      play("chirp", voice?.pitch ?? 72, "hello");
      return;
    }
    const index = cellAt(e.clientX, e.clientY);
    if (index === null) return; // it stays where it was put down
    // The burst goes off on the cell it landed on (grid offsets are in world units: the board is never scaled itself).
    const { width: w } = store.getState().spec;
    const grid = boardRef.current?.querySelector<HTMLElement>(".grid-cells");
    const gx = grid?.offsetLeft ?? 0;
    const gy = grid?.offsetTop ?? 0;
    castAt(index, { x: gx + ((index % w) + 0.5) * BOARD_CELL, y: gy + (Math.floor(index / w) + 0.5) * BOARD_CELL });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    e.stopPropagation();
    castAt(undefined, { x: bw / 2, y: bh / 2 });
  };

  const waiting = !cast && started && playing;
  const label = waiting
    ? `${familiar.name}'s charm, ${familiar.charm.name}. Drag it onto the board, or press Enter, to cast it.`
    : `${familiar.name}, lending ${familiar.charm.name}.`;

  return (
    <>
      {burst && (
        <span key={burst.key} aria-hidden className="charm-burst pointer-events-none absolute" style={{ left: burst.x, top: burst.y, color: style.accent } as CSSProperties}>
          <svg viewBox="-60 -60 120 120" className="size-full overflow-visible">
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2;
              return <Sparkle key={i} x={Math.round(Math.cos(a) * 34)} y={Math.round(Math.sin(a) * 34)} r={i % 2 ? 7 : 11} className="charm-burst-star" fill="currentColor" />;
            })}
          </svg>
        </span>
      )}
      <button
        type="button"
        data-artboard-own
        className="charm-token absolute"
        data-dragging={dragging ? "" : undefined}
        data-over={over ? "" : undefined}
        data-waiting={waiting ? "" : undefined}
        aria-label={label}
        style={{ left: pos.x, top: pos.y, width: perch.size, height: perch.size, "--accent": style.accent, "--wash": style.wash } as CSSProperties}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        <span aria-hidden className="charm-token-ring" />
        <span aria-hidden className="charm-token-disc" />
        <span aria-hidden className="charm-token-art">
          <FamiliarArt levelId={familiar.id} className="size-full" />
        </span>
        <span aria-hidden className="charm-token-badge">
          {style.glyph}
        </span>
        {(bubble || waiting) && (
          <span key={bubble?.key ?? "waiting"} aria-hidden className="charm-token-bubble">
            {bubble?.text ?? "Drop me on the board!"}
          </span>
        )}
      </button>
    </>
  );
}

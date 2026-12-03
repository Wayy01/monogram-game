"use client";

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode, type RefObject } from "react";

/** A rectangle in world units (board pixels at zoom 1). */
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** What the rest of the play screen can do with the camera. */
export interface ArtboardApi {
  /** Zooms around the middle of the free area (keyboard / buttons). */
  zoomBy(factor: number): void;
  /** Frames the board between the header and the toolbar. */
  fit(): void;
  /** Fit ↔ a closer look. */
  toggle(): void;
  /** Zoom relative to "fit" (1 = the whole board fits), rounded to a percent. */
  getZoom(): number;
  subscribe(listener: () => void): () => void;
  /** Screen pixels per world unit right now. */
  scale(): number;
}

interface Cam {
  x: number;
  y: number;
  s: number;
}

interface Point {
  x: number;
  y: number;
}

const MIN_REL = 0.35; // zoom out to a third of "fit" to look around the scenery
const MAX_SCALE = 3.4; // ≈ 115 px cells
const MAX_FIT = 1.35; // small boards are never blown up past this when fitted
const DOT_GAP = 26; // dot grid spacing in world units
const KEEP_VISIBLE = 72; // px of the board that always stays on screen

interface CameraEls {
  root: HTMLDivElement | null;
  world: HTMLDivElement | null;
  dots: HTMLDivElement | null;
  /** Read when measuring: the floating chrome mounts after the artboard. */
  top: RefObject<HTMLElement | null> | null;
  bottom: RefObject<HTMLElement | null> | null;
}

/**
 * The camera: plain state + a requestAnimationFrame loop that writes the
 * transform straight to the DOM (no React render per frame). Mouse-wheel
 * notches and button zooms ease; fingers and trackpads are followed 1:1.
 */
function createCamera() {
  /** The DOM it drives, attached once mounted. */
  let els: CameraEls = { root: null, world: null, dots: null, top: null, bottom: null };
  let cam: Cam = { x: 0, y: 0, s: 1 };
  let goal: Cam = { x: 0, y: 0, s: 1 };
  /** While easing a zoom: keep world point (wx, wy) under screen point (sx, sy). */
  let anchor: { sx: number; sy: number; wx: number; wy: number } | null = null;
  let vel = { x: 0, y: 0 };
  let fitS = 1;
  let fitted = false;
  /** The player moved the view since the last fit (a resize then keeps it). */
  let moved = false;
  let raf = 0;
  let last = 0;
  let settle: ReturnType<typeof setTimeout> | undefined;
  let zoomShown = 1;
  let rect: Rect | null = null;
  const listeners = new Set<() => void>();

  const viewport = () => {
    const root = els.root;
    const vw = root?.clientWidth ?? 0;
    const vh = root?.clientHeight ?? 0;
    const top = (els.top?.current?.offsetHeight ?? 0) + 10;
    const bottom = (els.bottom?.current?.offsetHeight ?? 0) + 10;
    return { vw, vh, top, bottom };
  };

  const fitCam = (): Cam | null => {
    const { vw, vh, top, bottom } = viewport();
    if (!rect || !vw || !vh) return null;
    const availW = Math.max(80, vw - 24);
    const availH = Math.max(80, vh - top - bottom);
    const s = Math.min(availW / rect.w, availH / rect.h, MAX_FIT);
    return { s, x: (vw - rect.w * s) / 2 - rect.x * s, y: top + (availH - rect.h * s) / 2 - rect.y * s };
  };

  const clampScale = (v: number) => Math.min(Math.max(MAX_SCALE, fitS), Math.max(fitS * MIN_REL, v));

  /** Keeps at least a corner of the board on screen. */
  const clampPos = (c: Cam) => {
    const { vw, vh } = viewport();
    if (!rect) return;
    c.x = Math.min(vw - KEEP_VISIBLE - rect.x * c.s, Math.max(KEEP_VISIBLE - (rect.x + rect.w) * c.s, c.x));
    c.y = Math.min(vh - KEEP_VISIBLE - rect.y * c.s, Math.max(KEEP_VISIBLE - (rect.y + rect.h) * c.s, c.y));
  };

  const apply = () => {
    const world = els.world;
    if (world) {
      world.style.transform = `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.s})`;
      world.dataset.placed = ""; // shown once the camera has framed it (no flash of an unplaced board)
      // Promoted only while moving, so the board re-rasterises crisply once it rests.
      world.style.willChange = "transform";
      clearTimeout(settle);
      settle = setTimeout(() => {
        const w = els.world;
        if (w) w.style.willChange = "";
      }, 160);
    }
    const dots = els.dots;
    if (dots) {
      let gap = DOT_GAP * cam.s;
      while (gap < 13) gap *= 2;
      dots.style.backgroundSize = `${gap}px ${gap}px`;
      dots.style.backgroundPosition = `${cam.x}px ${cam.y}px`;
    }
    const z = Math.round((cam.s / fitS) * 100) / 100;
    if (z !== zoomShown) {
      zoomShown = z;
      listeners.forEach((l) => l());
    }
  };

  const frame = (t: number) => {
    const dt = Math.min(48, last ? t - last : 16);
    last = t;
    if (Math.abs(vel.x) + Math.abs(vel.y) > 0.01) {
      // Touch momentum: glide, stopping at the edges.
      goal.x += vel.x * dt;
      goal.y += vel.y * dt;
      const bx = goal.x;
      const by = goal.y;
      clampPos(goal);
      if (bx !== goal.x) vel.x = 0;
      if (by !== goal.y) vel.y = 0;
      const decay = Math.pow(0.93, dt / 16.7);
      vel.x *= decay;
      vel.y *= decay;
    } else vel = { x: 0, y: 0 };
    const k = 1 - Math.pow(0.7, dt / 16.7);
    cam.s = Math.exp(Math.log(cam.s) + (Math.log(goal.s) - Math.log(cam.s)) * k);
    if (anchor) {
      cam.x = anchor.sx - anchor.wx * cam.s;
      cam.y = anchor.sy - anchor.wy * cam.s;
    } else {
      cam.x += (goal.x - cam.x) * k;
      cam.y += (goal.y - cam.y) * k;
    }
    const done =
      Math.abs(Math.log(goal.s / cam.s)) < 0.0008 && Math.abs(goal.x - cam.x) < 0.3 && Math.abs(goal.y - cam.y) < 0.3 && vel.x === 0 && vel.y === 0;
    if (done) {
      cam = { ...goal };
      anchor = null;
    }
    apply();
    raf = done ? 0 : requestAnimationFrame(frame);
  };

  const run = () => {
    if (raf) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  };

  /** Straight there: fingers and trackpads are followed 1:1. */
  const jump = () => {
    anchor = null;
    cam = { ...goal };
    apply();
  };

  const center = (): Point => {
    const { vw, vh, top, bottom } = viewport();
    return { x: vw / 2, y: top + (vh - top - bottom) / 2 };
  };

  const zoomAt = (sx: number, sy: number, factor: number, smooth: boolean) => {
    // The world point under the pointer as it is on screen right now stays put.
    const wx = (sx - cam.x) / cam.s;
    const wy = (sy - cam.y) / cam.s;
    const ns = clampScale(goal.s * factor);
    goal = { s: ns, x: sx - wx * ns, y: sy - wy * ns };
    clampPos(goal);
    vel = { x: 0, y: 0 };
    moved = true;
    if (smooth) {
      anchor = { sx, sy, wx: (sx - goal.x) / ns, wy: (sy - goal.y) / ns };
      run();
    } else jump();
  };

  const fit = (animate: boolean) => {
    const c = fitCam();
    if (!c) return;
    fitS = c.s;
    goal = c;
    vel = { x: 0, y: 0 };
    anchor = null;
    moved = false;
    if (animate && fitted) run();
    else jump();
    fitted = true;
  };

  const api: ArtboardApi = {
    zoomBy(factor) {
      const c = center();
      zoomAt(c.x, c.y, factor, true);
    },
    fit: () => fit(true),
    toggle() {
      if (cam.s > fitS * 1.05) fit(true);
      else {
        const c = center();
        zoomAt(c.x, c.y, 2, true);
      }
    },
    getZoom: () => zoomShown,
    subscribe(l) {
      listeners.add(l);
      return () => void listeners.delete(l);
    },
    scale: () => cam.s,
  };

  return {
    api,
    attach(next: CameraEls) {
      els = next;
    },
    zoomAt,
    setRect(r: Rect | null) {
      rect = r;
      if (r && (!fitted || !moved)) fit(false);
    },
    resized() {
      if (!rect) return;
      const c = fitCam();
      if (c) fitS = c.s;
      if (!moved) fit(false);
      else {
        clampPos(goal);
        jump();
      }
    },
    /** Pan by a screen delta: eased for wheel notches, 1:1 otherwise. */
    panBy(dx: number, dy: number, smooth: boolean) {
      goal.x += dx;
      goal.y += dy;
      vel = { x: 0, y: 0 };
      anchor = null;
      moved = true;
      clampPos(goal);
      if (smooth) run();
      else jump();
    },
    /** Direct manipulation: hold the camera where the fingers put it. */
    hold() {
      vel = { x: 0, y: 0 };
      anchor = null;
      goal = { ...cam };
    },
    pinchTo(mid: Point, s0: number, w0: Point, ratio: number) {
      const ns = clampScale(s0 * ratio);
      goal = { s: ns, x: mid.x - w0.x * ns, y: mid.y - w0.y * ns };
      clampPos(goal);
      moved = true;
      jump();
    },
    fling(vx: number, vy: number) {
      vel = { x: vx, y: vy };
      run();
    },
    toWorld: (p: Point): Point => ({ x: (p.x - cam.x) / cam.s, y: (p.y - cam.y) / cam.s }),
    dispose() {
      cancelAnimationFrame(raf);
      raf = 0;
      clearTimeout(settle);
    },
  };
}

/**
 * The play screen's artboard: an endless sheet of dotted paper the board sits
 * on, Excalidraw style. The wheel (or two-finger scroll) pans, Ctrl/⌘ + wheel
 * and trackpad or touch pinch zoom around the pointer, and dragging the empty
 * paper, the clue margins or with the middle button pans, gliding on after a
 * flick on touch. The clues are part of the board, so they travel with it.
 */
export function Artboard({
  fitRect,
  chromeTop,
  chromeBottom,
  apiRef,
  onGesture,
  ambience,
  children,
}: {
  /** What "fit" frames, in world units (the board, plus room for the charm token). */
  fitRect: Rect | null;
  /** Floating UI above / below the board: fitting keeps the board clear of it. */
  chromeTop: RefObject<HTMLElement | null>;
  chromeBottom: RefObject<HTMLElement | null>;
  apiRef: RefObject<ArtboardApi | null>;
  /** A pan or pinch took over the pointer (the board drops its stroke). */
  onGesture?: () => void;
  /** Screen-space background (wash + drifting particles), behind the dot grid. */
  ambience?: ReactNode;
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);
  const [camera] = useState(createCamera);
  const gesture = useRef({
    pointers: new Map<number, Point>(),
    pan: null as { id: number; at: Point; samples: { t: number; x: number; y: number }[]; touch: boolean } | null,
    pinch: null as { d0: number; s0: number; w0: Point } | null,
  });

  useEffect(() => {
    apiRef.current = camera.api;
    return () => {
      apiRef.current = null;
    };
  }, [camera, apiRef]);

  useLayoutEffect(() => {
    camera.attach({ root: rootRef.current, world: worldRef.current, dots: dotsRef.current, top: chromeTop, bottom: chromeBottom });
  }, [camera, chromeTop, chromeBottom]);

  // Fit once the board is measured (and again when what to frame changes, unless the player moved the view).
  useLayoutEffect(() => camera.setRect(fitRect), [camera, fitRect]);

  useEffect(() => {
    const ro = new ResizeObserver(() => camera.resized());
    for (const el of [rootRef.current, chromeTop.current, chromeBottom.current]) if (el) ro.observe(el);
    return () => {
      ro.disconnect();
      camera.dispose();
    };
  }, [camera, chromeTop, chromeBottom]);

  /*
   * Wheel: pan, or zoom with Ctrl/⌘ (trackpad pinches arrive as Ctrl + wheel).
   * Listened for on the whole play screen, so scrolling over the header or the
   * toolbar moves the board too and the browser never zooms the page instead.
   */
  useEffect(() => {
    const root = rootRef.current;
    const target = root?.parentElement;
    if (!root || !target) return;
    const onWheel = (e: WheelEvent) => {
      if ((e.target as Element | null)?.closest?.("dialog, [data-artboard-skip]")) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? root.clientHeight : 1;
      let dx = e.deltaX * unit;
      let dy = e.deltaY * unit;
      // A mouse wheel moves in coarse notches (eased); trackpads send a fine stream (followed).
      const notch = e.deltaMode !== 0 || (dx === 0 && Math.abs(dy) >= 40);
      const r = root.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) {
        camera.zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-dy * (notch ? 0.0024 : 0.011)), notch);
        return;
      }
      if (e.shiftKey && dx === 0) [dx, dy] = [dy, 0];
      camera.panBy(-dx, -dy, notch);
    };
    // Safari reports trackpad pinches as gesture events.
    let last = 1;
    const onGestureStart = (e: Event) => {
      e.preventDefault();
      last = 1;
    };
    const onGestureChange = (e: Event) => {
      e.preventDefault();
      const g = e as Event & { scale: number; clientX: number; clientY: number };
      const r = root.getBoundingClientRect();
      camera.zoomAt(g.clientX - r.left, g.clientY - r.top, g.scale / last, false);
      last = g.scale;
    };
    target.addEventListener("wheel", onWheel, { passive: false });
    target.addEventListener("gesturestart", onGestureStart);
    target.addEventListener("gesturechange", onGestureChange);
    return () => {
      target.removeEventListener("wheel", onWheel);
      target.removeEventListener("gesturestart", onGestureStart);
      target.removeEventListener("gesturechange", onGestureChange);
    };
  }, [camera]);

  const local = (e: { clientX: number; clientY: number }): Point => {
    const r = rootRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const startPan = (e: PointerEvent<HTMLDivElement>) => {
    const p = local(e);
    rootRef.current?.setPointerCapture(e.pointerId);
    gesture.current.pan = { id: e.pointerId, at: p, samples: [{ t: performance.now(), ...p }], touch: e.pointerType !== "mouse" };
    camera.hold();
    rootRef.current?.setAttribute("data-panning", "");
  };

  const onPointerDownCapture = (e: PointerEvent<HTMLDivElement>) => {
    // The middle button always pans, even over the board.
    if (e.pointerType === "mouse" && e.button === 1) {
      e.preventDefault();
      e.stopPropagation();
      startPan(e);
    }
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    g.pointers.set(e.pointerId, local(e));
    if (g.pointers.size >= 2) {
      // Two fingers pinch and pan around their midpoint; whatever the first one was doing stops.
      onGesture?.();
      g.pan = null;
      const [a, b] = [...g.pointers.values()] as [Point, Point];
      camera.hold();
      g.pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, s0: camera.api.scale(), w0: camera.toWorld({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }) };
      rootRef.current?.setAttribute("data-panning", "");
      return;
    }
    if (e.pointerType === "mouse" && e.button !== 0) return;
    // The grid draws and the charm token drags itself; anywhere else the paper pans.
    if ((e.target as Element).closest(".grid-cells, [data-artboard-own], button, a, input")) return;
    startPan(e);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    const tracked = g.pointers.has(e.pointerId);
    if (!tracked && g.pan?.id !== e.pointerId) return;
    const p = local(e);
    if (tracked) g.pointers.set(e.pointerId, p);
    if (g.pinch && g.pointers.size >= 2) {
      const [a, b] = [...g.pointers.values()] as [Point, Point];
      camera.pinchTo({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, g.pinch.s0, g.pinch.w0, Math.hypot(a.x - b.x, a.y - b.y) / g.pinch.d0);
      return;
    }
    if (g.pan?.id === e.pointerId) {
      camera.panBy(p.x - g.pan.at.x, p.y - g.pan.at.y, false);
      g.pan.at = p;
      const now = performance.now();
      g.pan.samples.push({ t: now, ...p });
      while (g.pan.samples.length > 2 && now - g.pan.samples[0]!.t > 90) g.pan.samples.shift();
    }
  };

  const endPointer = (e: PointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    g.pointers.delete(e.pointerId);
    if (g.pinch && g.pointers.size < 2) g.pinch = null;
    if (g.pan?.id === e.pointerId) {
      const { samples, touch } = g.pan;
      g.pan = null;
      // A flick on touch carries its last ~90 ms of motion and glides to a stop.
      const first = samples[0];
      const lastS = samples[samples.length - 1];
      if (touch && e.type === "pointerup" && first && lastS && lastS.t - first.t > 10) {
        const vx = (lastS.x - first.x) / (lastS.t - first.t);
        const vy = (lastS.y - first.y) / (lastS.t - first.t);
        if (Math.hypot(vx, vy) > 0.25) camera.fling(vx, vy);
      }
    }
    if (!g.pan && !g.pinch) rootRef.current?.removeAttribute("data-panning");
  };

  return (
    <div
      ref={rootRef}
      className="artboard absolute inset-0 overflow-hidden"
      onPointerDownCapture={onPointerDownCapture}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
      onLostPointerCapture={(e) => {
        if (gesture.current.pan?.id === e.pointerId) endPointer(e);
      }}
    >
      {ambience}
      <div ref={dotsRef} aria-hidden className="artboard-dots pointer-events-none absolute inset-0" />
      <div ref={worldRef} className="artboard-world absolute left-0 top-0 origin-top-left">
        {children}
      </div>
    </div>
  );
}

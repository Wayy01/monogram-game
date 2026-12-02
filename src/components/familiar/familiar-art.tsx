"use client";

import { lazy, Suspense, useEffect, useRef, type ComponentType, type LazyExoticComponent } from "react";

import { getLevel, LEVELS } from "@/content/registry";
import type { IllustrationProps } from "@/content/types";

/** One lazy component per level; each illustration is its own JS chunk. */
const LAZY: Record<string, LazyExoticComponent<ComponentType<IllustrationProps>>> = Object.fromEntries(
  LEVELS.map((l) => [l.id, lazy(l.illustration)]),
);

/** Warm the illustration chunk ahead of time (e.g. when a puzzle starts). */
export function preloadFamiliar(levelId: string) {
  void getLevel(levelId)?.illustration();
}

/**
 * "Inks" an illustration in front of the viewer: every stroked shape draws
 * itself (stroke-dashoffset), then fills, tones and solid blacks fade in.
 * Works on any SVG, so illustrations need no special markup.
 */
function useInkDraw(ref: React.RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    const root = ref.current;
    if (!enabled || !root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let observer: MutationObserver | null = null;

    const run = (svg: SVGSVGElement) => {
      const shapes = [...svg.querySelectorAll<SVGGeometryElement>("path, circle, ellipse, rect, line, polyline, polygon")].filter(
        (el) => !el.closest("defs, pattern, mask, clipPath"),
      );
      const stroked = shapes.filter((el) => {
        const cs = getComputedStyle(el);
        return cs.stroke !== "none" && Number.parseFloat(cs.strokeWidth) > 0;
      });
      const total = 1300;
      stroked.forEach((el, i) => {
        let len = 0;
        try {
          len = el.getTotalLength();
        } catch {
          return;
        }
        if (!len) return;
        el.style.strokeDasharray = `${len} ${len}`;
        el.style.strokeDashoffset = `${len}`;
        el.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], {
          duration: 520 + Math.min(500, len * 1.2),
          delay: (i / Math.max(1, stroked.length)) * total,
          easing: "cubic-bezier(.6,0,.25,1)",
          fill: "forwards",
        }).finished.then(() => {
          el.style.strokeDasharray = "";
          el.style.strokeDashoffset = "";
        }, () => {});
      });
      shapes.forEach((el, i) => {
        el.animate([{ fillOpacity: 0 }, { fillOpacity: 1 }], {
          duration: 500,
          delay: total * 0.55 + (i / shapes.length) * 600,
          easing: "ease-out",
          fill: "backwards",
        });
      });
    };

    const tryRun = () => {
      const svg = root.querySelector("svg");
      if (svg && !cancelled) {
        observer?.disconnect();
        run(svg);
        return true;
      }
      return false;
    };
    if (!tryRun()) {
      observer = new MutationObserver(() => tryRun());
      observer.observe(root, { childList: true, subtree: true });
    }
    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [ref, enabled]);
}

/**
 * Renders a level's custom illustration.
 *  - `variant="silhouette"` shows a mysterious solid shadow (familiars still asleep)
 *  - `draw` plays the inking animation once (victory screen)
 */
export function FamiliarArt({
  levelId,
  variant = "full",
  animated = true,
  draw = false,
  className = "",
}: {
  levelId: string;
  variant?: "full" | "silhouette";
  animated?: boolean;
  draw?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useInkDraw(ref, draw && variant === "full");
  const level = getLevel(levelId);
  const Art = LAZY[levelId];
  if (!level || !Art) return null;
  const silhouette = variant === "silhouette";
  return (
    <div ref={ref} className={`relative ${className}`} style={silhouette ? { filter: "brightness(0)", opacity: 0.92 } : undefined}>
      <Suspense fallback={<ArtFallback />}>
        <Art className="size-full" animated={animated && !silhouette} title={silhouette ? "A sleeping familiar" : level.name} />
      </Suspense>
    </div>
  );
}

function ArtFallback() {
  return (
    <div className="grid size-full place-items-center">
      <div className="tone size-1/2 animate-pulse rounded-full opacity-40" />
    </div>
  );
}

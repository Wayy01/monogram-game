"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";

import { brush, INK, InkDefs, PAPER, RED, rough } from "@/content/ink";

import { Petals, ridgePath } from "./sky";

const W = 1440;

/**
 * Sumi-e backdrop for the title screen: a vermilion sun, ink-wash mountain
 * ranges fading into mist, a pine bough and a flight of birds. A gentle
 * pointer parallax is driven by CSS variables (no React re-renders).
 */
export function TitleScene() {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const u = (n: string) => `${id}-${n}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    const loop = () => {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      el.style.setProperty("--px", x.toFixed(3));
      el.style.setProperty("--py", y.toFixed(3));
      raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / innerWidth - 0.5) * 2;
      ty = (e.clientY / innerHeight - 0.5) * 2;
    };
    addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  const layer = (depth: number): CSSProperties => ({
    transform: `translate3d(calc(var(--px, 0) * ${-depth}px), calc(var(--py, 0) * ${-depth * 0.4}px), 0)`,
  });

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg className="art absolute inset-0 h-full w-full" viewBox={`0 0 ${W} 900`} preserveAspectRatio="xMidYMax slice">
        <defs>
          <InkDefs u={u} scale={1.3} />
          <linearGradient id={u("wash-far")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={INK} stopOpacity="0.22" />
            <stop offset="0.55" stopColor={INK} stopOpacity="0.06" />
            <stop offset="1" stopColor={INK} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={u("wash-mid")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={INK} stopOpacity="0.5" />
            <stop offset="0.5" stopColor={INK} stopOpacity="0.14" />
            <stop offset="1" stopColor={INK} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={u("wash-near")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={INK} stopOpacity="0.92" />
            <stop offset="0.45" stopColor={INK} stopOpacity="0.55" />
            <stop offset="1" stopColor={INK} stopOpacity="0.08" />
          </linearGradient>
        </defs>

        {/* the sun: phones see it top-right of the centre crop, desktops further out */}
        {[
          { cx: 880, cy: 170, r: 78, cls: "sm:hidden" },
          { cx: 1110, cy: 210, r: 120, cls: "max-sm:hidden" },
        ].map((s) => (
          <g key={s.cls} className={s.cls} style={layer(8)}>
            <circle cx={s.cx} cy={s.cy} r={s.r} fill={RED} filter={rough(u)} />
            <circle cx={s.cx} cy={s.cy} r={s.r * 1.35} fill="none" stroke={RED} strokeWidth="2" strokeDasharray="2 9" opacity="0.5" />
          </g>
        ))}

        {/* birds */}
        <g style={layer(14)} stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none" filter={rough(u)}>
          {[
            [560, 150, 1],
            [610, 128, 0.8],
            [650, 165, 0.7],
            [700, 140, 0.55],
            [1260, 330, 0.8],
          ].map(([x, y, s], i) => (
            <path key={i} className={`a-bob d${(i % 5) + 1}`} d={`M${x! - 16 * s!} ${y! - 4 * s!} Q${x! - 7 * s!} ${y! - 12 * s!} ${x} ${y}Q${x! + 7 * s!} ${y! - 12 * s!} ${x! + 16 * s!} ${y! - 4 * s!}`} />
          ))}
        </g>

        {/* far range */}
        <g style={layer(10)}>
          <path d={ridgePath(W, 560, 7, 230, 4)} fill={`url(#${u("wash-far")})`} />
        </g>
        {/* mid range with a screentone band */}
        <g style={layer(18)}>
          <path d={ridgePath(W, 650, 5, 260, 12)} fill={`url(#${u("wash-mid")})`} />
          <path d={ridgePath(W, 650, 5, 260, 12)} fill={`url(#${u("tone-light")})`} opacity="0.35" />
        </g>
        {/* near hills in heavy ink */}
        <g style={layer(30)}>
          <path d={ridgePath(W, 790, 4, 170, 31)} fill={`url(#${u("wash-near")})`} filter={rough(u)} />
        </g>

        {/* mist bands */}
        <g style={layer(22)} fill={PAPER} opacity="0.9">
          <ellipse cx="300" cy="640" rx="420" ry="28" />
          <ellipse cx="1150" cy="700" rx="380" ry="24" />
          <ellipse cx="760" cy="760" rx="520" ry="30" />
        </g>

        {/* pine bough from the top-left corner */}
        <g style={layer(40)} filter={rough(u)}>
          <path d="M-20 70 C 120 60, 210 110, 330 96 C 380 90, 420 104, 460 128" stroke={INK} strokeWidth="16" fill="none" strokeLinecap="round" />
          <path d="M170 82 C 200 50, 240 40, 280 44" stroke={INK} strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M300 98 C 320 130, 330 160, 324 190" stroke={INK} strokeWidth="8" fill="none" strokeLinecap="round" />
          {[
            [120, 60, 1.2],
            [250, 40, 1],
            [330, 82, 1.1],
            [445, 120, 0.9],
            [320, 180, 0.8],
            [40, 64, 0.9],
          ].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              <path
                d={Array.from({ length: 13 }, (_, k) => {
                  const a = (-160 + k * 12) * (Math.PI / 180);
                  return `M0 0L${(Math.cos(a) * 46).toFixed(1)} ${(Math.sin(a) * 30 + 6).toFixed(1)}`;
                }).join("")}
                stroke={INK}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <ellipse cx="0" cy="-2" rx="22" ry="12" fill={`url(#${u("tone-dense")})`} opacity="0.6" />
            </g>
          ))}
        </g>

        {/* foreground grass strokes */}
        <g style={layer(55)} filter={brush(u)}>
          <path d={ridgePath(W, 880, 9, 40, 77)} fill={INK} />
          {Array.from({ length: 26 }, (_, i) => {
            const x = 20 + i * 56 + (i % 3) * 9;
            const h = 30 + ((i * 37) % 50);
            return <path key={i} d={`M${x} 880 Q${x + 6} ${880 - h * 0.6} ${x + 16} ${880 - h}`} stroke={INK} strokeWidth="5" fill="none" strokeLinecap="round" />;
          })}
        </g>
      </svg>
      <Petals count={16} seed={9} />
    </div>
  );
}

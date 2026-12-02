import type { CSSProperties } from "react";

import { seeded } from "@/lib/format";

/** Drifting ink and vermilion petals (pure CSS animation). */
export function Petals({ count = 14, seed = 3, red = 0.35, className = "" }: { count?: number; seed?: number; red?: number; className?: string }) {
  const rand = seeded(seed);
  const petals = Array.from({ length: count }, () => ({
    left: `${(rand() * 100).toFixed(1)}%`,
    s: `${(6 + rand() * 8).toFixed(1)}px`,
    t: `${(10 + rand() * 10).toFixed(1)}s`,
    dl: `${(-rand() * 20).toFixed(1)}s`,
    dx: `${Math.round((rand() - 0.3) * 140)}px`,
    c: rand() < red ? "var(--color-red)" : "var(--color-ink)",
  }));
  return (
    <div aria-hidden className={`petals ${className}`}>
      {petals.map((p, i) => (
        <i key={i} style={{ left: p.left, "--s": p.s, "--t": p.t, "--dl": p.dl, "--dx": p.dx, "--c": p.c } as CSSProperties} />
      ))}
    </div>
  );
}

/** Ink-wash mountain ridge path (soft peaks), deterministic. */
export function ridgePath(width: number, base: number, peaks: number, height: number, seed: number, bottom = 2000): string {
  const rand = seeded(seed);
  const pts: string[] = [];
  const steps = peaks * 8;
  const tops = Array.from({ length: peaks + 1 }, () => 0.35 + rand() * 0.65);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const k = Math.min(peaks - 1, Math.floor(t * peaks));
    const local = t * peaks - k;
    const a = tops[k]!;
    const b = tops[k + 1]!;
    // sharp-ish peaks: mix of a tent and a sine, plus jagged noise
    const peak = Math.sin(local * Math.PI);
    const y = base - height * (Math.pow(peak, 1.6) * (a + (b - a) * local)) - (rand() - 0.5) * height * 0.06;
    pts.push(`${(t * width).toFixed(1)} ${y.toFixed(1)}`);
  }
  return `M0 ${bottom}L${pts.join("L")}L${width} ${bottom}Z`;
}

import { useId } from "react";

import { brush, INK, InkDefs, RED } from "@/content/ink";

/** A brushed ensō (zen circle) as a filled shape with a tapered, dry tail. */
export function ensoPath(cx: number, cy: number, r: number, thick: number, start = -60, sweep = 320): string {
  const steps = 72;
  const outer: string[] = [];
  const inner: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = ((start + sweep * t) * Math.PI) / 180;
    // swell in the middle, quick attack, long tapering tail
    const w = thick * Math.min(1, t * 6) * (1 - Math.pow(t, 3) * 0.85) * (0.85 + 0.15 * Math.sin(t * 9));
    const ro = r + w / 2;
    const ri = r - w / 2;
    outer.push(`${(cx + Math.cos(a) * ro).toFixed(1)} ${(cy + Math.sin(a) * ro).toFixed(1)}`);
    inner.unshift(`${(cx + Math.cos(a) * ri).toFixed(1)} ${(cy + Math.sin(a) * ri).toFixed(1)}`);
  }
  return `M${outer.join("L")}L${inner.join("L")}Z`;
}

/** The Glimmergrid mark: a red ensō around a tiny inked nonogram. */
export function Emblem({ size = 84, className = "" }: { size?: number; className?: string }) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const cells = [1, 0, 1, 1, 1, 1, 0, 1, 0];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <InkDefs u={u} scale={0.25} />
      </defs>
      <path d={ensoPath(50, 50, 38, 13)} fill={RED} filter={brush(u)} />
      {cells.map((on, i) => {
        const x = 32 + (i % 3) * 12.5;
        const y = 32 + Math.floor(i / 3) * 12.5;
        return on ? (
          <rect key={i} x={x} y={y} width="11" height="11" rx="1.5" fill={INK} />
        ) : (
          <path key={i} d={`M${x + 3} ${y + 3}l5 5m0 -5l-5 5`} stroke={INK} strokeWidth="2" strokeLinecap="round" />
        );
      })}
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      <Emblem size={92} />
      <h1 className="sfx mt-1 text-[clamp(2.7rem,11vw,5.2rem)] leading-[0.95]">Glimmergrid</h1>
      <p className="mt-3 inline-flex items-center gap-3 font-brush text-lg text-ink-2">
        <span aria-hidden className="h-[3px] w-8 rounded-full bg-ink" />
        an ink nonogram tale
        <span aria-hidden className="h-[3px] w-8 rounded-full bg-ink" />
      </p>
    </div>
  );
}

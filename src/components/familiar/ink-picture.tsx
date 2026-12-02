import { useId } from "react";

import { INK, InkDefs, paletteFill, PAPER, rough } from "@/content/ink";
import { inkRegions, type Puzzle } from "@/content/registry";

/**
 * The solved puzzle re-drawn in ink: each colour region of the pixel picture
 * is traced into smooth brush shapes with an inked outline, so a 15×15 grid
 * reads like a small manga drawing instead of blocks.
 *
 *  - "full": the inked picture
 *  - "mystery": a screentoned panel with a question mark (not yet solved)
 */
export function InkPicture({
  level,
  mode = "full",
  className = "",
  framed = false,
}: {
  level: Puzzle;
  mode?: "full" | "mystery";
  className?: string;
  /** Adds a margin so outlines are never clipped (thumbnails). */
  framed?: boolean;
}) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const { width: w, height: h } = level;
  const pad = framed ? Math.max(w, h) * 0.06 : 0;
  const viewBox = `${-pad} ${-pad} ${w + pad * 2} ${h + pad * 2}`;

  if (mode === "mystery") {
    return (
      <svg viewBox={viewBox} className={className} aria-hidden="true">
        <defs>
          <InkDefs u={u} scale={Math.max(w, h) / 80} />
        </defs>
        <rect x={-pad} y={-pad} width={w + pad * 2} height={h + pad * 2} fill={`url(#${u("tone-light")})`} />
        <text
          x={w / 2}
          y={h / 2}
          dominantBaseline="central"
          textAnchor="middle"
          fontSize={h * 0.6}
          fill={INK}
          fontFamily="var(--font-dela), sans-serif"
          stroke={PAPER}
          strokeWidth={h * 0.05}
          paintOrder="stroke"
        >
          ?
        </text>
      </svg>
    );
  }

  const { silhouette, regions } = inkRegions(level);
  const s = 0.055; // pattern + filter scale: illustration units → cells
  const line = Math.max(0.09, Math.max(w, h) / 160);
  return (
    <svg viewBox={viewBox} className={className} aria-hidden="true">
      <defs>
        <InkDefs u={u} scale={s} />
      </defs>
      <rect x={-pad} y={-pad} width={w + pad * 2} height={h + pad * 2} fill={paletteFill(level.background, u)} />
      <g filter={rough(u)}>
        {regions.map((r) => (
          <path key={r.key} d={r.d} fill={paletteFill(r.value, u)} fillRule="evenodd" />
        ))}
        {regions
          .filter((r) => r.value !== "ink")
          .map((r) => (
            <path key={`o-${r.key}`} d={r.d} fill="none" stroke={INK} strokeWidth={line} strokeLinejoin="round" />
          ))}
        <path d={silhouette} fill="none" stroke={level.background === "ink" ? PAPER : INK} strokeWidth={line * 1.7} strokeLinejoin="round" fillRule="evenodd" />
      </g>
    </svg>
  );
}

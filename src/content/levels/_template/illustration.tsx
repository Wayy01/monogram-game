import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, Sparkle, tone } from "../../ink";
import type { IllustrationProps } from "../../types";

/**
 * TEMPLATE illustration, ink manga style (see docs/ADDING_LEVELS.md):
 *  - viewBox 0 0 400 400, creature centred around (200, 220), tone shadow at y≈356
 *  - paper fills, thick ink outlines (5–6), detail lines (2.5–4), one red accent
 *  - draw fill → screentone shading → outline, so outlines stay on top
 *  - wrap line work in <g filter={rough(u)}> for the hand-inked wobble
 *  - every id goes through u(); shared idle classes: a-bob, a-breathe, a-blink, a-sway, …
 */
export default function TemplateArt({ className = "", animated = true, title = "__NAME__" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const body = "M200 150C270 150 310 200 310 256C310 316 262 346 200 346C138 346 90 316 90 256C90 200 130 150 200 150Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <ellipse cx="200" cy="356" rx="110" ry="12" fill={tone(u)} />
      <Sparkle x={80} y={120} r={10} />
      <g className="a-bob" filter={rough(u)}>
        <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "200px 346px" }}>
          <path d={body} fill={PAPER} />
          <path d="M290 220C312 280 290 330 230 344C270 316 290 270 280 220Z" fill={tone(u)} />
          <path d={body} fill="none" stroke={INK} strokeWidth="6" />
          <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "200px 246px" }}>
            <ellipse cx="164" cy="246" rx="14" ry="18" fill={INK} />
            <ellipse cx="236" cy="246" rx="14" ry="18" fill={INK} />
            <circle cx="159" cy="238" r="5" fill={PAPER} />
            <circle cx="231" cy="238" r="5" fill={PAPER} />
          </g>
          <path d="M186 284Q200 296 214 284" stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M126 276l8-10M136 278l8-10M256 276l8-10M266 278l8-10" stroke={RED} strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

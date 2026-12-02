import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Hopbrella — a one-eyed, one-legged umbrella yokai hopping through the rain. */
export default function HopbrellaArt({ className = "", animated = true, title = "Hopbrella" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const canopy = "M200 30L40 232C70 220 92 244 112 230C132 246 156 230 176 244C196 230 204 230 224 244C244 230 268 246 288 230C308 244 330 220 360 232Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
        <clipPath id={u("clip")}>
          <path d={canopy} />
        </clipPath>
      </defs>
      {/* rain */}
      <g stroke={INK} strokeWidth="2.5" strokeLinecap="round" opacity="0.6">
        {[[40, 40], [90, 90], [330, 60], [360, 130], [60, 170], [350, 200], [30, 280]].map(([x, y], i) => (
          <path key={i} className={`a-drift d${(i % 5) + 1}`} d={`M${x} ${y}l-8 18`} />
        ))}
      </g>
      <ellipse cx="200" cy="378" rx="80" ry="9" fill={tone(u)} />
      <g className="a-bob" style={{ animationDuration: "1.4s" }} filter={rough(u)}>
        <path d={canopy} fill={PAPER} />
        <g clipPath={`url(#${u("clip")})`}>
          <path d="M200 30L112 236L176 244Z" fill={toneLight(u)} />
          <path d="M200 30L288 236L360 232Z" fill={tone(u)} />
        </g>
        <path d={canopy} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
        <path d="M200 30L112 230M200 30L176 244M200 30L224 244M200 30L288 230" stroke={INK} strokeWidth="3" />
        <path d="M200 30V10" stroke={INK} strokeWidth="7" strokeLinecap="round" />
        <circle cx="200" cy="8" r="6" fill={INK} />
        {/* eye */}
        <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "200px 136px" }}>
          <ellipse cx="200" cy="136" rx="30" ry="26" fill={PAPER} stroke={INK} strokeWidth="5" />
          <circle cx="204" cy="140" r="14" fill={INK} />
          <circle cx="198" cy="134" r="4.5" fill={PAPER} />
        </g>
        {/* mouth + tongue */}
        <path d="M168 184C184 196 216 196 232 184" stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none" />
        <g className="a-wiggle" style={{ transformBox: "view-box", transformOrigin: "222px 190px", animationDuration: "1.4s" }}>
          <path d="M214 190C238 204 262 228 270 270C252 258 236 236 222 210Z" fill={RED} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
        </g>
        {/* leg + geta */}
        <path d="M200 244V318" stroke={INK} strokeWidth="18" strokeLinecap="round" />
        <path d="M200 250V312" stroke={PAPER} strokeWidth="7" strokeLinecap="round" />
        <path d="M178 330C178 314 222 314 222 330Z" fill={PAPER} stroke={INK} strokeWidth="4.5" />
        <path d="M150 332H250V346H150Z" fill={INK} />
        <path d="M166 346H182V362H166ZM218 346H234V362H218Z" fill={INK} />
        <path d="M190 330L200 322L210 330" stroke={RED} strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
      {/* hop lines */}
      <g stroke={INK} strokeWidth="5" strokeLinecap="round">
        <path className="a-glow" d="M96 300H140M104 322H136" />
        <path className="a-glow d2" d="M260 300H304M264 322H296" />
      </g>
    </svg>
  );
}

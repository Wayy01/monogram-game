import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, Sparkle, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Paperwing — the thousandth paper crane, the one that woke up. */
export default function PaperwingArt({ className = "", animated = true, title = "Paperwing" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const f = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      {/* ripples */}
      <g stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round">
        <path d="M60 360C120 340 280 340 340 360" />
        <path d="M120 376C160 366 240 366 280 376" strokeWidth="2.5" />
      </g>
      <ellipse cx="200" cy="350" rx="70" ry="7" fill={tone(u)} />
      <Sparkle x={330} y={300} r={9} />
      <Sparkle x={60} y={250} r={7} className="a-twinkle d3" />
      <g className="a-bob" filter={rough(u)}>
        {/* back wing */}
        <g className="a-flap-r" style={{ transformBox: "view-box", transformOrigin: "214px 214px" }}>
          <path d="M214 214L332 28L296 236Z" fill={tone(u)} {...f} />
          <path d="M214 214L332 28L270 150Z" fill={toneLight(u)} {...f} strokeWidth={3} />
        </g>
        {/* body */}
        <path d="M110 250L200 196L300 250L200 300Z" fill={PAPER} {...f} />
        <path d="M200 196L300 250L200 300Z" fill={tone(u)} {...f} />
        <path d="M200 196L200 300" stroke={INK} strokeWidth="3" />
        {/* neck & head */}
        <path d="M130 250L56 108L76 104L156 238Z" fill={PAPER} {...f} />
        <path d="M56 108L28 150L80 112Z" fill={INK} {...f} strokeWidth={3} />
        <circle cx="64" cy="114" r="6" fill={RED} />
        {/* tail */}
        <path d="M276 250L372 118L384 128L296 254Z" fill={PAPER} {...f} />
        {/* front wing */}
        <g className="a-flap" style={{ transformBox: "view-box", transformOrigin: "186px 222px" }}>
          <path d="M186 222L76 26L238 210Z" fill={PAPER} {...f} />
          <path d="M186 222L76 26L170 150Z" fill={toneLight(u)} />
          <path d="M186 222L76 26L238 210Z" fill="none" {...f} />
          <path d="M106 80L210 214" stroke={INK} strokeWidth="2.5" strokeDasharray="8 8" />
        </g>
      </g>
    </svg>
  );
}

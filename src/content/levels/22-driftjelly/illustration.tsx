import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, Sparkle, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Driftjelly — a jellyfish that used to be a paper lantern, still glowing for late boats. */
export default function DriftjellyArt({ className = "", animated = true, title = "Driftjelly" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const bell = "M84 214C84 136 136 78 200 78C264 78 316 136 316 214Z";
  const skirt = "M84 214q14.5 20 29 0q14.5 20 29 0q14.5 20 29 0q14.5 20 29 0q14.5 20 29 0q14.5 20 29 0q14.5 20 29 0q14.5 20 29 0Z";
  const tentacles = [
    { d: "M112 232C100 262 126 284 112 314C104 330 112 342 120 352", cls: "a-sway" },
    { d: "M288 232C300 262 274 284 288 314C296 330 288 342 280 352", cls: "a-sway-r" },
  ];
  const ribbons = [
    { d: "M168 234C156 270 182 294 166 330C160 344 164 354 170 362", cls: "a-sway-r d2" },
    { d: "M232 234C244 270 218 294 234 330C240 344 236 354 230 362", cls: "a-sway d3" },
  ];
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <g fill="none" stroke={INK} strokeWidth="3">
        <circle className="a-drift" cx="338" cy="112" r="8" />
        <circle className="a-drift d2" cx="356" cy="160" r="5" />
        <circle className="a-drift d4" cx="58" cy="140" r="6" />
      </g>
      <Sparkle x={58} y={74} r={10} className="a-twinkle d3" />
      <g className="a-bob" filter={rough(u)}>
        {/* trailing tentacles and frilly mouth-ribbons */}
        {tentacles.map((t) => (
          <path key={t.d} className={t.cls} style={{ transformBox: "view-box", transformOrigin: "200px 230px" }} d={t.d} fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        ))}
        {ribbons.map((t) => (
          <g key={t.d} className={t.cls} style={{ transformBox: "view-box", transformOrigin: "200px 230px" }}>
            <path d={t.d} fill="none" stroke={INK} strokeWidth="18" strokeLinecap="round" />
            <path d={t.d} fill="none" stroke={PAPER} strokeWidth="9" strokeLinecap="round" />
            <path d={t.d} fill="none" stroke={INK} strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
          </g>
        ))}
        <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "200px 220px" }}>
          <path d={skirt} fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d={bell} fill={PAPER} />
          <path d="M84 214C84 170 100 132 128 106C120 140 120 180 132 214Z" fill={toneLight(u)} />
          <path d="M266 104C298 126 316 166 316 214L276 214C290 174 286 134 266 104Z" fill={tone(u)} />
          {/* lantern ribs */}
          <path d="M104 150Q200 128 296 150M90 184Q200 166 310 184" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <path d={bell} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M150 92C166 84 182 82 196 82" fill="none" stroke={PAPER} strokeWidth="5" strokeLinecap="round" />
          {/* the little flame it still carries */}
          <g className="a-flicker" style={{ transformBox: "view-box", transformOrigin: "200px 140px" }}>
            <path d="M200 98C216 116 218 140 200 152C182 140 184 116 200 98Z" fill={RED} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
            <path d="M200 120C206 128 206 138 200 144C194 138 194 128 200 120Z" fill={PAPER} />
          </g>
          {/* sleepy happy face */}
          <path d="M148 196q13-13 26 0M226 196q13-13 26 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <path d="M190 202q10 10 20 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <g stroke={RED} strokeWidth="3" strokeLinecap="round">
            <path d="M130 206l7-9M140 208l7-9" />
            <path d="M254 206l7-9M264 208l7-9" />
          </g>
        </g>
      </g>
    </svg>
  );
}

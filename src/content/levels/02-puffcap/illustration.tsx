import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, Sparkle, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Puffcap — a cheerful toadstool who keeps the fairy ring's dances. */
export default function PuffcapArt({ className = "", animated = true, title = "Puffcap" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const cap = "M64 216C60 130 130 72 200 72C270 72 340 130 336 216C300 232 100 232 64 216Z";
  const stem = "M146 214C140 260 132 312 150 340C172 352 228 352 250 340C268 312 260 260 254 214Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <ellipse cx="200" cy="356" rx="122" ry="13" fill={tone(u)} />
      {/* spores */}
      <g fill={PAPER} stroke={INK} strokeWidth="2.5">
        <circle className="a-drift" cx="96" cy="210" r="7" />
        <circle className="a-drift d2" cx="316" cy="188" r="9" />
        <circle className="a-drift d4" cx="300" cy="276" r="5" />
        <circle className="a-drift d3" cx="110" cy="300" r="6" />
      </g>
      <Sparkle x={60} y={110} r={10} />
      <Sparkle x={344} y={96} r={8} className="a-twinkle d3" />
      <g filter={rough(u)}>
        {/* tiny friend */}
        <g transform="translate(320 354)">
          <g className="a-wiggle d3">
            <path d="M-5 0L-4 -22L4 -22L5 0Z" fill={PAPER} stroke={INK} strokeWidth="3.5" />
            <path d="M-20 -20C-20 -42 20 -42 20 -20Z" fill={RED} stroke={INK} strokeWidth="3.5" />
            <circle cx="-6" cy="-30" r="3.5" fill={PAPER} />
          </g>
        </g>
        <g className="a-bob">
          <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "200px 350px" }}>
            <ellipse cx="168" cy="346" rx="22" ry="11" fill={INK} />
            <ellipse cx="232" cy="346" rx="22" ry="11" fill={INK} />
            <path d="M138 268C114 278 104 298 114 310C126 304 136 292 142 284Z" fill={PAPER} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
            <path d="M262 268C286 278 296 298 286 310C274 304 264 292 258 284Z" fill={PAPER} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
            <path d={stem} fill={PAPER} />
            <path d="M240 222C252 270 254 316 236 344C254 340 262 330 264 300C266 270 262 240 254 216Z" fill={tone(u)} />
            <path d={stem} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
            <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "200px 266px" }}>
              <ellipse cx="174" cy="266" rx="11" ry="14" fill={INK} />
              <ellipse cx="226" cy="266" rx="11" ry="14" fill={INK} />
              <circle cx="170" cy="260" r="4.5" fill={PAPER} />
              <circle cx="222" cy="260" r="4.5" fill={PAPER} />
            </g>
            <path d="M188 288Q200 304 212 288Q200 294 188 288Z" fill={INK} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
            <g stroke={RED} strokeWidth="3" strokeLinecap="round">
              <path d="M146 292l7-9M155 294l7-9" />
              <path d="M240 292l7-9M249 294l7-9" />
            </g>
          </g>
          <g className="a-wiggle" style={{ transformBox: "view-box", transformOrigin: "200px 220px", animationDuration: "4s" }}>
            <path d="M70 218C96 236 304 236 330 218C316 238 290 248 200 250C110 248 84 238 70 218Z" fill={toneLight(u)} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
            <path d={cap} fill={RED} />
            <path d="M300 130C330 168 336 196 332 214C318 222 292 226 262 228C296 200 306 166 300 130Z" fill={INK} opacity="0.35" />
            <g fill={PAPER} stroke={INK} strokeWidth="3.5">
              <ellipse cx="200" cy="112" rx="22" ry="15" />
              <ellipse cx="130" cy="158" rx="17" ry="12" />
              <ellipse cx="272" cy="150" rx="19" ry="13" />
              <ellipse cx="226" cy="186" rx="12" ry="8" />
              <ellipse cx="160" cy="200" rx="10" ry="7" />
              <ellipse cx="92" cy="196" rx="8" ry="6" />
            </g>
            <path d="M100 150C112 112 146 92 176 88" stroke={PAPER} strokeWidth="7" strokeLinecap="round" fill="none" />
            <path d={cap} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          </g>
        </g>
      </g>
    </svg>
  );
}

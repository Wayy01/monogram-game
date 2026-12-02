import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, Sparkle, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Cinderplume — a phoenix that redraws burnt pictures from their ash. */
export default function CinderplumeArt({ className = "", animated = true, title = "Cinderplume" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const wing = (side: "l" | "r") => (
    <g transform={side === "r" ? "translate(400 0) scale(-1 1)" : undefined}>
      <g className="a-flap" style={{ transformBox: "view-box", transformOrigin: "186px 170px" }}>
        <path d="M186 170C150 130 110 80 40 52C60 80 56 96 34 104C64 112 72 126 52 140C82 142 92 154 76 170C110 168 126 178 120 196C150 186 170 186 186 194Z" fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M186 170C150 130 110 80 40 52C70 70 90 100 100 120C118 120 140 140 150 156C164 160 178 164 186 170Z" fill={toneLight(u)} />
        <path d="M186 178C140 150 90 118 40 104M186 186C140 168 100 160 52 140M186 192C150 184 116 180 76 170" stroke={INK} strokeWidth="2.8" fill="none" strokeLinecap="round" />
        <path d="M100 74l-12 8M120 92l-14 8M80 118l-10 10M110 150l-10 10" stroke={RED} strokeWidth="4" strokeLinecap="round" />
      </g>
    </g>
  );
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <g fill={INK}>
        <circle className="a-drift" cx="70" cy="260" r="4" />
        <circle className="a-drift d2" cx="330" cy="280" r="3" />
        <circle className="a-drift d4" cx="300" cy="230" r="2.5" />
        <circle className="a-drift d3" cx="110" cy="320" r="3" />
      </g>
      <Sparkle x={60} y={30} r={9} />
      <Sparkle x={346} y={30} r={8} className="a-twinkle d3" />
      <g className="a-bob" filter={rough(u)}>
        {/* tail plumes */}
        {[
          ["M200 236C180 290 110 270 96 330C90 356 112 374 132 362", 128, 352],
          ["M200 240C214 290 180 320 198 360C206 378 226 380 232 366", 222, 360],
          ["M204 236C224 290 290 270 304 330C310 356 288 374 268 362", 272, 352],
        ].map(([d, x, y], i) => (
          <g key={i} className={`a-sway d${i + 1}`} style={{ transformBox: "view-box", transformOrigin: "200px 236px", animationDuration: "4s" }}>
            <path d={d as string} stroke={INK} strokeWidth="16" fill="none" strokeLinecap="round" />
            <path d={d as string} stroke={PAPER} strokeWidth="7" fill="none" strokeLinecap="round" />
            <circle cx={x as number} cy={y as number} r="15" fill={RED} stroke={INK} strokeWidth="4.5" />
            <circle cx={x as number} cy={y as number} r="6" fill={INK} />
          </g>
        ))}
        {wing("l")}
        {wing("r")}
        {/* body */}
        <path d="M200 120C226 120 240 150 238 190C236 224 222 246 200 246C178 246 164 224 162 190C160 150 174 120 200 120Z" fill={PAPER} />
        <path d="M222 132C238 156 240 200 228 230C218 242 210 246 200 246C222 214 228 170 222 132Z" fill={tone(u)} />
        <path d="M200 120C226 120 240 150 238 190C236 224 222 246 200 246C178 246 164 224 162 190C160 150 174 120 200 120Z" fill="none" stroke={INK} strokeWidth="6" />
        <path d="M184 170q16 10 32 0M184 196q16 10 32 0M188 222q12 8 24 0" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
        {/* neck & head */}
        <path d="M188 128C184 108 190 90 200 82C212 90 216 108 212 128Z" fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <circle cx="200" cy="70" r="22" fill={PAPER} stroke={INK} strokeWidth="5.5" />
        <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "206px 66px" }}>
          <path d="M196 66C200 58 214 58 216 66C212 72 200 72 196 66Z" fill={INK} />
        </g>
        <path d="M218 72L244 80L218 88Z" fill={RED} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
        {/* crest flames */}
        <g className="a-flicker" style={{ transformBox: "view-box", transformOrigin: "198px 50px" }}>
          <path d="M190 52C170 40 168 18 180 4C182 18 190 24 194 26C192 12 200 2 212 -4C208 12 222 24 218 40C216 50 204 56 190 52Z" fill={RED} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}

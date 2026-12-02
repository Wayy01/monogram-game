import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, Sparkle, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Hollowhale — a whale so sound asleep that a little harbor village grew on its back. */
export default function HollowhaleArt({ className = "", animated = true, title = "Hollowhale" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const body = "M52 262C52 206 106 178 178 178C250 178 300 202 330 236C342 250 348 264 346 278C326 306 276 322 206 322C116 322 52 308 52 262Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <Sparkle x={52} y={84} r={10} className="a-twinkle" />
      <Sparkle x={362} y={64} r={7} className="a-twinkle d3" />
      <g className="a-bob" filter={rough(u)} style={{ animationDuration: "6s" }}>
        {/* tail flukes raised behind */}
        <g className="a-sway" style={{ transformBox: "view-box", transformOrigin: "328px 238px", animationDuration: "5s" }}>
          <path d="M318 240C334 214 344 190 344 164" fill="none" stroke={INK} strokeWidth="22" strokeLinecap="round" />
          <path d="M318 240C334 214 344 190 344 164" fill="none" stroke={PAPER} strokeWidth="11" strokeLinecap="round" />
          <path d="M344 166C322 148 308 126 314 108C332 122 342 136 350 148C356 130 372 116 386 118C380 140 366 158 344 166Z" fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M344 166C358 150 370 138 382 126C378 144 364 158 344 166Z" fill={tone(u)} />
        </g>
        {/* the spout */}
        <g className="a-flicker" style={{ transformBox: "view-box", transformOrigin: "116px 176px" }}>
          <path d="M116 176C112 150 96 134 76 130M116 176C120 150 136 134 156 132M116 176V138" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d="M70 124c-6 4-6 12 0 14c6-2 6-10 0-14ZM160 126c-6 4-6 12 0 14c6-2 6-10 0-14ZM116 126c-6 4-6 12 0 14c6-2 6-10 0-14Z" fill={PAPER} stroke={INK} strokeWidth="3" />
        </g>
        {/* the village on its back: a pine, a lighthouse and two little houses */}
        <path d="M150 182L162 150L174 182Z" fill={toneLight(u)} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M188 184L192 116H214L218 184Z" fill={PAPER} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
        <path d="M191 140H215L216 156H190Z" fill={RED} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <rect x="190" y="98" width="26" height="18" fill={PAPER} stroke={INK} strokeWidth="4.5" />
        <rect className="a-glow" x="198" y="102" width="10" height="10" fill={RED} />
        <path d="M186 98L203 82L220 98Z" fill={INK} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M222 106L252 96M222 110L252 120" stroke={INK} strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
        <path d="M234 190V162H262V196Z" fill={PAPER} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M228 164L248 144L268 164Z" fill={INK} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M244 178h8v14h-8z" fill={INK} />
        <path d="M268 200V178H290V208Z" fill={PAPER} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M263 180L279 164L295 180Z" fill={INK} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        {/* the whale */}
        <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "200px 322px" }}>
          <path d={body} fill={PAPER} />
          <path d="M56 240C74 198 126 182 178 182C250 182 298 206 328 238C290 228 246 224 200 226C138 228 92 236 56 248Z" fill={tone(u)} />
          <path d="M80 288Q160 304 250 298M96 302Q170 314 236 310" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <path d={body} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M180 252C200 262 214 274 220 288C204 282 190 272 180 252Z" fill={PAPER} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "104px 250px" }}>
            <ellipse cx="104" cy="250" rx="11" ry="13" fill={INK} />
            <circle cx="100" cy="245" r="4" fill={PAPER} />
          </g>
          <path d="M66 272Q92 288 124 278" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d="M124 262l6-8M132 264l6-8" stroke={RED} strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>
      {/* the bay */}
      <path d="M30 336Q60 324 90 336T150 336T210 336T270 336T330 336T390 336" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M60 352Q90 342 120 352T180 352T240 352T300 352" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

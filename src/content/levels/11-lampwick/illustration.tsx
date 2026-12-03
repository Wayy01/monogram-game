import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Lampwick — a hundred-year-old paper lantern with one eye and a long tongue. */
export default function LampwickArt({ className = "", animated = true, title = "Lampwick" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const shell = "M200 76C292 76 330 140 330 206C330 272 292 330 200 330C108 330 70 272 70 206C70 140 108 76 200 76Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
        <clipPath id={u("clip")}>
          <path d={shell} />
        </clipPath>
      </defs>
      <path d="M200 0V40" stroke={INK} strokeWidth="5" />
      <g className="a-sway" style={{ transformBox: "view-box", transformOrigin: "200px 20px", animationDuration: "4s" }} filter={rough(u)}>
        <path d="M200 20V54" stroke={INK} strokeWidth="5" />
        <path d="M150 54H250L262 82H138Z" fill={INK} />
        <path d={shell} fill={PAPER} />
        <g clipPath={`url(#${u("clip")})`}>
          <path d="M270 80C316 120 330 200 312 260C296 306 260 330 230 334C280 290 300 220 286 150C280 120 274 98 270 80Z" fill={tone(u)} />
          {[104, 134, 166, 198, 230, 262, 294].map((y) => (
            <path key={y} d={`M60 ${y}Q200 ${y + 18} 340 ${y}`} stroke={INK} strokeWidth="3.2" fill="none" />
          ))}
        </g>
        <path d={shell} fill="none" stroke={INK} strokeWidth="6" />
        <path d="M150 330H250L238 358H162Z" fill={INK} />
        <path d="M188 358V378M212 358V372" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        {/* the eye */}
        <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "236px 178px" }}>
          <ellipse cx="236" cy="178" rx="40" ry="34" fill={PAPER} stroke={INK} strokeWidth="5" />
          <circle cx="242" cy="182" r="20" fill={INK} />
          <circle cx="234" cy="174" r="6" fill={PAPER} />
        </g>
        <path d="M190 132L262 140" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        {/* the paper has torn into a wide grin, ragged edge for teeth */}
        <path
          d="M92 222L110 232L124 222L140 236L156 224L172 238L190 226L206 240L224 230L246 238C236 290 124 300 92 222Z"
          fill={INK}
          stroke={INK}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path d="M118 262C140 276 186 280 214 266" fill="none" stroke={PAPER} strokeWidth="3" strokeLinecap="round" opacity="0.5" />
        <g className="a-wiggle" style={{ transformBox: "view-box", transformOrigin: "150px 256px", animationDuration: "1.8s" }}>
          <path d="M140 250C130 290 100 316 64 330C84 306 100 284 112 256Z" fill={RED} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M126 262C116 286 100 304 82 318" stroke={INK} strokeWidth="2.5" fill="none" />
        </g>
        <path d="M86 150C100 142 112 142 120 148" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M300 250C318 262 326 280 324 300" fill="none" stroke={toneLight(u)} strokeWidth="1" />
      </g>
    </svg>
  );
}

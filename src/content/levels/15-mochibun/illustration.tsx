import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, Sparkle, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Mochibun — the rabbit in the moon, pounding rice cakes. */
export default function MochibunArt({ className = "", animated = true, title = "Mochibun" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const head = "M218 140C254 140 274 162 274 188C274 218 250 234 220 234C188 234 166 216 166 188C166 160 186 140 218 140Z";
  const bodyD = "M150 220C116 232 96 270 104 306C112 338 150 352 186 346C222 340 240 306 234 270C230 240 196 210 150 220Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      {/* the moon */}
      <circle cx="248" cy="160" r="140" fill={toneLight(u)} stroke={INK} strokeWidth="4" />
      <g fill={tone(u)} stroke={INK} strokeWidth="2.5">
        <circle cx="320" cy="96" r="18" />
        <circle cx="352" cy="190" r="12" />
        <circle cx="300" cy="250" r="9" />
      </g>
      <Sparkle x={52} y={70} r={10} />
      <Sparkle x={86} y={150} r={6} className="a-twinkle d3" />
      <ellipse cx="200" cy="372" rx="160" ry="12" fill={tone(u)} />
      <g filter={rough(u)}>
        {/* mortar & mochi */}
        <path d="M250 296H362L346 366H266Z" fill={INK} />
        <path d="M262 318H350M268 340H344" stroke={PAPER} strokeWidth="2.5" opacity="0.6" />
        <path d="M262 296C266 270 346 270 350 296Z" fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M286 284q10-8 20 0" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        {/* rabbit */}
        <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "170px 350px" }}>
          <path d={bodyD} fill={PAPER} />
          <path d="M220 248C238 274 236 316 214 336C200 346 184 348 168 346C206 326 222 290 210 250Z" fill={tone(u)} />
          <path d={bodyD} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <ellipse cx="96" cy="312" rx="16" ry="14" fill={PAPER} stroke={INK} strokeWidth="5" />
          <path d="M140 344C130 360 160 364 186 360L190 344Z" fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        </g>
        {/* swinging mallet + arms */}
        <g className="a-wiggle" style={{ transformBox: "view-box", transformOrigin: "214px 252px", animationDuration: "1.2s" }}>
          <path d="M214 252L292 168" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          <path d="M262 128L330 188L306 214L238 154Z" fill={PAPER} stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
          <path d="M262 128L238 154L306 214L292 200Z" fill={tone(u)} />
          <path d="M262 128L330 188L306 214L238 154Z" fill="none" stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
          <path d="M196 262C216 258 236 240 246 226" stroke={INK} strokeWidth="18" strokeLinecap="round" />
          <path d="M196 262C216 258 236 240 246 226" stroke={PAPER} strokeWidth="8" strokeLinecap="round" />
        </g>
        {/* head + ears */}
        <g className="a-bob">
          <path d="M196 148C178 112 168 74 176 40C196 46 212 90 214 140Z" fill={PAPER} stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
          <path d="M186 110C182 88 182 66 184 54C194 70 202 98 204 126Z" fill={RED} />
          <path d="M226 144C232 104 248 70 272 46C286 64 272 112 246 150Z" fill={PAPER} stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
          <path d="M236 128C242 104 254 82 266 68C266 90 256 118 244 138Z" fill={RED} />
          <path d={head} fill={PAPER} />
          <path d={head} fill="none" stroke={INK} strokeWidth="6" />
          <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "236px 184px" }}>
            <ellipse cx="236" cy="184" rx="9" ry="12" fill={INK} />
            <circle cx="233" cy="180" r="3" fill={PAPER} />
          </g>
          <path d="M262 200l7 4-7 4" stroke={INK} strokeWidth="3.5" fill="none" strokeLinejoin="round" />
          <path d="M226 208l10-6M232 214l10-6" stroke={RED} strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

import { useId } from "react";

import { hatch, INK, InkDefs, PAPER, RED, rough, Sparkle, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Kamemaru — the sea turtle of the Dragon Palace, keeping the forbidden box safely on its own back. */
export default function KamemaruArt({ className = "", animated = true, title = "Kamemaru" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const shell = "M112 252C112 186 168 148 232 152C294 156 330 198 326 252Z";
  const head = "M118 238C92 216 54 222 46 250C38 280 64 298 92 290C110 286 120 272 122 258Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      {/* a soft swell under it */}
      <path d="M40 346Q80 330 120 346T200 346T280 346T360 346" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M60 362Q100 350 140 362T220 362T300 362" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
      <g fill="none" stroke={INK} strokeWidth="3">
        <circle className="a-drift" cx="64" cy="176" r="7" />
        <circle className="a-drift d3" cx="88" cy="140" r="4.5" />
      </g>
      <Sparkle x={344} y={110} r={9} className="a-twinkle d2" />
      <g className="a-bob" filter={rough(u)}>
        {/* flippers behind the shell */}
        <path className="a-sway" style={{ transformBox: "view-box", transformOrigin: "300px 262px" }} d="M298 262C320 292 344 304 368 302C358 282 336 266 314 254Z" fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path className="a-sway-r" style={{ transformBox: "view-box", transformOrigin: "150px 270px" }} d="M152 266C122 296 86 316 58 318C66 298 100 274 132 258Z" fill={toneLight(u)} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M318 248L350 238L326 260Z" fill={PAPER} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
        {/* head */}
        <g className="a-wiggle" style={{ transformBox: "view-box", transformOrigin: "120px 250px", animationDuration: "6s" }}>
          <path d={head} fill={PAPER} />
          <path d="M60 280C76 292 98 292 112 282C104 296 74 300 60 280Z" fill={tone(u)} />
          <path d={head} fill="none" stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
          <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "76px 250px" }}>
            <ellipse cx="76" cy="250" rx="11" ry="13" fill={INK} />
            <circle cx="72" cy="245" r="4" fill={PAPER} />
          </g>
          <path d="M52 270q10 8 22 2" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M90 266l6-8M98 268l6-8" stroke={RED} strokeWidth="3" strokeLinecap="round" />
        </g>
        {/* shell: hatched plates on a paper dome, with a tone rim */}
        <path d={shell} fill={PAPER} />
        <path d="M232 152C294 156 330 198 326 252L284 252C292 210 270 172 232 152Z" fill={tone(u)} />
        <path d="M168 252C164 214 176 186 200 172L244 172C262 190 268 222 262 252Z" fill={hatch(u)} />
        <path d="M200 172L244 172M168 252L124 224M262 252L310 222M150 196L190 204M284 192L250 204" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <path d={shell} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
        <path d="M100 254C160 274 272 274 338 252L332 266C270 288 160 288 106 268Z" fill={toneLight(u)} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        {/* the lacquered box, tied with a red cord */}
        <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "220px 156px" }}>
          <path d="M176 104H264V156H176Z" fill={INK} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M168 92H272V108H168Z" fill={INK} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M184 116V146" stroke={PAPER} strokeWidth="3" strokeLinecap="round" opacity="0.8" />
          <path d="M214 92H226V156H214ZM176 124H264V134H176Z" fill={RED} />
          <path d="M220 92C206 72 186 74 190 86C192 94 208 94 220 92C234 94 250 94 252 86C256 74 236 72 220 92Z" fill={RED} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="220" cy="92" r="5" fill={RED} stroke={INK} strokeWidth="3" />
        </g>
      </g>
    </svg>
  );
}

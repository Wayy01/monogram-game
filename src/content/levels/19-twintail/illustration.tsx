import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Twintail — a bakeneko whose two tails carry ghost-fires. */
export default function TwintailArt({ className = "", animated = true, title = "Twintail" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const fire = (x: number, y: number, d: string) => (
    <g className={`a-flicker ${d}`} style={{ transformBox: "view-box", transformOrigin: `${x}px ${y + 20}px` }}>
      <path d={`M${x} ${y + 24}C${x - 22} ${y + 18} ${x - 22} ${y - 8} ${x - 6} ${y - 22}C${x - 6} ${y - 8} ${x + 2} ${y - 6} ${x + 4} ${y - 10}C${x + 4} ${y - 22} ${x + 10} ${y - 30} ${x + 18} ${y - 34}C${x + 14} ${y - 18} ${x + 24} ${y - 8} ${x + 20} ${y + 8}C${x + 16} ${y + 20} ${x + 8} ${y + 26} ${x} ${y + 24}Z`} fill={RED} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <ellipse cx={x + 2} cy={y + 10} rx="7" ry="9" fill={PAPER} />
    </g>
  );
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      {/* crescent moon */}
      <path d="M96 40A70 70 0 1 0 170 150A56 56 0 1 1 96 40Z" fill={toneLight(u)} stroke={INK} strokeWidth="4" />
      <ellipse cx="190" cy="370" rx="150" ry="11" fill={tone(u)} />
      <g filter={rough(u)}>
        {/* tails */}
        <g className="a-sway" style={{ transformBox: "view-box", transformOrigin: "290px 250px", animationDuration: "3.4s" }}>
          <path d="M282 252C320 230 352 190 340 140C334 116 344 96 358 84" stroke={INK} strokeWidth="22" fill="none" strokeLinecap="round" />
          {fire(358, 60, "d1")}
        </g>
        <g className="a-sway-r" style={{ transformBox: "view-box", transformOrigin: "280px 250px", animationDuration: "3s" }}>
          <path d="M276 246C282 200 268 166 246 140C230 120 232 96 242 80" stroke={INK} strokeWidth="22" fill="none" strokeLinecap="round" />
          {fire(244, 54, "d3")}
        </g>
        <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "200px 360px" }}>
          {/* arched body */}
          <path d="M92 270C100 220 150 196 210 196C266 196 304 222 300 270C298 296 290 316 284 360H254L246 300C220 312 170 312 150 302L144 360H114C110 330 92 300 92 270Z" fill={INK} />
          <path d="M150 214C186 202 236 202 268 218" stroke={PAPER} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M210 240q12 8 24 0M226 262q12 8 24 0" stroke={PAPER} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.7" />
          <path d="M184 312V360H210V312ZM230 308V360H254" fill={INK} />
          <path d="M112 360h34M180 360h32M226 360h30M254 360h32" stroke={PAPER} strokeWidth="2" strokeDasharray="5 5" />
          {/* white chest */}
          <path d="M108 250C116 280 136 296 150 292C152 270 140 248 124 236Z" fill={PAPER} stroke={INK} strokeWidth="3" />
        </g>
        <g className="a-bob">
          {/* head */}
          <path d="M60 152L54 84L104 124ZM164 122L194 72L190 150Z" fill={INK} />
          <path d="M66 136L64 102L90 124ZM172 126L188 98L186 136Z" fill={RED} />
          <path d="M126 112C176 112 206 144 204 186C202 226 170 250 126 250C82 250 50 226 50 186C50 144 78 112 126 112Z" fill={INK} />
          <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "126px 178px" }}>
            <path d="M80 176C88 160 112 160 118 176C112 192 88 192 80 176Z" fill={PAPER} />
            <path d="M136 176C142 160 166 160 174 176C166 192 142 192 136 176Z" fill={PAPER} />
            <path d="M99 164V188M155 164V188" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          </g>
          <path d="M118 204h16l-8 8Z" fill={RED} />
          <path d="M126 212v6M126 218q-8 8-16 2M126 218q8 8 16 2" stroke={PAPER} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M60 208L12 200M62 222L16 230M190 208L238 200M188 222L234 230" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

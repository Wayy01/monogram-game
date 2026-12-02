import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Crowmask — a crow tengu who guards the pass with riddles and a feather fan. */
export default function CrowmaskArt({ className = "", animated = true, title = "Crowmask" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <ellipse cx="190" cy="364" rx="110" ry="11" fill={tone(u)} />
      <g fill={INK}>
        <path className="a-drift" d="M70 200c10-6 22-6 30 0-10 2-20 2-30 0z" />
        <path className="a-drift d3" d="M330 150c10-6 22-6 30 0-10 2-20 2-30 0z" />
      </g>
      <g filter={rough(u)}>
        <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "190px 356px" }}>
          {/* body & folded wings */}
          <path d="M110 236C96 290 110 340 140 352H250C280 340 292 290 276 236C254 214 132 214 110 236Z" fill={INK} />
          <path d="M240 232C276 250 296 300 280 340L246 348C264 310 262 270 240 232Z" fill={toneLight(u)} stroke={PAPER} strokeWidth="3" />
          <path d="M252 260L274 300M250 286L268 322" stroke={PAPER} strokeWidth="3" strokeLinecap="round" />
          <path d="M150 352v14M226 352v14" stroke={INK} strokeWidth="9" strokeLinecap="round" />
          {/* red scarf */}
          <path d="M116 236C150 252 232 252 270 236L268 258C230 272 152 272 118 258Z" fill={RED} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M136 258L104 318L134 304L150 270Z" fill={RED} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          {/* feather fan */}
          <g className="a-wiggle" style={{ transformBox: "view-box", transformOrigin: "300px 300px", animationDuration: "2.6s" }}>
            <path d="M300 300L344 196C366 210 378 236 374 262Z" fill={PAPER} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
            <path d="M300 300L352 204M300 300L364 222M300 300L372 244" stroke={INK} strokeWidth="2" />
            <path d="M286 316L300 300" stroke={INK} strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="284" cy="318" rx="14" ry="10" fill={INK} />
          </g>
        </g>
        <g className="a-bob">
          {/* head */}
          <path d="M120 140C116 88 150 60 192 60C236 60 266 92 262 140C258 190 222 222 188 222C150 222 124 192 120 140Z" fill={INK} />
          <path d="M152 86C170 74 196 72 214 80M142 110C150 100 160 94 170 92" stroke={PAPER} strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* tokin cap */}
          <path d="M168 66L172 34H212L216 66Z" fill={INK} stroke={PAPER} strokeWidth="3" strokeLinejoin="round" />
          <path d="M160 70C176 58 208 58 224 70" stroke={RED} strokeWidth="5" fill="none" strokeLinecap="round" />
          {/* beak */}
          <path d="M228 126C270 120 322 138 352 168C314 170 266 168 232 162Z" fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M232 146C270 148 314 156 346 166" stroke={INK} strokeWidth="3" fill="none" />
          <path d="M240 160C270 164 300 166 330 168C300 176 266 176 236 172Z" fill={tone(u)} />
          <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "206px 118px" }}>
            <circle cx="206" cy="118" r="17" fill={PAPER} stroke={INK} strokeWidth="3" />
            <circle cx="210" cy="120" r="8" fill={INK} />
            <circle cx="207" cy="116" r="2.6" fill={PAPER} />
          </g>
          <path d="M180 96L224 104" stroke={PAPER} strokeWidth="5" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

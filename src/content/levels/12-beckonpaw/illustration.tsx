import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, Sparkle, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Beckonpaw — a lucky cat who waves fortune in with one raised paw. */
export default function BeckonpawArt({ className = "", animated = true, title = "Beckonpaw" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const head = "M200 76C268 76 312 112 312 162C312 214 266 240 200 240C134 240 88 214 88 162C88 112 132 76 200 76Z";
  const bodyD = "M126 222C108 262 108 318 126 344H274C292 318 292 262 274 222Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <Sparkle x={52} y={84} r={10} />
      <Sparkle x={364} y={250} r={8} className="a-twinkle d3" />
      <g filter={rough(u)}>
        {/* cushion */}
        <path d="M70 340C70 326 96 320 200 320C304 320 330 326 330 340C330 360 304 368 200 368C96 368 70 360 70 340Z" fill={RED} stroke={INK} strokeWidth="5" />
        <path d="M100 352h200" stroke={INK} strokeWidth="2.5" strokeDasharray="10 8" />
        <path d={bodyD} fill={PAPER} />
        <path d="M262 226C284 262 286 314 270 344H240C262 310 264 262 250 226Z" fill={tone(u)} />
        <path d="M170 280C182 266 210 266 222 280C226 300 212 316 196 316C180 316 166 300 170 280Z" fill={INK} />
        <path d={bodyD} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
        {/* coin */}
        <ellipse cx="128" cy="290" rx="34" ry="44" fill={toneLight(u)} stroke={INK} strokeWidth="5" transform="rotate(-10 128 290)" />
        <path d="M118 262l-4 54M136 262l-6 54M110 288h34" stroke={INK} strokeWidth="2.5" />
        <path d="M150 292C164 282 172 296 166 308C156 318 140 312 150 292Z" fill={PAPER} stroke={INK} strokeWidth="4.5" />
        {/* raised paw */}
        <g className="a-wiggle" style={{ transformBox: "view-box", transformOrigin: "306px 236px", animationDuration: "1.6s" }}>
          <path d="M284 240C284 190 290 150 300 120C318 112 340 120 344 136C346 176 334 214 318 244Z" fill={PAPER} stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
          <ellipse cx="322" cy="138" rx="10" ry="8" fill={RED} />
          <circle cx="306" cy="124" r="4" fill={RED} />
          <circle cx="322" cy="120" r="4" fill={RED} />
          <circle cx="337" cy="126" r="4" fill={RED} />
        </g>
        {/* collar & bell */}
        <path d="M118 222C160 244 240 244 282 222L280 240C240 260 160 260 120 240Z" fill={RED} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <circle cx="200" cy="262" r="16" fill={toneLight(u)} stroke={INK} strokeWidth="4.5" />
        <path d="M186 258h28M200 266v10" stroke={INK} strokeWidth="2.5" />
        {/* head */}
        <path d="M104 120L112 40L172 88ZM296 120L288 40L228 88Z" fill={PAPER} stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
        <path d="M118 96L122 58L150 84ZM282 96L278 58L250 84Z" fill={RED} />
        <path d={head} fill={PAPER} />
        <path d="M108 128C118 98 146 84 168 86C166 106 150 124 126 132Z" fill={INK} />
        <path d="M276 108C300 132 304 176 286 208C276 222 256 232 236 236C276 210 288 170 276 108Z" fill={tone(u)} />
        <path d={head} fill="none" stroke={INK} strokeWidth="6" />
        <path d="M134 166Q154 148 174 166M226 166Q246 148 266 166" stroke={INK} strokeWidth="5.5" strokeLinecap="round" fill="none" />
        <path d="M192 184h16l-8 9Z" fill={RED} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M200 193v6M200 199q-10 9-20 2M200 199q10 9 20 2" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M70 172l48 8M72 196l46-6M330 172l-48 8M328 196l-46-6" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  );
}

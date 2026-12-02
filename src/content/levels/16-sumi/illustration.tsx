import { useId } from "react";

import { brush, INK, InkDefs, PAPER, RED, rough, tone, toneDense } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Sumi — the first drop of ink, an octopus that paints with all eight arms. */
export default function SumiArt({ className = "", animated = true, title = "Sumi" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const mantle = "M200 40C262 40 300 86 300 140C300 182 280 210 250 222C230 232 170 232 150 222C120 210 100 182 100 140C100 86 138 40 200 40Z";
  const arms = [
    "M150 216C118 236 70 240 50 280C40 300 56 322 76 316C92 310 90 290 78 290",
    "M166 226C150 262 130 300 142 336C148 356 172 360 180 344C186 330 172 322 166 330",
    "M200 230C200 270 214 304 200 340C192 362 212 378 228 366C240 356 230 340 220 346",
    "M234 226C256 262 286 286 316 300C338 310 352 290 340 276C330 266 316 274 322 282",
    "M252 214C296 224 330 210 352 180C366 160 350 140 334 148C322 154 326 170 338 166",
  ];
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      {/* ink splatter */}
      <g fill={INK} filter={brush(u)}>
        <circle cx="60" cy="80" r="16" />
        <circle cx="84" cy="64" r="6" />
        <circle cx="40" cy="110" r="5" />
        <path d="M330 340c18-10 40 0 36 18-6 20-40 18-44 4-2-8 2-16 8-22z" />
        <circle cx="300" cy="372" r="6" />
      </g>
      <path className="a-drift" d="M352 60C352 76 340 86 330 86C320 86 312 76 316 64L334 30Z" fill={RED} stroke={INK} strokeWidth="3.5" />
      <g className="a-bob" filter={rough(u)}>
        {/* arms: ink outline with paper core and suckers */}
        {arms.map((d, i) => (
          <g key={i} className={`a-wiggle d${(i % 5) + 1}`} style={{ transformBox: "view-box", transformOrigin: "200px 220px", animationDuration: "3.4s" }}>
            <path d={d} stroke={INK} strokeWidth="26" fill="none" strokeLinecap="round" />
            <path d={d} stroke={PAPER} strokeWidth="15" fill="none" strokeLinecap="round" />
            <path d={d} stroke={INK} strokeWidth="2.5" fill="none" strokeDasharray="0.1 14" strokeLinecap="round" />
          </g>
        ))}
        {/* arm holding a brush */}
        <g className="a-wiggle" style={{ transformBox: "view-box", transformOrigin: "130px 190px", animationDuration: "2.6s" }}>
          <path d="M126 190C92 176 70 146 72 112" stroke={INK} strokeWidth="26" fill="none" strokeLinecap="round" />
          <path d="M126 190C92 176 70 146 72 112" stroke={PAPER} strokeWidth="15" fill="none" strokeLinecap="round" />
          <path d="M78 130L118 60" stroke={INK} strokeWidth="8" strokeLinecap="round" />
          <path d="M118 60C126 44 140 34 148 30C146 42 136 58 124 66Z" fill={INK} />
          <path d="M84 120L98 96" stroke={RED} strokeWidth="5" strokeLinecap="round" />
        </g>
        {/* mantle */}
        <path d={mantle} fill={PAPER} />
        <path d="M244 52C282 70 300 112 296 152C292 186 272 210 248 220C276 178 278 110 244 52Z" fill={toneDense(u)} />
        <path d="M132 74C150 56 172 50 190 50" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d={mantle} fill="none" stroke={INK} strokeWidth="6" />
        <g fill={tone(u)} stroke={INK} strokeWidth="2.5">
          <circle cx="168" cy="96" r="10" />
          <circle cx="232" cy="84" r="8" />
          <circle cx="196" cy="70" r="6" />
        </g>
        <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "200px 166px" }}>
          <ellipse cx="164" cy="166" rx="20" ry="24" fill={INK} />
          <ellipse cx="236" cy="166" rx="20" ry="24" fill={INK} />
          <circle cx="156" cy="156" r="7" fill={PAPER} />
          <circle cx="228" cy="156" r="7" fill={PAPER} />
        </g>
        <path d="M186 202Q200 212 214 202" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

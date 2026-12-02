import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Shishimaru — the loud guardian lion-dog of the shrine steps. */
export default function ShishimaruArt({ className = "", animated = true, title = "Shishimaru" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const curls: [number, number, number][] = [
    [120, 96, 44], [200, 70, 48], [280, 96, 44], [88, 168, 40], [312, 168, 40], [112, 232, 36], [288, 232, 36],
  ];
  const face = "M200 112C258 112 286 150 286 192C286 240 248 266 200 266C152 266 114 240 114 192C114 150 142 112 200 112Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <ellipse cx="200" cy="368" rx="140" ry="12" fill={tone(u)} />
      {/* stone plinth */}
      <path d="M70 350H330V372H70Z" fill={toneLight(u)} stroke={INK} strokeWidth="5" />
      <g filter={rough(u)}>
        {/* body */}
        <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "200px 350px" }}>
          <path d="M118 262C104 300 110 336 130 350H270C290 336 296 300 282 262Z" fill={PAPER} stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M268 266C284 296 286 330 270 350H246C266 324 266 292 256 266Z" fill={tone(u)} />
          <path d="M170 290V350M230 290V350" stroke={INK} strokeWidth="4" />
          <path d="M140 350c0-12 30-12 30 0M230 350c0-12 30-12 30 0" stroke={INK} strokeWidth="4" fill="none" />
          {/* curly tail */}
          <g className="a-wiggle" style={{ transformBox: "view-box", transformOrigin: "290px 290px", animationDuration: "3s" }}>
            <path d="M282 290C330 290 348 250 330 228C316 212 296 224 302 240C306 252 320 250 320 240" stroke={INK} strokeWidth="14" fill="none" strokeLinecap="round" />
            <path d="M282 290C330 290 348 250 330 228C316 212 296 224 302 240" stroke={PAPER} strokeWidth="6" fill="none" strokeLinecap="round" />
          </g>
          {/* ball */}
          <circle cx="80" cy="318" r="34" fill={RED} stroke={INK} strokeWidth="5" />
          <path d="M52 300C70 316 92 316 110 300M50 330C70 344 92 344 112 330M80 284V352" stroke={INK} strokeWidth="2.8" fill="none" />
          <path d="M104 300C116 296 128 300 134 312" stroke={INK} strokeWidth="14" strokeLinecap="round" fill="none" />
        </g>
        {/* mane */}
        <g className="a-bob">
          {curls.map(([x, y, r], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill={tone(u)} stroke={INK} strokeWidth="5" />
              <path d={`M${x} ${y - r * 0.5}A${r * 0.5} ${r * 0.5} 0 1 1 ${x - r * 0.48} ${y + r * 0.12}A${r * 0.25} ${r * 0.25} 0 1 1 ${x - r * 0.05} ${y}`} stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
            </g>
          ))}
          <path d={face} fill={PAPER} />
          <path d="M262 132C288 162 290 214 268 244C256 256 240 262 224 264C258 234 270 186 262 132Z" fill={toneLight(u)} />
          <path d={face} fill="none" stroke={INK} strokeWidth="6" />
          {/* brows */}
          <path d="M136 156C150 136 172 134 190 150M264 156C250 136 228 134 210 150" stroke={INK} strokeWidth="12" strokeLinecap="round" fill="none" />
          <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "200px 180px" }}>
            <circle cx="160" cy="180" r="20" fill={PAPER} stroke={INK} strokeWidth="4.5" />
            <circle cx="240" cy="180" r="20" fill={PAPER} stroke={INK} strokeWidth="4.5" />
            <circle cx="164" cy="182" r="10" fill={INK} />
            <circle cx="236" cy="182" r="10" fill={INK} />
            <circle cx="160" cy="178" r="3.2" fill={PAPER} />
            <circle cx="232" cy="178" r="3.2" fill={PAPER} />
          </g>
          <path d="M180 202C180 192 220 192 220 202C220 214 208 220 200 220C192 220 180 214 180 202Z" fill={RED} stroke={INK} strokeWidth="4" />
          {/* roaring mouth */}
          <path d="M156 228C172 220 228 220 244 228C240 252 222 262 200 262C178 262 160 252 156 228Z" fill={INK} />
          <path d="M162 228L170 244L178 228M222 228L230 244L238 228" fill={PAPER} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M184 252C192 246 208 246 216 252" stroke={RED} strokeWidth="5" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

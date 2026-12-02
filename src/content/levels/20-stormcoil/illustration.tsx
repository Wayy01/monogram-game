import { useId } from "react";

import { hatch, INK, InkDefs, PAPER, RED, rough, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Stormcoil — the dragon of the inkwell, chasing its pearl through the clouds. */
export default function StormcoilArt({ className = "", animated = true, title = "Stormcoil" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const spine = "M120 120C200 70 330 90 330 170C330 236 250 236 196 214C140 192 70 220 80 286C90 350 220 360 360 330";
  const cloud = (x: number, y: number, s: number, cls: string) => (
    <g className={cls} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-50 10C-62 10-66-8-52-14C-54-34-26-40-16-26C-10-44 20-44 24-24C38-34 58-22 50-6C62-2 60 12 48 12Z" fill={PAPER} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M-16-26C-16-14-6-8 4-12M24-24C22-14 28-8 36-8" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      {cloud(320, 50, 1, "a-bob")}
      {cloud(70, 360, 0.9, "a-bob d3")}
      <g filter={rough(u)}>
        <g className="a-swim" style={{ animationDuration: "6s" }}>
          {/* body: outline, scales, belly stripe */}
          <path d={spine} stroke={INK} strokeWidth="50" fill="none" strokeLinecap="round" />
          <path d={spine} stroke={PAPER} strokeWidth="38" fill="none" strokeLinecap="round" />
          <path d={spine} stroke={hatch(u)} strokeWidth="38" fill="none" strokeLinecap="round" opacity="0.55" />
          <path d={spine} stroke={INK} strokeWidth="2.5" fill="none" strokeDasharray="14 10" transform="translate(0 6)" />
          {/* dorsal spikes */}
          <g fill={INK}>
            {[[180, 78], [230, 76], [280, 88], [318, 116], [340, 160], [126, 206], [86, 232]].map(([x, y], i) => (
              <path key={i} d={`M${x! - 10} ${y! + 8}L${x} ${y! - 18}L${x! + 10} ${y! + 8}Z`} />
            ))}
          </g>
          {/* tail fin */}
          <path d="M352 320L392 296L384 330L396 362L356 344Z" fill={INK} />
          {/* claw holding the pearl */}
          <path d="M260 220C270 246 262 266 246 276" stroke={INK} strokeWidth="14" strokeLinecap="round" fill="none" />
          <circle cx="236" cy="290" r="24" fill={RED} stroke={INK} strokeWidth="5" />
          <circle cx="228" cy="282" r="6" fill={PAPER} />
          <g className="a-flicker" style={{ transformBox: "view-box", transformOrigin: "236px 266px" }}>
            <path d="M236 266C224 254 232 238 240 232C240 244 252 246 248 258Z" fill={RED} stroke={INK} strokeWidth="3" />
          </g>
          <path d="M226 276l-8-8M246 276l8-8M222 298l-10 4" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        </g>
        {/* head */}
        <g className="a-bob">
          <path d="M130 132C110 100 64 92 30 108C16 116 18 136 34 142C22 150 26 168 42 170C76 176 112 168 136 152Z" fill={PAPER} stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
          <path d="M136 152C112 168 76 176 42 170C70 160 100 150 124 136Z" fill={tone(u)} />
          <path d="M30 140C60 146 92 146 124 140" stroke={INK} strokeWidth="3.5" fill="none" />
          <path d="M34 128l10 8M46 130l8 8M58 132l6 8" stroke={INK} strokeWidth="2.5" />
          <path d="M108 112C114 102 126 98 136 104" stroke={INK} strokeWidth="9" strokeLinecap="round" />
          <circle cx="98" cy="118" r="9" fill={RED} stroke={INK} strokeWidth="3" />
          <circle cx="98" cy="118" r="3.5" fill={INK} />
          {/* horns & mane */}
          <path d="M118 108C128 76 150 56 176 50C166 66 156 86 132 112Z" fill={toneLight(u)} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M100 104C98 74 110 50 128 36C126 56 122 80 112 106Z" fill={toneLight(u)} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M132 150C150 168 150 186 140 200C162 188 166 166 154 148ZM120 156C124 182 116 200 102 210C126 206 136 184 130 160Z" fill={INK} />
          {/* whiskers */}
          <g className="a-sway" style={{ transformBox: "view-box", transformOrigin: "36px 120px" }}>
            <path d="M34 114C10 98 6 70 26 52C40 40 52 52 44 62" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
          <g className="a-sway-r" style={{ transformBox: "view-box", transformOrigin: "40px 160px" }}>
            <path d="M40 162C14 182 14 214 36 228C50 236 60 222 50 214" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
          </g>
          <path d="M40 152l8 8M54 156l4 10" stroke={PAPER} strokeWidth="3" />
        </g>
      </g>
    </svg>
  );
}

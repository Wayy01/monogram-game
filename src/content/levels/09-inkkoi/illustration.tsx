import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Inkkoi — a koi swimming up a river of ink. */
export default function InkkoiArt({ className = "", animated = true, title = "Inkkoi" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const body = "M272 92C304 106 312 146 292 182C270 222 230 258 190 286C160 306 130 316 112 312C128 292 150 268 170 240C196 202 214 160 226 128C236 102 252 84 272 92Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <g stroke={INK} fill="none" strokeLinecap="round">
        <circle className="a-glow" cx="200" cy="200" r="176" strokeWidth="4" strokeDasharray="120 40 60 30" />
        <circle className="a-glow d3" cx="200" cy="200" r="150" strokeWidth="2.5" strokeDasharray="40 30" opacity="0.6" />
      </g>
      <g className="a-swim" filter={rough(u)}>
        {/* tail fin */}
        <g className="a-sway" style={{ transformBox: "view-box", transformOrigin: "120px 306px", animationDuration: "2s" }}>
          <path d="M124 302C96 314 68 340 58 372C84 360 100 352 112 336C110 356 116 372 126 384C138 360 140 330 130 306Z" fill={toneLight(u)} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M120 312L72 360M124 316L98 366M126 318L124 376" stroke={INK} strokeWidth="2.2" />
        </g>
        {/* fins */}
        <path d="M232 150C208 132 176 130 150 146C170 160 196 166 222 166Z" fill={toneLight(u)} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
        <path d="M282 170C306 170 330 186 340 210C314 210 294 200 278 188Z" fill={toneLight(u)} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
        <path d={body} fill={PAPER} />
        {/* kohaku patches */}
        <path d="M262 96C284 96 298 112 294 128C276 132 258 124 250 108C252 100 256 96 262 96Z" fill={RED} />
        <path d="M232 168C254 160 274 176 268 196C256 214 228 216 216 200C214 184 220 172 232 168Z" fill={RED} />
        <path d="M184 250C198 246 208 258 200 270C190 280 174 278 172 266C172 258 176 252 184 250Z" fill={RED} />
        {/* scales */}
        <g stroke={INK} strokeWidth="2.2" fill="none">
          {[
            [232, 136], [250, 146], [216, 160], [238, 222], [222, 236], [204, 214], [200, 238], [182, 262], [166, 280], [150, 290], [190, 286],
          ].map(([x, y], i) => (
            <path key={i} d={`M${x! - 8} ${y}q8 9 16 0`} />
          ))}
        </g>
        <path d="M290 150C280 186 254 224 220 254C246 214 266 182 282 140Z" fill={tone(u)} />
        <path d={body} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
        <circle cx="272" cy="118" r="7" fill={INK} />
        <circle cx="270" cy="116" r="2.2" fill={PAPER} />
        <path d="M290 132C304 140 312 152 314 166M284 140C292 150 296 162 294 174" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>
      <g fill={PAPER} stroke={INK} strokeWidth="2.5">
        <circle className="a-drift" cx="318" cy="96" r="7" />
        <circle className="a-drift d2" cx="336" cy="70" r="4.5" />
      </g>
    </svg>
  );
}

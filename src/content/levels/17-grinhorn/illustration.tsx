import { useId } from "react";

import { brush, INK, InkDefs, PAPER, RED, rough, tone, toneDense } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Grinhorn — a loud, soft-hearted oni mask that guards the last page. */
export default function GrinhornArt({ className = "", animated = true, title = "Grinhorn" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const face = "M200 92C282 92 330 150 330 220C330 300 274 360 200 360C126 360 70 300 70 220C70 150 118 92 200 92Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <g className="a-bob" filter={rough(u)}>
        {/* horns */}
        <g fill={PAPER} stroke={INK} strokeWidth="5.5" strokeLinejoin="round">
          <path d="M120 140C96 100 84 52 92 14C114 36 140 80 160 116Z" />
          <path d="M280 140C304 100 316 52 308 14C286 36 260 80 240 116Z" />
        </g>
        <path d="M96 56C110 52 124 56 132 64M104 88C118 84 134 88 142 98M304 56C290 52 276 56 268 64M296 88C282 84 266 88 258 98" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        {/* face */}
        <path d={face} fill={RED} />
        <path d="M284 130C320 170 330 240 306 300C290 336 256 356 224 360C286 316 306 230 284 130Z" fill={toneDense(u)} opacity="0.45" />
        <path d={face} fill="none" stroke={INK} strokeWidth="6.5" />
        {/* wild hair */}
        <path
          d="M78 168C66 120 100 70 140 66C130 40 168 22 188 44C196 18 238 18 246 46C270 26 306 46 296 72C334 84 346 132 324 168C312 150 300 156 290 140C280 158 264 146 256 156C244 140 230 156 220 142C210 158 194 144 184 156C176 142 160 156 150 142C140 158 124 146 116 158C106 144 90 158 78 168Z"
          fill={INK}
          filter={brush(u)}
        />
        {/* brows */}
        <path d="M100 186L180 206L176 226L96 204ZM300 186L220 206L224 226L304 204Z" fill={INK} />
        {/* eyes */}
        <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "200px 236px" }}>
          <ellipse cx="146" cy="238" rx="30" ry="22" fill={PAPER} stroke={INK} strokeWidth="5" />
          <ellipse cx="254" cy="238" rx="30" ry="22" fill={PAPER} stroke={INK} strokeWidth="5" />
          <circle cx="152" cy="240" r="12" fill={INK} />
          <circle cx="248" cy="240" r="12" fill={INK} />
          <circle cx="148" cy="235" r="4" fill={PAPER} />
          <circle cx="244" cy="235" r="4" fill={PAPER} />
        </g>
        {/* nose */}
        <path d="M168 270C170 252 230 252 232 270C232 286 214 292 200 292C186 292 168 286 168 270Z" fill={RED} stroke={INK} strokeWidth="5" />
        <ellipse cx="186" cy="278" rx="6" ry="4" fill={INK} />
        <ellipse cx="214" cy="278" rx="6" ry="4" fill={INK} />
        {/* grin + fangs */}
        <path d="M110 300C150 330 250 330 290 300C282 344 240 352 200 352C160 352 118 344 110 300Z" fill={INK} />
        <path d="M120 304C160 322 240 322 280 304V316C240 332 160 332 120 316Z" fill={PAPER} stroke={INK} strokeWidth="3" />
        <path d="M150 316V328M175 320V332M200 321V333M225 320V332M250 316V328" stroke={INK} strokeWidth="2.5" />
        <path d="M136 312L146 282L156 318ZM264 312L254 282L244 318Z" fill={PAPER} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        {/* cheek lines */}
        <path d="M92 250C96 270 106 284 118 292M308 250C304 270 294 284 282 292" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M100 120C110 108 126 104 140 108" stroke={tone(u)} strokeWidth="1" fill="none" />
      </g>
    </svg>
  );
}

import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, tone, toneDense } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Bellytap — a tanuki who drums the mountain mist into being. */
export default function BellytapArt({ className = "", animated = true, title = "Bellytap" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const head = "M200 92C262 92 300 128 300 172C300 214 262 240 200 240C138 240 100 214 100 172C100 128 138 92 200 92Z";
  const bodyD = "M200 214C276 214 322 262 322 306C322 340 280 356 200 356C120 356 78 340 78 306C78 262 124 214 200 214Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <ellipse cx="200" cy="362" rx="132" ry="12" fill={tone(u)} />
      {/* drum beats */}
      <g stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none">
        <path className="a-glow" d="M40 250q-12 18 0 36M24 240q-18 28 0 56" />
        <path className="a-glow d3" d="M360 250q12 18 0 36M376 240q18 28 0 56" />
      </g>
      <g filter={rough(u)}>
        {/* tail */}
        <g className="a-sway" style={{ transformBox: "view-box", transformOrigin: "300px 330px", animationDuration: "3.6s" }}>
          <path d="M296 330C340 320 366 284 356 246C352 232 340 226 330 232C340 262 326 292 296 306Z" fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M340 248C346 256 348 266 346 274L322 290C328 278 330 264 330 250ZM352 296C344 304 334 312 322 318L306 320C320 310 330 300 336 290Z" fill={INK} />
        </g>
        <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "200px 356px" }}>
          <path d={bodyD} fill={tone(u)} stroke={INK} strokeWidth="6" />
          <ellipse cx="200" cy="300" rx="78" ry="52" fill={PAPER} stroke={INK} strokeWidth="5" />
          <path d="M150 284C170 270 230 270 250 284" stroke={INK} strokeWidth="2.5" fill="none" />
          <path d="M120 344C112 356 128 362 150 360L166 346ZM280 344C288 356 272 362 250 360L234 346Z" fill={INK} />
          {/* drumming paws */}
          <g className="a-wiggle" style={{ transformBox: "view-box", transformOrigin: "110px 270px", animationDuration: "0.6s" }}>
            <ellipse cx="120" cy="282" rx="22" ry="20" fill={INK} />
          </g>
          <g className="a-wiggle d2" style={{ transformBox: "view-box", transformOrigin: "290px 270px", animationDuration: "0.6s" }}>
            <ellipse cx="280" cy="282" rx="22" ry="20" fill={INK} />
          </g>
        </g>
        <g className="a-bob">
          <path d="M118 120C104 86 112 60 128 50C150 62 162 88 162 108ZM282 120C296 86 288 60 272 50C250 62 238 88 238 108Z" fill={tone(u)} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M128 64C138 74 146 88 148 100L130 108C124 94 124 78 128 64ZM272 64C262 74 254 88 252 100L270 108C276 94 276 78 272 64Z" fill={INK} />
          <path d={head} fill={tone(u)} />
          <path d={head} fill="none" stroke={INK} strokeWidth="6" />
          <path d="M112 172C116 146 140 132 162 140C176 146 180 166 172 182C162 200 128 200 114 186ZM288 172C284 146 260 132 238 140C224 146 220 166 228 182C238 200 272 200 286 186Z" fill={toneDense(u)} stroke={INK} strokeWidth="3" />
          <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "200px 166px" }}>
            <circle cx="150" cy="166" r="13" fill={INK} />
            <circle cx="250" cy="166" r="13" fill={INK} />
            <circle cx="146" cy="161" r="4.5" fill={PAPER} />
            <circle cx="246" cy="161" r="4.5" fill={PAPER} />
          </g>
          <path d="M168 200C172 186 186 180 200 180C214 180 228 186 232 200C226 222 174 222 168 200Z" fill={PAPER} stroke={INK} strokeWidth="4" />
          <path d="M190 194C190 188 210 188 210 194C210 200 204 204 200 204C196 204 190 200 190 194Z" fill={INK} />
          <path d="M200 204V210M200 210Q192 216 186 212M200 210Q208 216 214 212" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* leaf */}
          <g className="a-sway" style={{ transformBox: "view-box", transformOrigin: "214px 104px" }}>
            <path d="M214 104C200 80 206 52 232 38C252 58 248 88 214 104Z" fill={RED} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
            <path d="M214 104C222 84 228 66 232 44" stroke={INK} strokeWidth="2.5" fill="none" />
          </g>
        </g>
      </g>
    </svg>
  );
}

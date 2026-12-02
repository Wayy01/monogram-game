import { useId } from "react";

import { hatch, INK, InkDefs, PAPER, RED, rough, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Puddlehop — a polite kappa balancing the water dish on its head. */
export default function PuddlehopArt({ className = "", animated = true, title = "Puddlehop" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const head = "M200 96C266 96 306 136 306 182C306 228 260 254 200 254C140 254 94 228 94 182C94 136 134 96 200 96Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <ellipse cx="200" cy="362" rx="120" ry="12" fill={tone(u)} />
      <g fill={PAPER} stroke={INK} strokeWidth="2.5">
        <circle className="a-drift" cx="84" cy="150" r="7" />
        <circle className="a-drift d3" cx="320" cy="120" r="5" />
        <circle className="a-drift d5" cx="340" cy="210" r="6" />
      </g>
      <g filter={rough(u)}>
        <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "200px 356px" }}>
          {/* shell */}
          <path d="M120 266C130 236 270 236 280 266C292 304 270 346 200 348C130 346 108 304 120 266Z" fill={hatch(u)} stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M146 262C170 250 230 250 254 262C262 296 250 330 200 332C150 330 138 296 146 262Z" fill={PAPER} stroke={INK} strokeWidth="4" />
          <path d="M150 290H250M156 314H244M200 262V330" stroke={INK} strokeWidth="2.5" />
          <path d="M150 340C142 356 160 362 178 358L182 342ZM250 340C258 356 240 362 222 358L218 342Z" fill={INK} />
          {/* hands holding a cucumber */}
          <path d="M100 280C110 262 140 258 150 270" stroke={INK} strokeWidth="18" strokeLinecap="round" fill="none" />
          <path d="M300 280C290 262 260 258 250 270" stroke={INK} strokeWidth="18" strokeLinecap="round" fill="none" />
          <path d="M96 290C120 300 160 302 190 296C200 294 202 284 192 282C160 286 124 284 100 276Z" fill={toneLight(u)} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M112 286h8M134 290h8M156 291h8" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        </g>
        <g className="a-bob">
          <path d={head} fill={tone(u)} />
          <path d={head} fill="none" stroke={INK} strokeWidth="6" />
          {/* hair fringe */}
          <path d="M104 160C100 110 140 82 200 82C260 82 300 110 296 160C284 146 276 156 268 140C258 156 248 142 240 154C230 138 220 154 210 140C200 156 188 140 180 154C170 140 160 156 152 142C144 156 134 144 126 158C118 146 110 160 104 160Z" fill={INK} />
          {/* dish */}
          <g className="a-wiggle" style={{ transformBox: "view-box", transformOrigin: "200px 92px", animationDuration: "3s" }}>
            <ellipse cx="200" cy="86" rx="62" ry="20" fill={PAPER} stroke={INK} strokeWidth="5" />
            <ellipse cx="200" cy="84" rx="44" ry="11" fill={toneLight(u)} stroke={INK} strokeWidth="2.5" />
            <path d="M176 82q8-4 16 0M210 86q8-4 16 0" stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
          <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "200px 186px" }}>
            <circle cx="156" cy="186" r="24" fill={PAPER} stroke={INK} strokeWidth="4.5" />
            <circle cx="244" cy="186" r="24" fill={PAPER} stroke={INK} strokeWidth="4.5" />
            <circle cx="160" cy="190" r="11" fill={INK} />
            <circle cx="240" cy="190" r="11" fill={INK} />
            <circle cx="156" cy="185" r="3.5" fill={PAPER} />
            <circle cx="236" cy="185" r="3.5" fill={PAPER} />
          </g>
          <path d="M170 222C178 210 222 210 230 222C224 240 176 240 170 222Z" fill={RED} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M172 224H228" stroke={INK} strokeWidth="2.5" />
        </g>
      </g>
    </svg>
  );
}

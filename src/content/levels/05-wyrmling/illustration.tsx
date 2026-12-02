import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, Sparkle, tone, toneDense } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Wyrmling — a star-hatched baby dragon clutching its favourite shiny button. */
export default function WyrmlingArt({ className = "", animated = true, title = "Wyrmling" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const wingD = "M150 214C120 168 84 132 34 120C46 140 50 156 46 170C62 168 74 176 78 190C92 186 104 194 106 208C120 204 136 210 146 230Z";
  const wing = (side: "l" | "r") => (
    <g transform={side === "r" ? "translate(400 0) scale(-1 1)" : undefined}>
      <g transform="translate(-10 34) rotate(-6 152 220)">
        <g className="a-flap" style={{ transformBox: "view-box", transformOrigin: "152px 220px", animationDuration: "1.8s" }}>
          <path d={wingD} fill={toneDense(u)} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M150 214C112 172 76 142 34 120M150 214C118 190 80 176 46 170M150 214C126 200 100 194 78 190" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
  const head = "M200 84C262 84 296 120 294 166C292 206 262 236 200 238C138 236 108 206 106 166C104 120 138 84 200 84Z";
  const bodyD = "M152 222C126 250 120 308 136 336C156 352 244 352 264 336C280 308 274 250 248 222Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <ellipse cx="200" cy="360" rx="118" ry="13" fill={tone(u)} />
      <Sparkle x={56} y={72} r={11} />
      <Sparkle x={346} y={64} r={10} className="a-twinkle d2" />
      <Sparkle x={352} y={290} r={7} className="a-twinkle d4" />
      <g className="a-bob" style={{ animationDuration: "3.2s" }} filter={rough(u)}>
        {wing("l")}
        {wing("r")}
        <g className="a-wiggle" style={{ transformBox: "view-box", transformOrigin: "250px 330px", animationDuration: "3s" }}>
          <path d="M248 318C290 330 322 330 334 306C342 290 332 274 318 276C326 290 318 304 296 306C278 308 262 300 250 296Z" fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M318 276L340 262L334 286L350 292L328 296Z" fill={INK} />
        </g>
        <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "200px 350px" }}>
          <path d={bodyD} fill={PAPER} />
          <path d="M248 224C272 252 280 300 264 336C256 342 246 346 236 348C258 310 262 262 244 226Z" fill={tone(u)} />
          <path d={bodyD} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M170 236C160 270 162 314 176 338C190 346 210 346 224 338C238 314 240 270 230 236C214 244 186 244 170 236Z" fill={PAPER} stroke={INK} strokeWidth="4" />
          <path d="M172 262Q200 270 228 262M170 288Q200 296 230 288M174 314Q200 322 226 314" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M140 330C132 346 146 356 168 354C180 352 184 342 178 330ZM260 330C268 346 254 356 232 354C220 352 216 342 222 330Z" fill={INK} />
          <circle cx="200" cy="282" r="23" fill={RED} stroke={INK} strokeWidth="4" />
          <g fill={INK}>
            <circle cx="194" cy="276" r="3" />
            <circle cx="206" cy="276" r="3" />
            <circle cx="194" cy="288" r="3" />
            <circle cx="206" cy="288" r="3" />
          </g>
          <path d="M156 256C150 276 160 292 180 290C186 288 184 280 178 278C168 276 166 266 168 258ZM244 256C250 276 240 292 220 290C214 288 216 280 222 278C232 276 234 266 232 258Z" fill={PAPER} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        </g>
        <path d="M150 104C134 84 128 58 136 34C150 56 164 72 176 90ZM250 104C266 84 272 58 264 34C250 56 236 72 224 90Z" fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M142 74l10-2M140 60l10-3M258 74l-10-2M260 60l-10-3" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M186 86l14-22 14 22ZM166 94l6-16 12 12ZM234 94l-6-16-12 12Z" fill={INK} />
        <path d={head} fill={PAPER} />
        <path d="M262 100C290 124 296 170 276 204C256 226 236 234 214 236C252 214 276 180 276 140C276 124 270 110 262 100Z" fill={tone(u)} />
        <path d={head} fill="none" stroke={INK} strokeWidth="6" />
        <path d="M150 196C154 222 176 234 200 234C224 234 246 222 250 196" stroke={INK} strokeWidth="3" fill="none" />
        <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "200px 160px" }}>
          <ellipse cx="160" cy="160" rx="22" ry="25" fill={INK} />
          <ellipse cx="240" cy="160" rx="22" ry="25" fill={INK} />
          <circle cx="151" cy="149" r="8" fill={PAPER} />
          <circle cx="231" cy="149" r="8" fill={PAPER} />
          <circle cx="168" cy="174" r="3" fill={PAPER} />
          <circle cx="248" cy="174" r="3" fill={PAPER} />
        </g>
        <ellipse cx="186" cy="204" rx="4" ry="3" fill={INK} />
        <ellipse cx="214" cy="204" rx="4" ry="3" fill={INK} />
        <path d="M176 218Q200 232 224 218" stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M212 222l4 9 4-11Z" fill={PAPER} stroke={INK} strokeWidth="2" />
      </g>
    </svg>
  );
}

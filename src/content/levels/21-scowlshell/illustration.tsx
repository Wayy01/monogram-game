import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, Sparkle, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Scowlshell — a heike crab with a stern samurai face on its shell and a shy heart underneath. */
export default function ScowlshellArt({ className = "", animated = true, title = "Scowlshell" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const shell = "M200 176C266 176 316 200 322 242C328 288 280 320 200 320C120 320 72 288 78 242C84 200 134 176 200 176Z";
  const claw = "M92 176C58 176 38 148 44 116C48 92 66 76 88 74L80 106L112 98C126 118 126 150 112 166C106 172 100 176 92 176Z";
  const legs = ["M124 262Q88 270 72 298L62 330", "M132 286Q102 300 94 324L90 344", "M146 302Q126 318 122 342"];
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <ellipse cx="200" cy="352" rx="136" ry="13" fill={tone(u)} />
      <Sparkle x={344} y={92} r={10} className="a-twinkle d2" />
      <Sparkle x={52} y={210} r={7} className="a-twinkle d4" />
      <g className="a-bob" filter={rough(u)}>
        {/* legs, both sides: an ink tube with a paper core */}
        {[false, true].map((flip) => (
          <g key={String(flip)} transform={flip ? "translate(400 0) scale(-1 1)" : undefined}>
            {legs.map((d) => (
              <g key={d}>
                <path d={d} fill="none" stroke={INK} strokeWidth="17" strokeLinecap="round" />
                <path d={d} fill="none" stroke={PAPER} strokeWidth="8" strokeLinecap="round" />
              </g>
            ))}
          </g>
        ))}
        {/* arms and raised red claws */}
        {[false, true].map((flip) => (
          <g key={`c${flip}`} transform={flip ? "translate(400 0) scale(-1 1)" : undefined}>
            <g className={`a-wiggle ${flip ? "d3" : ""}`} style={{ transformBox: "view-box", transformOrigin: "128px 214px" }}>
              <path d="M132 214Q102 200 96 170" fill="none" stroke={INK} strokeWidth="18" strokeLinecap="round" />
              <path d="M132 214Q102 200 96 170" fill="none" stroke={PAPER} strokeWidth="9" strokeLinecap="round" />
              <path d={claw} fill={RED} stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
              <path d="M58 128C60 110 70 98 82 94" fill="none" stroke={PAPER} strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>
        ))}
        {/* eye stalks */}
        <path d="M170 180L160 140M230 180L240 140" stroke={INK} strokeWidth="6" strokeLinecap="round" />
        <circle cx="158" cy="132" r="10" fill={INK} />
        <circle cx="242" cy="132" r="10" fill={INK} />
        <circle cx="155" cy="129" r="3" fill={PAPER} />
        <circle cx="239" cy="129" r="3" fill={PAPER} />
        <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "200px 320px" }}>
          <path d={shell} fill={PAPER} />
          <path d="M300 224C316 262 300 300 250 314C292 292 306 262 296 226Z" fill={tone(u)} />
          <path d="M110 198C130 184 162 178 200 178C238 178 270 184 290 198C262 194 232 192 200 192C168 192 138 194 110 198Z" fill={toneLight(u)} />
          <path d={shell} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          {/* the samurai scowl: heavy brows, a pout and a proud moustache */}
          <path d="M136 214L182 230M264 214L218 230" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "200px 250px" }}>
            <ellipse cx="164" cy="252" rx="14" ry="16" fill={INK} />
            <ellipse cx="236" cy="252" rx="14" ry="16" fill={INK} />
            <circle cx="159" cy="245" r="5" fill={PAPER} />
            <circle cx="231" cy="245" r="5" fill={PAPER} />
          </g>
          <path d="M184 276Q168 268 156 280M216 276Q232 268 244 280" stroke={INK} strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <path d="M184 296Q200 286 216 296" stroke={INK} strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <g stroke={RED} strokeWidth="3" strokeLinecap="round">
            <path d="M124 270l7-9M134 272l7-9" />
            <path d="M262 270l7-9M272 272l7-9" />
          </g>
        </g>
      </g>
    </svg>
  );
}

import { useId } from "react";

import { brush, INK, InkDefs, PAPER, RED, rough, Sparkle, tone } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Lanternmaw — a lonely deep-sea anglerfish with a red lantern and far too many teeth. */
export default function LanternmawArt({ className = "", animated = true, title = "Lanternmaw" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const body = "M222 126C302 126 348 182 342 244C336 302 288 336 218 336C146 336 98 298 96 240C94 180 142 126 222 126Z";
  const teeth = "M112 248L124 266L136 256L148 278L162 266L176 286L190 274L204 290L218 276L232 288L244 272L258 280L270 262L282 266L292 252";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <ellipse cx="220" cy="356" rx="120" ry="12" fill={tone(u)} />
      <g fill="none" stroke={INK} strokeWidth="3">
        <circle className="a-drift" cx="58" cy="236" r="7" />
        <circle className="a-drift d3" cx="72" cy="282" r="4.5" />
      </g>
      <Sparkle x={340} y={78} r={9} className="a-twinkle d2" />
      <Sparkle x={300} y={46} r={6} className="a-twinkle d4" />
      <g className="a-bob" filter={rough(u)}>
        {/* tail and back spines */}
        <path className="a-sway" style={{ transformBox: "view-box", transformOrigin: "336px 240px" }} d="M332 236L372 196L366 240L376 290L332 258Z" fill={INK} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M214 130L224 104L238 128M250 134L264 110L274 140M282 150L298 132L302 162" fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        {/* the lure: a stalk arching forward to a red paper lantern */}
        <g className="a-sway-r" style={{ transformBox: "view-box", transformOrigin: "208px 132px" }}>
          <path d="M208 132C196 76 150 58 116 58" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          {/* glow rays */}
          <path className="a-glow" d="M58 98H44M152 98H166M72 64L62 54M138 64L148 54M72 134L62 144M138 134L148 144" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          {/* a little chōchin: black caps, red paper, curved ribs, a tassel */}
          <path d="M90 58H120L127 72H83Z" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M105 70C133 70 142 86 142 99C142 113 133 128 105 128C77 128 68 113 68 99C68 86 77 70 105 70Z" fill={RED} stroke={INK} strokeWidth="5" />
          <path d="M73 85Q105 94 137 85M69 99Q105 108 141 99M73 113Q105 122 137 113" fill="none" stroke={INK} strokeWidth="2.5" />
          <path d="M84 126H126L120 139H90Z" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M105 139V154" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path className="a-glow" d="M84 92C86 84 90 80 96 78" fill="none" stroke={PAPER} strokeWidth="4" strokeLinecap="round" />
        </g>
        <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "220px 336px" }}>
          <path d={body} fill={INK} filter={brush(u)} />
          <path d={body} fill="none" stroke={INK} strokeWidth="6" />
          {/* the big, well-meaning grin */}
          <path d="M108 240C140 290 236 300 296 252" fill="none" stroke={PAPER} strokeWidth="6" strokeLinecap="round" />
          <path d={teeth} fill="none" stroke={PAPER} strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" />
          {/* eyes: paper on black */}
          <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "200px 188px" }}>
            <circle cx="234" cy="186" r="28" fill={PAPER} stroke={INK} strokeWidth="4" />
            <circle cx="166" cy="194" r="17" fill={PAPER} stroke={INK} strokeWidth="4" />
            <circle cx="228" cy="190" r="15" fill={INK} />
            <circle cx="162" cy="197" r="9" fill={INK} />
            <circle cx="223" cy="184" r="5" fill={PAPER} />
            <circle cx="159" cy="193" r="3" fill={PAPER} />
          </g>
        </g>
      </g>
    </svg>
  );
}

import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, Sparkle, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Sproutling — a round seed-sprite with a mossy cap and two sleepy leaves. */
export default function SproutlingArt({ className = "", animated = true, title = "Sproutling" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const body = "M200 160C272 160 312 206 312 262C312 318 264 348 200 348C136 348 88 318 88 262C88 206 128 160 200 160Z";
  const moss = "M98 226C104 186 146 160 200 160C254 160 296 186 302 226C292 218 284 232 272 220C262 232 250 220 240 230C228 218 218 232 206 222C196 234 184 220 174 230C164 218 152 232 142 222C130 232 120 218 110 228C104 220 100 230 98 226Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <ellipse cx="200" cy="356" rx="112" ry="13" fill={tone(u)} />
      <g fill={INK}>
        <Sparkle x={76} y={150} r={11} />
        <Sparkle x={330} y={128} r={9} className="a-twinkle d2" />
        <Sparkle x={334} y={250} r={7} className="a-twinkle d4" />
      </g>
      <g className="a-bob" filter={rough(u)}>
        {/* sprout */}
        <g className="a-sway" style={{ transformBox: "view-box", transformOrigin: "200px 168px" }}>
          <path d="M200 168C196 146 206 128 202 104" stroke={INK} strokeWidth="7" fill="none" strokeLinecap="round" />
          <path d="M202 108C176 70 120 66 96 86C116 122 172 128 202 108Z" fill={toneLight(u)} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M200 106C168 96 136 90 110 88" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M204 106C226 60 288 50 314 70C298 108 240 124 204 106Z" fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M206 104C236 88 270 76 300 72" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M250 100C262 96 280 90 296 80C290 96 270 108 250 100Z" fill={tone(u)} />
        </g>

        <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "200px 345px" }}>
          {/* feet & arms */}
          <ellipse cx="160" cy="342" rx="26" ry="13" fill={INK} />
          <ellipse cx="240" cy="342" rx="26" ry="13" fill={INK} />
          <ellipse cx="96" cy="270" rx="18" ry="12" fill={PAPER} stroke={INK} strokeWidth="4.5" transform="rotate(-30 96 270)" />
          <ellipse cx="304" cy="270" rx="18" ry="12" fill={PAPER} stroke={INK} strokeWidth="4.5" transform="rotate(30 304 270)" />
          {/* body */}
          <path d={body} fill={PAPER} />
          <path d="M300 240C310 300 280 340 220 346C266 330 292 300 290 250Z" fill={tone(u)} />
          <path d={moss} fill={INK} />
          <path d="M140 186C160 176 186 172 204 172" stroke={PAPER} strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.9" />
          <path d={body} fill="none" stroke={INK} strokeWidth="6" />
          <circle cx="264" cy="186" r="6" fill={RED} />
          {/* face */}
          <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "200px 266px" }}>
            <ellipse cx="160" cy="266" rx="15" ry="20" fill={INK} />
            <ellipse cx="240" cy="266" rx="15" ry="20" fill={INK} />
            <circle cx="154" cy="257" r="6" fill={PAPER} />
            <circle cx="234" cy="257" r="6" fill={PAPER} />
            <circle cx="165" cy="276" r="2.5" fill={PAPER} />
            <circle cx="245" cy="276" r="2.5" fill={PAPER} />
          </g>
          <g stroke={RED} strokeWidth="3" strokeLinecap="round">
            <path d="M120 290l8-10M130 292l8-10M140 294l8-10" />
            <path d="M252 290l8-10M262 292l8-10M272 294l8-10" />
          </g>
          <path d="M186 296Q200 310 214 296" stroke={INK} strokeWidth="4.5" fill="none" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

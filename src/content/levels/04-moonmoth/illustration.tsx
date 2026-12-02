import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, Sparkle, tone, toneLight } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Moonmoth — a fuzzy lantern-moth whose wings hold slivers of old moons. */
export default function MoonmothArt({ className = "", animated = true, title = "Moonmoth" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const fore = "M188 170C150 120 92 64 44 78C18 88 22 140 40 176C56 210 112 228 186 212Z";
  const hind = "M190 216C150 222 104 246 92 282C84 310 112 332 140 320C168 306 186 268 194 236Z";
  const wing = (side: "l" | "r") => (
    <g transform={side === "r" ? "translate(400 0) scale(-1 1)" : undefined}>
      <g className="a-flap" style={{ transformBox: "view-box", transformOrigin: "192px 200px" }}>
        <path d={hind} fill={toneLight(u)} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M190 228C160 242 128 266 116 296" stroke={INK} strokeWidth="2.5" fill="none" />
        <circle cx="132" cy="296" r="10" fill={PAPER} stroke={INK} strokeWidth="3" />
        <path d={fore} fill={PAPER} />
        <path d="M44 80C30 96 30 140 44 172C62 204 110 218 160 214C110 196 70 160 60 118C56 102 52 90 44 80Z" fill={tone(u)} />
        <path d={fore} fill="none" stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
        <path d="M186 182C150 162 110 130 64 104M186 198C140 190 96 176 48 150" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M84 116A26 26 0 1 0 122 152A20 20 0 1 1 84 116Z" fill={side === "l" ? RED : INK} stroke={INK} strokeWidth="3" />
      </g>
    </g>
  );
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <ellipse cx="200" cy="366" rx="90" ry="11" fill={tone(u)} />
      <Sparkle x={70} y={300} r={8} />
      <Sparkle x={334} y={318} r={7} className="a-twinkle d2" />
      <Sparkle x={312} y={56} r={9} className="a-twinkle d4" />
      <Sparkle x={352} y={202} r={6} className="a-twinkle d3" />
      <g className="a-bob" style={{ animationDuration: "4.4s" }} filter={rough(u)}>
        {wing("l")}
        {wing("r")}
        <g stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none">
          <path d="M188 128C176 96 156 74 128 62" />
          <path d="M212 128C224 96 244 74 272 62" />
          <g strokeWidth="2.2">
            <path d="M176 102l-11 2M168 90l-11 0M158 80l-10-3M146 71l-9-5M176 102l-2-11M168 90l-3-10M158 80l-4-9" />
            <path d="M224 102l11 2M232 90l11 0M242 80l10-3M254 71l9-5M224 102l2-11M232 90l3-10M242 80l4-9" />
          </g>
        </g>
        <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "200px 300px" }}>
          <path d="M200 196C226 196 232 240 228 270C224 300 212 318 200 318C188 318 176 300 172 270C168 240 174 196 200 196Z" fill={PAPER} stroke={INK} strokeWidth="5" />
          <path d="M178 240Q200 248 222 240M176 262Q200 270 224 262M180 284Q200 292 220 284" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M156 186C164 172 176 178 180 170C188 180 196 168 200 176C204 168 212 180 220 170C224 178 236 172 244 186C236 204 222 212 200 212C178 212 164 204 156 186Z" fill={PAPER} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <circle cx="200" cy="150" r="40" fill={PAPER} />
          <path d="M226 120C246 140 244 170 220 184C238 160 238 140 226 120Z" fill={tone(u)} />
          <path d="M160 150C160 128 178 110 200 110C222 110 240 128 240 150C240 172 222 190 200 190C178 190 160 172 160 150Z" fill="none" stroke={INK} strokeWidth="5" />
          <path d="M172 126l-7-5M186 116l-3-7M214 116l3-7M228 126l7-5" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "200px 152px" }}>
            <ellipse cx="182" cy="152" rx="12" ry="15" fill={INK} />
            <ellipse cx="218" cy="152" rx="12" ry="15" fill={INK} />
            <circle cx="177" cy="145" r="4.5" fill={PAPER} />
            <circle cx="213" cy="145" r="4.5" fill={PAPER} />
          </g>
          <path d="M194 172Q200 178 206 172" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M184 212l-14 22M216 212l14 22" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

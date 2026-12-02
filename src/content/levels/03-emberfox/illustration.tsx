import { useId } from "react";

import { INK, InkDefs, PAPER, RED, rough, Sparkle, tone, toneDense } from "../../ink";
import type { IllustrationProps } from "../../types";

/** Emberfox — a fox kit with a hearth-coal burning in its tail. */
export default function EmberfoxArt({ className = "", animated = true, title = "Emberfox" }: IllustrationProps) {
  const id = useId();
  const u = (n: string) => `${id}-${n}`;
  const head = "M200 100C258 100 300 128 304 176C306 196 296 206 282 212C262 236 232 248 200 250C168 248 138 236 118 212C104 206 94 196 96 176C100 128 142 100 200 100Z";
  const bodyP = "M150 220C120 250 112 310 128 340C150 352 250 352 272 340C288 310 280 250 250 220Z";
  const tail = "M240 336C300 340 352 300 352 236C352 190 330 160 306 150C318 186 312 220 290 250C270 280 248 296 226 306Z";
  return (
    <svg viewBox="0 0 400 400" className={`art ${className}`} data-still={animated ? undefined : ""} role="img" aria-label={title}>
      <defs>
        <InkDefs u={u} />
      </defs>
      <ellipse cx="200" cy="356" rx="126" ry="13" fill={tone(u)} />
      <g fill={RED}>
        <circle className="a-drift" cx="300" cy="120" r="4" />
        <circle className="a-drift d2" cx="332" cy="150" r="3" />
        <circle className="a-drift d4" cx="286" cy="90" r="2.5" />
      </g>
      <Sparkle x={62} y={110} r={10} />
      <g className="a-bob" filter={rough(u)}>
        <g className="a-sway" style={{ transformBox: "view-box", transformOrigin: "250px 330px", animationDuration: "4.5s" }}>
          <path d={tail} fill={PAPER} />
          <path d="M226 306C260 290 300 260 320 210C330 250 316 300 260 330C250 334 240 336 230 334Z" fill={tone(u)} />
          <path d={tail} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M300 214C316 228 322 248 320 268M282 248C292 260 296 276 294 290" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <g className="a-flicker" style={{ transformBox: "view-box", transformOrigin: "318px 168px" }}>
            <path d="M316 174C288 162 288 128 304 102C306 120 314 126 318 128C314 106 322 88 342 76C338 100 354 118 350 142C348 162 334 176 316 174Z" fill={RED} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
            <path d="M318 166C306 158 306 142 312 130C316 140 324 140 326 132C334 146 334 162 318 166Z" fill={PAPER} stroke={INK} strokeWidth="3" />
          </g>
        </g>
        <g className="a-breathe" style={{ transformBox: "view-box", transformOrigin: "200px 350px" }}>
          <path d={bodyP} fill={PAPER} />
          <path d="M250 222C278 254 286 300 272 340C262 346 250 348 236 348C258 310 262 262 244 224Z" fill={tone(u)} />
          <path d={bodyP} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M168 228C160 264 170 300 200 316C230 300 240 264 232 228" stroke={INK} strokeWidth="3.5" fill="none" />
          <path d="M184 270q8 6 16 0q8 6 16 0" stroke={INK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M160 292C156 316 156 334 160 346L186 346C188 330 188 306 184 292M240 292C244 316 244 334 240 346L214 346C212 330 212 306 216 292" fill={PAPER} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M159 332C159 342 162 349 173 350C182 350 187 344 186 332ZM241 332C241 342 238 349 227 350C218 350 213 344 214 332Z" fill={INK} />
        </g>
        {/* head */}
        <g className="a-wiggle d2" style={{ transformBox: "view-box", transformOrigin: "142px 128px", animationDuration: "5s" }}>
          <path d="M118 140C104 104 106 62 116 40C140 58 162 86 172 116Z" fill={PAPER} stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
          <path d="M127 126C120 102 120 78 123 63C137 78 148 96 154 113Z" fill={toneDense(u)} />
        </g>
        <g className="a-wiggle d4" style={{ transformBox: "view-box", transformOrigin: "258px 128px", animationDuration: "5s" }}>
          <path d="M282 140C296 104 294 62 284 40C260 58 238 86 228 116Z" fill={PAPER} stroke={INK} strokeWidth="5.5" strokeLinejoin="round" />
          <path d="M273 126C280 102 280 78 277 63C263 78 252 96 246 113Z" fill={toneDense(u)} />
        </g>
        <path d={head} fill={PAPER} />
        <path d="M120 120C140 104 170 100 200 100C230 100 262 106 284 122C292 146 290 164 280 176C262 170 248 156 240 140C222 150 178 150 160 140C152 156 138 170 120 176C110 162 110 140 120 120Z" fill={tone(u)} />
        <path d={head} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
        <path d="M96 178L78 192L106 196M304 178L322 192L294 196" fill={PAPER} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M200 112C192 124 190 134 200 146C210 134 208 124 200 112Z" fill={RED} stroke={INK} strokeWidth="3" />
        <g className="a-blink" style={{ transformBox: "view-box", transformOrigin: "200px 176px" }}>
          <ellipse cx="158" cy="176" rx="17" ry="20" fill={INK} />
          <ellipse cx="242" cy="176" rx="17" ry="20" fill={INK} />
          <circle cx="151" cy="167" r="6" fill={PAPER} />
          <circle cx="235" cy="167" r="6" fill={PAPER} />
          <circle cx="164" cy="186" r="2.5" fill={PAPER} />
          <circle cx="248" cy="186" r="2.5" fill={PAPER} />
        </g>
        <path d="M136 156L176 162M264 156L224 162" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <path d="M188 206C188 199 212 199 212 206C212 213 204 218 200 218C196 218 188 213 188 206Z" fill={INK} />
        <path d="M200 218V226M200 226Q190 234 182 228M200 226Q210 234 218 228" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      </g>
    </svg>
  );
}

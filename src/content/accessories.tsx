import type { AccessoryId } from "./bonds";
import { INK, PAPER, RED } from "./ink";

/**
 * Where an accessory sits on each familiar, in illustration units (400×400):
 * roughly the top of the head, a little to one side, like a hair bow.
 */
export const ACCESSORY_ANCHORS: Record<string, { x: number; y: number; rotate: number; scale?: number }> = {
  sproutling: { x: 262, y: 168, rotate: 18 },
  puffcap: { x: 282, y: 86, rotate: 22 },
  emberfox: { x: 252, y: 100, rotate: 18 },
  moonmoth: { x: 228, y: 136, rotate: 16, scale: 0.95 },
  wyrmling: { x: 250, y: 94, rotate: 16 },
  bellytap: { x: 154, y: 88, rotate: -20 },
  puddlehop: { x: 276, y: 114, rotate: 26 },
  paperwing: { x: 86, y: 136, rotate: -12, scale: 0.95 },
  inkkoi: { x: 238, y: 94, rotate: 30, scale: 1.05 },
  crowmask: { x: 172, y: 88, rotate: -18 },
  lampwick: { x: 138, y: 112, rotate: -20 },
  beckonpaw: { x: 264, y: 98, rotate: 18 },
  shishimaru: { x: 254, y: 60, rotate: 18 },
  hopbrella: { x: 242, y: 92, rotate: 24, scale: 1.05 },
  mochibun: { x: 234, y: 146, rotate: 14, scale: 1.05 },
  sumi: { x: 258, y: 70, rotate: 20 },
  grinhorn: { x: 270, y: 72, rotate: 18 },
  cinderplume: { x: 224, y: 110, rotate: 14, scale: 0.95 },
  twintail: { x: 196, y: 118, rotate: 18, scale: 1.1 },
  stormcoil: { x: 114, y: 68, rotate: -14, scale: 1.05 },
  scowlshell: { x: 278, y: 192, rotate: 18 },
  driftjelly: { x: 264, y: 102, rotate: 24 },
  lanternmaw: { x: 168, y: 142, rotate: -20 },
  kamemaru: { x: 86, y: 222, rotate: -16, scale: 1 },
  hollowhale: { x: 80, y: 212, rotate: -24 },
};

const stroke = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** The accessory drawn around (0, 0), about 56 units wide. */
function Shape({ id }: { id: AccessoryId }) {
  switch (id) {
    case "bow":
      return (
        <g>
          <path d="M-4 -2C-14 -22-34-22-30-4C-28 10-14 10-4 2Z" fill={RED} {...stroke} />
          <path d="M4 -2C14 -22 34 -22 30 -4C28 10 14 10 4 2Z" fill={RED} {...stroke} />
          <path d="M-6 4L-14 22M6 4L14 22" fill="none" {...stroke} />
          <rect x="-7" y="-7" width="14" height="13" rx="4" fill={RED} {...stroke} />
          <path d="M-24 -6C-20 -12-14 -12-10 -6" fill="none" stroke={PAPER} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case "flower":
      return (
        <g>
          {[0, 72, 144, 216, 288].map((a) => (
            <path key={a} d="M0 -3C-10 -12-10 -26 0 -27C10 -26 10 -12 0 -3Z" transform={`rotate(${a})`} fill={PAPER} {...stroke} strokeWidth={3.5} />
          ))}
          <circle r="6.5" fill={RED} {...stroke} strokeWidth={3} />
        </g>
      );
    case "crown":
      return (
        <g>
          <path d="M-26 12L-28 -14L-14 -2L0 -20L14 -2L28 -14L26 12Z" fill={PAPER} {...stroke} />
          <path d="M-25 4H25" stroke={INK} strokeWidth="3" />
          <circle cx="0" cy="-1" r="4.5" fill={RED} {...stroke} strokeWidth={2.5} />
          <circle cx="-28" cy="-16" r="3" fill={INK} />
          <circle cx="0" cy="-22" r="3" fill={INK} />
          <circle cx="28" cy="-16" r="3" fill={INK} />
        </g>
      );
  }
}

/** An accessory overlay sized to sit on top of a familiar's 400×400 illustration. */
export function AccessoryOverlay({ familiarId, accessory, className = "" }: { familiarId: string; accessory: AccessoryId; className?: string }) {
  const a = ACCESSORY_ANCHORS[familiarId];
  if (!a) return null;
  return (
    <svg viewBox="0 0 400 400" className={`pointer-events-none absolute inset-0 size-full ${className}`} aria-hidden="true">
      <g transform={`translate(${a.x} ${a.y}) rotate(${a.rotate}) scale(${(a.scale ?? 1.25) * 1})`}>
        <Shape id={accessory} />
      </g>
    </svg>
  );
}

export function AccessoryIcon({ accessory, size = 28 }: { accessory: AccessoryId; size?: number }) {
  return (
    <svg viewBox="-36 -36 72 72" width={size} height={size} aria-hidden="true">
      <Shape id={accessory} />
    </svg>
  );
}

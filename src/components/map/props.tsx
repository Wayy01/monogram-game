/**
 * Hand-inked scenery props for the world map. Each is drawn around (0,0) =
 * its ground contact point, roughly 40 units tall at scale 1. `fg` is the
 * ink colour and `bg` the paper colour, so props also work on inverted
 * (black) chapter pages. `toneFill` is a screentone pattern url.
 */

export type PropKind =
  | "pine"
  | "oak"
  | "bush"
  | "mushroom"
  | "grass"
  | "rock"
  | "peak"
  | "cloud"
  | "torii"
  | "lantern"
  | "bamboo"
  | "sakura"
  | "wave"
  | "kelp"
  | "swirl"
  | "boat"
  | "lighthouse"
  | "gull"
  | "buoy";

interface Ink {
  fg: string;
  bg: string;
  toneFill: string;
  red: string;
}

export function MapProp({ kind, x, y, s = 1, flip = false, ink }: { kind: PropKind; x: number; y: number; s?: number; flip?: boolean; ink: Ink }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${flip ? -s : s} ${s})`}>
      {draw(kind, ink)}
    </g>
  );
}

const sw = { strokeLinecap: "round", strokeLinejoin: "round" } as const;

function draw(kind: PropKind, { fg, bg, toneFill, red }: Ink) {
  switch (kind) {
    case "pine":
      return (
        <g {...sw}>
          <path d="M0 0 L0 -12" stroke={fg} strokeWidth="2.6" />
          <path d="M0 -46 L11 -30 L5 -30 L14 -18 L6 -18 L16 -8 L-16 -8 L-6 -18 L-14 -18 L-5 -30 L-11 -30 Z" fill={bg} stroke={fg} strokeWidth="2.2" />
          <path d="M0 -46 L11 -30 L5 -30 L14 -18 L6 -18 L16 -8 L2 -8 Z" fill={toneFill} />
        </g>
      );
    case "oak":
      return (
        <g {...sw} className="a-sway" style={{ animationDuration: "6s" }}>
          <path d="M-2 0 L-1 -16 L1 -16 L2 0" stroke={fg} strokeWidth="2.4" fill={fg} />
          <path d="M-14 -20 C -22 -22 -20 -36 -10 -36 C -8 -46 8 -46 10 -36 C 20 -36 22 -22 14 -20 C 8 -14 -8 -14 -14 -20 Z" fill={bg} stroke={fg} strokeWidth="2.2" />
          <path d="M14 -20 C 8 -14 -2 -14 -6 -18 C 6 -20 12 -26 14 -34 C 20 -32 21 -22 14 -20 Z" fill={toneFill} />
        </g>
      );
    case "bush":
      return (
        <g {...sw}>
          <path d="M-14 0 C -18 -8 -10 -14 -4 -11 C -2 -18 8 -17 9 -10 C 16 -12 18 -2 14 0 Z" fill={bg} stroke={fg} strokeWidth="2" />
          <path d="M14 0 C 18 -2 16 -12 9 -10 C 9 -6 6 -2 2 0 Z" fill={toneFill} />
        </g>
      );
    case "mushroom":
      return (
        <g {...sw}>
          <path d="M-2 0 L-1.5 -7 L1.5 -7 L2 0 Z" fill={bg} stroke={fg} strokeWidth="1.6" />
          <path d="M-8 -7 C -8 -15 8 -15 8 -7 Z" fill={red} stroke={fg} strokeWidth="1.8" />
          <circle cx="-2.5" cy="-10.5" r="1.3" fill={bg} />
          <path d="M7 0 L7.4 -4 L9 -4 L9.4 0" fill={bg} stroke={fg} strokeWidth="1.3" />
          <path d="M5 -4 C 5 -8 11.5 -8 11.5 -4 Z" fill={bg} stroke={fg} strokeWidth="1.4" />
        </g>
      );
    case "grass":
      return (
        <g {...sw} stroke={fg} strokeWidth="1.8" fill="none" className="a-sway">
          <path d="M-5 0 Q -6 -6 -9 -11" />
          <path d="M0 0 Q 0 -8 1 -14" />
          <path d="M5 0 Q 6 -5 10 -9" />
        </g>
      );
    case "rock":
      return (
        <g {...sw}>
          <path d="M-13 0 C -14 -7 -8 -13 -1 -12 C 7 -12 13 -7 13 0 Z" fill={bg} stroke={fg} strokeWidth="2.2" />
          <path d="M13 0 C 13 -7 7 -12 2 -12 C 6 -8 6 -3 4 0 Z" fill={toneFill} />
          <path d="M-6 -6 L-2 -8" stroke={fg} strokeWidth="1.4" />
        </g>
      );
    case "peak":
      return (
        <g {...sw}>
          <path d="M-30 0 L-8 -40 L2 -28 L8 -34 L30 0 Z" fill={bg} stroke={fg} strokeWidth="2.2" />
          <path d="M-8 -40 L2 -28 L8 -34 L30 0 L4 0 L-2 -26 Z" fill={toneFill} />
          <path d="M-8 -40 L-14 -29 L-8 -31 L-4 -26 L2 -28 Z" fill={bg} stroke={fg} strokeWidth="1.6" />
        </g>
      );
    case "cloud":
      return (
        <g {...sw} fill="none" stroke={fg} strokeWidth="2" className="a-bob">
          <path d="M-26 -18 C -26 -26 -16 -28 -12 -22 C -10 -32 6 -32 8 -22 C 14 -28 24 -24 22 -18 Z" fill={bg} />
          <path d="M-12 -22 C -12 -18 -8 -16 -4 -18" />
          <path d="M8 -22 C 8 -19 12 -17 14 -19" />
        </g>
      );
    case "torii":
      return (
        <g {...sw}>
          <path d="M-22 -38 C -8 -41 8 -41 22 -38 L 21 -34 C 8 -36 -8 -36 -21 -34 Z" fill={red} stroke={fg} strokeWidth="2" />
          <path d="M-17 -28 L17 -28" stroke={fg} strokeWidth="3.4" />
          <path d="M-13 -34 L-14 0 M13 -34 L14 0" stroke={red} strokeWidth="4.6" />
          <path d="M-13 -34 L-14 0 M13 -34 L14 0" stroke={fg} strokeWidth="1.2" />
          <path d="M-16 0 L-12 0 M12 0 L16 0" stroke={fg} strokeWidth="3" />
        </g>
      );
    case "lantern":
      return (
        <g {...sw}>
          <path d="M-7 0 L7 0 L4 -4 L-4 -4 Z M-2 -4 L-2 -14 L2 -14 L2 -4 Z" fill={bg} stroke={fg} strokeWidth="1.8" />
          <path d="M-8 -14 L8 -14 L6 -24 L-6 -24 Z" fill={bg} stroke={fg} strokeWidth="1.8" />
          <rect x="-3" y="-22" width="6" height="6" fill={red} className="a-glow" />
          <path d="M-11 -24 L11 -24 L0 -32 Z" fill={fg} stroke={fg} strokeWidth="1.8" />
        </g>
      );
    case "bamboo":
      return (
        <g {...sw} className="a-sway" style={{ animationDuration: "5s" }}>
          {[-5, 4].map((x, i) => (
            <g key={i}>
              <path d={`M${x} 0 L${x + 1} -${44 - i * 8}`} stroke={fg} strokeWidth="4.2" />
              <path d={`M${x} 0 L${x + 1} -${44 - i * 8}`} stroke={bg} strokeWidth="1.6" />
              {[12, 24, 36].filter((h) => h < 44 - i * 8).map((h) => (
                <path key={h} d={`M${x - 2.6} -${h} L${x + 3.4} -${h}`} stroke={fg} strokeWidth="1.8" />
              ))}
            </g>
          ))}
          <path d="M5 -30 Q 14 -34 20 -30 Q 12 -28 5 -30 Z M-4 -38 Q -14 -42 -19 -37 Q -11 -36 -4 -38 Z" fill={fg} />
        </g>
      );
    case "sakura":
      return (
        <g {...sw}>
          <path d="M0 0 C 0 -10 -2 -18 -8 -24 M-1 -14 C 4 -20 10 -22 14 -26" stroke={fg} strokeWidth="3" fill="none" />
          <path d="M-20 -26 C -24 -38 -8 -44 -2 -38 C 4 -46 22 -40 18 -28 C 24 -22 14 -16 6 -20 C 0 -14 -16 -16 -20 -26 Z" fill={bg} stroke={fg} strokeWidth="2" />
          {[
            [-12, -32],
            [4, -36],
            [12, -26],
            [-4, -24],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.4" fill={red} />
          ))}
        </g>
      );
    case "wave":
      return (
        <g {...sw} fill="none" stroke={fg} strokeWidth="2.2" className="a-bob">
          <path d="M-26 0 C -18 -4 -14 -14 -4 -16 C 6 -18 10 -10 6 -6 C 2 -3 -2 -8 2 -10" />
          <path d="M-4 0 C 4 -3 10 -9 18 -9 C 24 -9 26 -4 22 -2" />
          <path d="M-30 4 C -14 2 10 6 30 3" strokeWidth="1.6" />
        </g>
      );
    case "boat":
      // An origami paper boat riding the swell.
      return (
        <g {...sw} className="a-bob">
          <path d="M-19 -9 L19 -9 L12 0 L-12 0 Z" fill={bg} stroke={fg} strokeWidth="2" />
          <path d="M-10 -9 L0 -28 L10 -9 Z" fill={bg} stroke={fg} strokeWidth="2" />
          <path d="M0 -28 L10 -9 L0 -9 Z" fill={toneFill} />
          <path d="M0 -28 L0 -9 M-19 -9 L-8 -4" stroke={fg} strokeWidth="1.4" />
          <path d="M-24 2 C -12 0 12 4 24 1" fill="none" stroke={fg} strokeWidth="1.6" />
        </g>
      );
    case "lighthouse":
      return (
        <g {...sw}>
          <path d="M-14 0 C -8 -4 8 -4 14 0" fill={bg} stroke={fg} strokeWidth="2" />
          <path d="M-8 -2 L-5 -34 L5 -34 L8 -2 Z" fill={bg} stroke={fg} strokeWidth="2" />
          <path d="M-7.2 -11 L7.2 -11 L6.4 -19 L-6.4 -19 Z" fill={red} />
          <path d="M-5.8 -26 L5.8 -26" stroke={fg} strokeWidth="1.4" />
          <path d="M-7 -34 L7 -34" stroke={fg} strokeWidth="2.4" />
          <rect x="-5" y="-42" width="10" height="8" fill={bg} stroke={fg} strokeWidth="2" />
          <rect x="-2.5" y="-40.5" width="5" height="5" fill={red} className="a-glow" />
          <path d="M-7.5 -42 L0 -49 L7.5 -42 Z" fill={fg} stroke={fg} strokeWidth="1.6" />
          <path d="M7 -38 L24 -44 M7 -38 L24 -32" stroke={fg} strokeWidth="1.2" opacity="0.55" />
        </g>
      );
    case "gull":
      return (
        <g {...sw} fill="none" stroke={fg} strokeWidth="2" className="a-bob" style={{ animationDuration: "3.5s" }}>
          <path d="M-11 -30 C -7 -37 -2 -37 0 -31 C 2 -37 7 -37 11 -30" />
        </g>
      );
    case "buoy":
      return (
        <g {...sw} className="a-bob" style={{ animationDuration: "4s" }}>
          <path d="M-7 0 C -7 -11 7 -11 7 0 Z" fill={red} stroke={fg} strokeWidth="2" />
          <path d="M0 -9 L0 -19" stroke={fg} strokeWidth="2" />
          <circle cx="0" cy="-21" r="2.6" fill={bg} stroke={fg} strokeWidth="1.6" />
          <path d="M-13 1 C -4 -1 4 2 13 0" fill="none" stroke={fg} strokeWidth="1.4" />
        </g>
      );
    case "kelp":
      return (
        <g {...sw} fill="none" stroke={fg} strokeWidth="2.4" className="a-sway">
          <path d="M0 0 C -6 -10 6 -18 0 -28 C -5 -36 3 -42 1 -48" />
          <path d="M0 -14 C 6 -16 9 -20 8 -24 M0 -30 C -6 -31 -9 -35 -8 -38" strokeWidth="1.8" />
        </g>
      );
    case "swirl":
      return (
        <g {...sw} fill="none" stroke={fg} strokeWidth="2" className="a-spin" style={{ animationDuration: "30s" }}>
          <path d="M0 -14 C 8 -14 10 -4 4 -2 C -2 0 -4 -8 0 -9 C 3 -9 3 -6 1 -6" />
          <path d="M-16 -14 C -16 -24 -4 -30 6 -26" strokeWidth="1.5" />
        </g>
      );
  }
}

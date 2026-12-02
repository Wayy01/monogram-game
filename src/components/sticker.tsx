import type { Sticker } from "@/content/stickers";

function burst(points: number, outer: number, inner: number) {
  return Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
}

function scallop(bumps: number, r: number) {
  const pts = Array.from({ length: bumps }, (_, i) => {
    const a = (i / bumps) * Math.PI * 2;
    return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r] as const;
  });
  const bump = ((2 * Math.PI * r) / bumps) * 0.56;
  return `M${pts[0]![0].toFixed(1)} ${pts[0]![1].toFixed(1)}${pts
    .slice(1)
    .concat([pts[0]!])
    .map(([x, y]) => ` A${bump.toFixed(1)} ${bump.toFixed(1)} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`)
    .join("")}Z`;
}

function Shape({ shape, ...props }: { shape: Sticker["shape"] } & React.SVGProps<SVGPathElement & SVGCircleElement & SVGPolygonElement & SVGRectElement>) {
  switch (shape) {
    case "circle":
      return <circle cx="50" cy="50" r="40" {...props} />;
    case "burst":
      return <polygon points={burst(14, 44, 36)} {...props} />;
    case "scallop":
      return <path d={scallop(12, 37)} {...props} />;
    case "tag":
      return <rect x="12" y="22" width="76" height="56" rx="10" transform="rotate(-6 50 50)" {...props} />;
  }
}

/**
 * A die-cut ink sticker: paper border, ink outline, hard shadow, a big
 * glyph. Locked stickers are a dashed outline waiting to be filled.
 */
export function StickerBadge({ sticker, earned, size = 84, className = "" }: { sticker: Sticker; earned: boolean; size?: number; className?: string }) {
  const tilt = ((sticker.id.length * 37) % 17) - 8;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} style={{ rotate: `${earned ? tilt : 0}deg` }} aria-hidden="true">
      {earned ? (
        <>
          <g transform="translate(4 4)">
            <Shape shape={sticker.shape} fill="var(--color-ink)" />
          </g>
          <Shape shape={sticker.shape} fill="var(--color-paper)" stroke="var(--color-paper)" strokeWidth="9" strokeLinejoin="round" />
          <Shape shape={sticker.shape} fill={sticker.red ? "var(--color-red)" : "var(--color-ink)"} stroke="var(--color-ink)" strokeWidth="2.5" strokeLinejoin="round" />
          <text
            x="50"
            y="53"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="40"
            fill="var(--color-paper)"
            fontFamily="var(--font-display), system-ui, sans-serif"
          >
            {sticker.glyph}
          </text>
        </>
      ) : (
        <>
          <Shape shape={sticker.shape} fill="none" stroke="var(--color-graphite)" strokeWidth="2.5" strokeDasharray="5 5" strokeLinejoin="round" />
          <text x="50" y="52" textAnchor="middle" dominantBaseline="central" fontSize="26" fill="var(--color-graphite)" fontFamily="var(--font-display), system-ui, sans-serif">
            ?
          </text>
        </>
      )}
    </svg>
  );
}

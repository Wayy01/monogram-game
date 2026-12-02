import type { SVGProps } from "react";

/** Ink icon set (24×24, thick round strokes like a brush pen). */
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Icon({ size = 24, children, strokeWidth = 2.4, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const BackIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M15.5 4.5L8 12l7.5 7.5" />
  </Icon>
);

export const CloseIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5.5 5.5l13 13M18.5 5.5l-13 13" />
  </Icon>
);

export const GearIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3L5.5 5.5" />
    <circle cx="12" cy="12" r="5.6" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
  </Icon>
);

export const HelpIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8.8 9.2a3.3 3.3 0 0 1 6.4 1c0 2.2-3.2 2.6-3.2 4.6" />
    <circle cx="12" cy="18.6" r="1.3" fill="currentColor" stroke="none" />
  </Icon>
);

export const MapIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M3.5 6.5l5.5-2.5 6 2.5 5.5-2.5v13.5l-5.5 2.5-6-2.5-5.5 2.5z" />
    <path d="M9 4v13.5M15 6.5V20" />
  </Icon>
);

export const BookIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 6.5C9.5 4.8 6.5 4.5 3.5 5v13.5c3-.5 6-.2 8.5 1.5 2.5-1.7 5.5-2 8.5-1.5V5c-3-.5-6-.2-8.5 1.5z" />
    <path d="M12 6.5V20" />
  </Icon>
);

export const RetryIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
    <path d="M4.5 4v4.5H9" />
  </Icon>
);

export const PlayIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8 5l11 7-11 7z" fill="currentColor" />
  </Icon>
);

export const LockIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="5" y="10.5" width="14" height="10" rx="1.5" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
  </Icon>
);

export const UndoIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M9 14L4 9l5-5" />
    <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
  </Icon>
);

export const RedoIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M15 14l5-5-5-5" />
    <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
  </Icon>
);

export const ZoomInIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L20.5 20.5M10.5 7.5v6M7.5 10.5h6" />
  </Icon>
);

export const ZoomOutIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5L20.5 20.5M7.5 10.5h6" />
  </Icon>
);

export const SoundIcon = ({ off, ...p }: IconProps & { off?: boolean }) => (
  <Icon {...p}>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    {off ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4.5 4.5 0 0 1 0 6M18.2 6.5a8 8 0 0 1 0 11" />}
  </Icon>
);

export const MusicIcon = ({ off, ...p }: IconProps & { off?: boolean }) => (
  <Icon {...p}>
    <path d="M9 18V6l10-2v12" />
    <circle cx="6.5" cy="18" r="2.5" />
    <circle cx="16.5" cy="16" r="2.5" />
    {off && <path d="M3 3l18 18" />}
  </Icon>
);

export const VibrateIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="8" y="4" width="8" height="16" rx="1.5" />
    <path d="M4.5 8.5v7M19.5 8.5v7" />
  </Icon>
);

export const GuideIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="1" />
    <path d="M3.5 12h17M12 3.5v17" strokeOpacity={0.4} />
    <rect x="10" y="10" width="4" height="4" fill="currentColor" stroke="none" />
  </Icon>
);

export const AutoCrossIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="9" width="5" height="6" fill="currentColor" stroke="none" />
    <path d="M11 10l4 4M15 10l-4 4M18 10l3 4M21 10l-3 4" strokeWidth={1.8} />
  </Icon>
);

export const TrashIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" />
  </Icon>
);

export const TimerIcon = (p: IconProps) => (
  <Icon {...p} strokeWidth={2.2}>
    <circle cx="12" cy="13" r="7.5" />
    <path d="M12 9v4.5l2.5 1.5M9.5 2.5h5" />
  </Icon>
);

/** Ink dab used for the fill tool. */
export const FillGlyph = ({ size = 24, ...p }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" {...p}>
    <path d="M5.2 4.6c4.6-.9 9.3-.7 13.7.3.8 4.6.9 9.7-.1 14.4-4.6.9-9.4.7-13.9-.2-.8-4.7-.7-9.8.3-14.5z" fill="currentColor" />
  </svg>
);

/** Brushed X used for the mark tool. */
export const CrossGlyph = ({ size = 24, ...p }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" {...p}>
    <path
      fill="currentColor"
      d="M4.2 3.6C7 6.4 11.8 11.6 16.3 16.6c.4.4-.2 1-.6.6C11.1 12.6 6.6 7.9 3.4 4.6c-.5-.5.3-1.4.8-1zM15.9 3.4c.4-.3 1 .2.7.6-3.4 4.2-7.5 8.6-11.8 12.6-.4.4-1-.2-.6-.6 4-4.2 7.9-8.5 11.7-12.6z"
    />
  </svg>
);

/** Hint: a small paper lantern. */
export const LanternGlyph = ({ size = 24, ...p }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M9 3.5h6M10 3.5v1.6M14 3.5v1.6M12 20v1.5" />
    <path d="M8.5 5.2h7c2.3 1.6 3.5 4 3.5 7s-1.2 5.3-3.5 6.8h-7C6.2 17.5 5 15.2 5 12.2s1.2-5.4 3.5-7z" fill="var(--color-red)" />
    <path d="M12 5.2v13.8M8.6 6.5c-1.4 3.6-1.4 7.3 0 11M15.4 6.5c1.4 3.6 1.4 7.3 0 11" strokeWidth={1.4} />
  </svg>
);

/** Life heart: red, outlined in ink. Broken = cracked and empty. */
export function HeartGem({ size = 26, broken = false, className }: { size?: number; broken?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d="M16 28.2S3.4 20.7 3.4 11.8C3.4 7.6 6.5 4.4 10.3 4.4c2.5 0 4.5 1.3 5.7 3.2 1.2-1.9 3.2-3.2 5.7-3.2 3.8 0 6.9 3.2 6.9 7.4 0 8.9-12.6 16.4-12.6 16.4z"
        fill={broken ? "var(--color-paper)" : "var(--color-red)"}
        stroke="var(--color-ink)"
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      {broken ? (
        <path d="M16 8.5l-2.4 4.6 3.2 2.6-2.6 4 1.6 3.6" stroke="var(--color-ink)" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M8.2 10.5c.6-1.7 1.8-2.6 3.2-2.6" stroke="var(--color-paper)" strokeWidth={2.2} strokeLinecap="round" fill="none" />
      )}
    </svg>
  );
}

/** Rating star in ink; filled = red with an ink outline. */
export function StarGem({ size = 28, filled = true, className }: { size?: number; filled?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d="M16 2.8l3.9 8.1 8.9 1.2-6.5 6.2 1.6 8.8L16 22.9l-7.9 4.2 1.6-8.8-6.5-6.2 8.9-1.2z"
        fill={filled ? "var(--color-red)" : "var(--color-paper)"}
        stroke="var(--color-ink)"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      {!filled && <path d="M16 9v9" stroke="var(--color-line)" strokeWidth={1.4} />}
    </svg>
  );
}

/** Five brush dots showing difficulty; the fifth is red for expert puzzles. */
export function DifficultyMarks({ value, size = 9, className = "" }: { value: number; size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-[3px] ${className}`} role="img" aria-label={`Difficulty ${value} of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 10 10" aria-hidden="true">
          <path
            d="M5 .8c2.6.1 4.3 1.8 4.2 4.3-.1 2.4-1.9 4.1-4.3 4.1C2.4 9.1.8 7.4.8 5 .9 2.5 2.5.7 5 .8z"
            fill={i <= value ? (value === 5 ? "var(--color-red)" : "var(--color-ink)") : "transparent"}
            stroke="var(--color-ink)"
            strokeWidth={1.4}
          />
        </svg>
      ))}
    </span>
  );
}

/**
 * Charm seal: the vermilion stamp a charmed clear earns instead of stars,
 * carrying the helping familiar's element glyph, like a hanko.
 */
export function CharmSeal({ glyph, size = 28, className = "" }: { glyph: string; size?: number; className?: string }) {
  return (
    <span
      className={`inline-grid shrink-0 -rotate-6 place-items-center rounded-[22%] border-red bg-paper font-display leading-none text-red ${className}`}
      style={{ width: size, height: size, borderWidth: Math.max(1.5, size / 14), fontSize: size * 0.56 }}
      aria-hidden="true"
    >
      {glyph}
    </span>
  );
}

export const ScrollIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M7 4h10.5a2.5 2.5 0 0 1 0 5H17v9.5a2.5 2.5 0 0 1-2.5 2.5H6" />
    <path d="M7 4a2.5 2.5 0 0 0-2.5 2.5V8H7" />
    <path d="M6 21a2.5 2.5 0 0 0 2.5-2.5V4.5M11.5 9.5h3M11.5 13h3" />
  </Icon>
);

export const CharmIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M8 3.5h8v3l-1.5 1.5h-5L8 6.5z" />
    <path d="M9.5 8h5v11.5L12 21l-2.5-1.5z" />
    <path d="M12 11.5v5" />
  </Icon>
);

export const KeyIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="8" cy="15.5" r="4" />
    <path d="M11 12.5l8.5-8.5M16.5 7l2.5 2.5M14 9.5l2 2" />
  </Icon>
);

export const CopyIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="8.5" y="8.5" width="11" height="11" rx="1.5" />
    <path d="M5.5 15.5h-1V4.5h11v1" />
  </Icon>
);

export const DropIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3.5c3.6 4.4 6 7.8 6 10.8a6 6 0 0 1-12 0c0-3 2.4-6.4 6-10.8z" />
    <path d="M9.2 14.6a3 3 0 0 0 2.4 2.6" />
  </Icon>
);

export const PageIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="4.5" y="3" width="15" height="18" rx="1" />
    <path d="M4.5 9.5h15M12 9.5v5M4.5 14.5h15" />
  </Icon>
);

export const BrushIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M14.5 4.5l5 5-7.2 7.2-5-5z" />
    <path d="M7.3 11.7c-2.2.2-3.5 1.6-3.6 3.8-.1 1.8-.6 3-1.7 4 2.9.4 5.4-.3 6.9-1.8 1.3-1.3 1.6-2.9 1.4-4.1" />
    <path d="M16.6 2.6l4.8 4.8" />
  </Icon>
);

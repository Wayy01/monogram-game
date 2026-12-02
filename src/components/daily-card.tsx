import Link from "next/link";

import type { DailySummary } from "@/lib/daily-summary";

import { DropIcon } from "./ui/icons";

/** The "today's inkblot" card on the title screen and the map. */
export function DailyCard({ daily, className = "" }: { daily: DailySummary; className?: string }) {
  const status = daily.solved ? "SOLVED" : daily.inProgress ? "RESUME" : "NEW";
  return (
    <Link
      href="/daily"
      transitionTypes={["nav-forward"]}
      className={`group relative flex items-center gap-3 border-[2.5px] border-ink bg-paper px-3 py-2.5 shadow-[4px_4px_0_var(--color-ink)] transition-[translate,box-shadow] duration-150 hover:-translate-x-px hover:-translate-y-px hover:shadow-[5px_5px_0_var(--color-ink)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--color-ink)] ${className}`}
      aria-label={`Daily inkblot number ${daily.number}, ${daily.size} by ${daily.size}, ${status.toLowerCase()}${daily.streak ? `, ${daily.streak} day streak` : ""}`}
    >
      <span aria-hidden className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border-[2.5px] border-ink bg-ink text-paper">
        <DropIcon size={22} />
        {daily.solved && <span className="absolute inset-0 grid place-items-center bg-red font-display text-lg text-paper">✓</span>}
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate font-display text-[11px] tracking-[0.12em] text-red">DAILY INKBLOT No.{daily.number}</span>
        <span className="block truncate font-brush text-lg leading-tight">{daily.solved ? daily.name : "What do you see?"}</span>
        <span className="block truncate font-display text-[11px] text-ink-3">
          {daily.size}×{daily.size} · same for all
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">
        <span className={`border-2 border-ink px-1.5 font-display text-[10px] tracking-wider ${daily.solved ? "bg-paper text-ink" : "bg-red text-paper"}`}>{status}</span>
        {daily.streak > 0 && (
          <span className="flex items-center gap-0.5 font-display text-xs tabular-nums text-red" title={`${daily.streak}-day streak`}>
            <DropIcon size={13} /> {daily.streak}
          </span>
        )}
      </span>
    </Link>
  );
}

import { DailyCard } from "@/components/daily-card";
import { Wordmark } from "@/components/logo";
import { PageTransition } from "@/components/page-transition";
import { TitleScene } from "@/components/scenery/title-scene";
import { SettingsButton } from "@/components/settings-button";
import { ButtonLink } from "@/components/ui/button";
import { BookIcon, BrushIcon, PlayIcon } from "@/components/ui/icons";
import { LEVELS } from "@/content/registry";
import { dailySummary } from "@/lib/daily-summary";
import { loadProgress } from "@/lib/progress";

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

/** "Twenty-five", so the blurb keeps up as levels are added. */
function countWord(n: number): string {
  if (n < 20) return ONES[n] ?? String(n);
  if (n >= 100) return String(n);
  const ones = ONES[n % 10]!.toLowerCase();
  return `${TENS[Math.floor(n / 10)]}${ones ? `-${ones}` : ""}`;
}

export default async function TitlePage() {
  const { progress } = await loadProgress();
  const awakened = LEVELS.filter((l) => progress[l.id]?.completed).length;
  const started = LEVELS.some((l) => progress[l.id]);

  return (
    <PageTransition>
      <main className="relative flex min-h-dvh flex-col items-center overflow-hidden px-6">
        <TitleScene />

        <div className="absolute right-4 top-[max(16px,var(--safe-top))] z-10">
          <SettingsButton />
        </div>

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center pb-[20vh] pt-14">
          <div className="animate-[rise_0.8s_var(--ease-out-expo)_both]">
            <Wordmark />
          </div>
          <p className="mt-6 max-w-sm animate-[rise_0.8s_var(--ease-out-expo)_0.12s_both] border-y-2 border-ink bg-paper/85 px-4 py-3 text-center text-[15px] leading-relaxed text-ink-2">
            {countWord(LEVELS.length)} familiars sleep inside unfinished drawings. Solve each pattern, from gentle 5×5 sketches to 30×30 expert scrolls, and ink them awake.
          </p>

          <nav className="mt-8 flex w-full max-w-xs animate-[rise_0.8s_var(--ease-out-expo)_0.24s_both] flex-col gap-4" aria-label="Main">
            <ButtonLink href="/map" transitionTypes={["nav-forward"]} variant="red" size="lg" className="w-full">
              <PlayIcon size={18} /> {started ? "Continue" : "Begin"}
            </ButtonLink>
            <div className="grid grid-cols-2 gap-3">
              <ButtonLink href="/grimoire" transitionTypes={["nav-forward"]} variant="paper" size="lg" className="w-full px-3!">
                <BookIcon size={20} /> Grimoire
              </ButtonLink>
              <ButtonLink href="/studio" transitionTypes={["nav-forward"]} variant="paper" size="lg" className="w-full px-3!">
                <BrushIcon size={20} /> Studio
              </ButtonLink>
            </div>
            <DailyCard daily={dailySummary(progress)} className="mt-1" />
          </nav>

          <div className="mt-7 flex animate-[rise_0.8s_var(--ease-out-expo)_0.36s_both] flex-col items-center gap-2 bg-paper/80 px-3 py-1.5">
            <div className="flex flex-wrap justify-center gap-1" aria-hidden>
              {LEVELS.map((l) => (
                <span key={l.id} className={`size-2.5 border-[1.5px] border-ink ${progress[l.id]?.completed ? "bg-red" : "bg-paper"}`} />
              ))}
            </div>
            <p className="font-display text-[11px] tracking-[0.2em]">
              {awakened} / {LEVELS.length} AWAKENED
            </p>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}

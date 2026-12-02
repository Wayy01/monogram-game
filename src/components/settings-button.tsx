"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";

import { resetProgressAction } from "@/app/actions";
import { play } from "@/lib/audio";
import { useSettings, type Settings } from "@/lib/settings";

import { HowToPlay } from "./how-to-play";
import { Button, IconButton } from "./ui/button";
import { Dialog } from "./ui/dialog";
import { AutoCrossIcon, GearIcon, GuideIcon, HelpIcon, MusicIcon, SoundIcon, TrashIcon, VibrateIcon } from "./ui/icons";

type BoolKey = { [K in keyof Settings]: Settings[K] extends boolean ? K : never }[keyof Settings];

function Toggle({ icon, label, hint, k }: { icon: ReactNode; label: string; hint: string; k: Exclude<BoolKey, "tutorialSeen"> }) {
  const value = useSettings((s) => s[k]);
  const set = useSettings((s) => s.set);
  return (
    <label className="flex cursor-pointer items-center gap-3 border-2 border-ink px-3 py-2.5 transition hover:bg-paper-2">
      <span className="text-ink">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[14px]">{label}</span>
        <span className="block text-xs text-ink-3">{hint}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={value}
        onChange={(e) => {
          set(k, e.target.checked);
          play("tap");
        }}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="relative h-7 w-12 shrink-0 border-[2.5px] border-ink bg-paper transition-colors duration-200 peer-checked:bg-ink peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-red after:absolute after:left-[3px] after:top-[3px] after:size-4 after:bg-ink after:transition-[translate,background-color] after:duration-200 after:ease-(--ease-spring) peer-checked:after:translate-x-5 peer-checked:after:bg-red"
      />
    </label>
  );
}

function ModePicker() {
  const mode = useSettings((s) => s.mode);
  const set = useSettings((s) => s.set);
  return (
    <fieldset>
      <legend className="mb-2 font-display text-[11px] tracking-[0.2em] text-ink-3">DEFAULT MODE</legend>
      <div className="grid grid-cols-2 border-[2.5px] border-ink">
        {(["classic", "guided"] as const).map((m) => (
          <label key={m} className={`cursor-pointer px-3 py-2 text-center font-display text-sm ${mode === m ? "bg-ink text-paper" : "hover:bg-paper-2"}`}>
            <input
              type="radio"
              name="default-mode"
              className="sr-only"
              checked={mode === m}
              onChange={() => {
                set("mode", m);
                play("tap");
              }}
            />
            {m === "classic" ? "Classic" : "Guided"}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function SettingsButton({ className = "", onHelp }: { className?: string; onHelp?: () => void }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"main" | "help" | "reset">("main");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const close = () => {
    setOpen(false);
    setTimeout(() => setView("main"), 300);
  };

  return (
    <>
      <IconButton
        label="Settings"
        className={className}
        onClick={() => {
          play("tap");
          setOpen(true);
        }}
      >
        <GearIcon size={22} />
      </IconButton>
      <Dialog open={open} onClose={close} title={view === "help" ? "HOW TO PLAY" : view === "reset" ? "START OVER?" : "SETTINGS"}>
        {view === "main" && (
          <div className="mt-5 space-y-2.5">
            <ModePicker />
            <Toggle k="autoCross" label="Auto-cross" hint="Cross a line's leftovers once its runs match" icon={<AutoCrossIcon size={22} />} />
            <Toggle k="counter" label="Run counter" hint="Show how many cells a drag covers" icon={<span className="grid size-[22px] place-items-center bg-ink font-display text-[11px] text-paper">7</span>} />
            <Toggle k="guides" label="Line guides" hint="Screentone the row & column you're on" icon={<GuideIcon size={22} />} />
            <Toggle k="sound" label="Sound" hint="Brush taps, chimes and fanfares" icon={<SoundIcon size={22} />} />
            <Toggle k="music" label="Music" hint="A quiet generative koto-ish loop" icon={<MusicIcon size={22} />} />
            <Toggle k="haptics" label="Haptics" hint="Vibration on supported phones" icon={<VibrateIcon size={22} />} />
            <div className="grid grid-cols-2 gap-3 pt-3">
              <Button
                variant="paper"
                size="sm"
                onClick={() => {
                  if (onHelp) {
                    close();
                    onHelp();
                  } else setView("help");
                }}
              >
                <HelpIcon size={18} /> Rules
              </Button>
              <Button variant="paper" size="sm" className="text-red!" onClick={() => setView("reset")}>
                <TrashIcon size={18} /> Reset
              </Button>
            </div>
          </div>
        )}
        {view === "help" && (
          <>
            <HowToPlay />
            <Button variant="ink" className="mt-5 w-full" onClick={() => setView("main")}>
              Back
            </Button>
          </>
        )}
        {view === "reset" && (
          <div className="mt-4 space-y-5">
            <p className="text-ink-2">Every familiar falls back asleep and all stars are lost. This can&apos;t be undone.</p>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="paper" onClick={() => setView("main")}>
                Keep
              </Button>
              <Button
                variant="red"
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    await resetProgressAction();
                    router.refresh();
                    close();
                  })
                }
              >
                {pending ? "…" : "Reset all"}
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}

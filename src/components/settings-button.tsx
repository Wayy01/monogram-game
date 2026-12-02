"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type FormEvent, type ReactNode } from "react";

import { recoveryCodeAction, resetProgressAction, restoreProgressAction } from "@/app/actions";
import { play } from "@/lib/audio";
import { useSettings, type Settings } from "@/lib/settings";

import { HowToPlay } from "./how-to-play";
import { Button, ButtonLink, IconButton } from "./ui/button";
import { Dialog } from "./ui/dialog";
import { AutoCrossIcon, BackIcon, BrushIcon, CopyIcon, GearIcon, GuideIcon, HeartGem, HelpIcon, KeyIcon, MusicIcon, SoundIcon, TrashIcon, VibrateIcon } from "./ui/icons";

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
  const [view, setView] = useState<"main" | "help" | "reset" | "backup">("main");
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
      <Dialog open={open} onClose={close} title={view === "help" ? "HOW TO PLAY" : view === "reset" ? "START OVER?" : view === "backup" ? "BACKUP" : "SETTINGS"}>
        {view === "main" && (
          <div className="mt-5 space-y-2.5">
            <ModePicker />
            <Toggle k="autoCross" label="Auto-cross" hint="Cross a line's leftovers once its runs match" icon={<AutoCrossIcon size={22} />} />
            <Toggle k="counter" label="Run counter" hint="Show how many cells a drag covers" icon={<span className="grid size-[22px] place-items-center bg-ink font-display text-[11px] text-paper">7</span>} />
            <Toggle k="guides" label="Line guides" hint="Screentone the row & column you're on" icon={<GuideIcon size={22} />} />
            <Toggle k="sound" label="Sound" hint="Brush taps, chimes and fanfares" icon={<SoundIcon size={22} />} />
            <Toggle k="music" label="Music" hint="A quiet generative koto-ish loop" icon={<MusicIcon size={22} />} />
            <Toggle k="haptics" label="Haptics" hint="Vibration on supported phones" icon={<VibrateIcon size={22} />} />
            <Toggle k="companionOn" label="Companion" hint="A familiar keeps you company while you solve" icon={<HeartGem size={22} />} />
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
              <ButtonLink href="/studio" transitionTypes={["nav-forward"]} variant="paper" size="sm" onClick={close}>
                <BrushIcon size={18} /> Studio
              </ButtonLink>
              <Button variant="paper" size="sm" onClick={() => setView("backup")}>
                <KeyIcon size={18} /> Backup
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
        {view === "backup" && <Backup onBack={() => setView("main")} onRestored={() => router.refresh()} />}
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

/**
 * Progress lives with an anonymous cookie, so clearing site data or switching
 * phones would lose it. The recovery code brings it back on any device.
 */
function Backup({ onBack, onRestored }: { onBack: () => void; onRestored: () => void }) {
  const [code, setCode] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [input, setInput] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let live = true;
    recoveryCodeAction()
      .then((res) => {
        if (!live) return;
        if (res.ok) setCode(res.data.code);
        else setCodeError(res.error);
      })
      .catch(() => live && setCodeError("The archive is unreachable right now. Try again in a moment."));
    return () => {
      live = false;
    };
  }, []);

  const copy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      play("tap");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the code is selectable */
    }
  };

  const restore = (e: FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await restoreProgressAction(input);
      if (res.ok) {
        setMessage({ ok: true, text: `Welcome back! ${res.data.awake} ${res.data.awake === 1 ? "familiar is" : "familiars are"} awake on this device now.` });
        setInput("");
        setCode(null);
        play("win");
        onRestored();
        const next = await recoveryCodeAction();
        if (next.ok) setCode(next.data.code);
      } else setMessage({ ok: false, text: res.error });
    });
  };

  return (
    <div className="mt-4 space-y-5">
      <section>
        <h3 className="font-display text-[11px] tracking-[0.2em] text-ink-3">YOUR RECOVERY CODE</h3>
        <div className="mt-2 flex items-stretch gap-2">
          <output
            aria-live="polite"
            className="flex min-h-12 min-w-0 flex-1 select-all items-center justify-center whitespace-nowrap border-[2.5px] border-ink bg-paper-2 px-2 text-center text-[clamp(14px,4.4vw,18px)] font-black tracking-[0.08em] tabular-nums"
          >
            {code ?? (codeError ? "—" : "…")}
          </output>
          <Button variant="ink" size="md" className="w-12 shrink-0 px-0!" onClick={copy} disabled={!code} aria-label={copied ? "Copied" : "Copy recovery code"} title="Copy">
            <CopyIcon size={20} />
          </Button>
        </div>
        {copied && (
          <p role="status" className="mt-1 font-display text-[11px] tracking-[0.2em] text-red">
            COPIED
          </p>
        )}
        <p className="mt-2 text-sm text-ink-3">
          {codeError ?? "Keep it somewhere safe. On another device (or after clearing this browser), enter it below to bring every familiar, star and tale back."}
        </p>
      </section>

      <form onSubmit={restore} className="border-t-[2.5px] border-ink pt-4">
        <label htmlFor="restore-code" className="font-display text-[11px] tracking-[0.2em] text-ink-3">
          RESTORE FROM A CODE
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="restore-code"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="XXXX-XXXX-XXXX-XXXX"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="h-12 min-w-0 flex-1 border-[2.5px] border-ink bg-paper px-3 text-[16px] font-black uppercase tracking-[0.08em] placeholder:font-bold placeholder:text-graphite focus-visible:outline-3 focus-visible:outline-red"
          />
          <Button type="submit" variant="red" disabled={pending || input.trim().length < 16}>
            {pending ? "…" : "Restore"}
          </Button>
        </div>
        <p className="mt-2 text-sm text-ink-3">Anything solved on this device is kept: the best stars and times from both are merged.</p>
        {message && (
          <p role="status" className={`mt-3 border-2 px-3 py-2 text-sm font-bold ${message.ok ? "border-ink bg-paper-2" : "border-red text-red"}`}>
            {message.text}
          </p>
        )}
      </form>

      <Button variant="paper" className="w-full" onClick={onBack}>
        <BackIcon size={18} /> Back
      </Button>
    </div>
  );
}

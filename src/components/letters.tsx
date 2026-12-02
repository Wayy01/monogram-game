"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";

import { getLevel } from "@/content/registry";
import { letterId, parseLetterId, VOICES } from "@/content/voices";
import { play } from "@/lib/audio";
import { useSettings, useSettingsHydrated } from "@/lib/settings";

import { FamiliarArt } from "./familiar/familiar-art";
import { Button } from "./ui/button";
import { Dialog } from "./ui/dialog";

/** Away at least this long and a familiar will have written. */
export const LETTER_GAP_MS = 12 * 60 * 60 * 1000;

/** Picks an unread letter from an awake familiar, or null when there's nothing new to say. */
export function chooseLetter(awakened: readonly string[], received: readonly string[], rand: () => number = Math.random): string | null {
  const unread = awakened.flatMap((id) => (VOICES[id]?.letters ?? []).map((_, i) => letterId(id, i))).filter((l) => !received.includes(l));
  return unread.length ? unread[Math.floor(rand() * unread.length)]! : null;
}

/**
 * The map's mailbox. When you come back after a while (or as soon as your
 * first familiar wakes), one of your familiars has left you a note.
 */
export function MailCard({ awakened }: { awakened: string[] }) {
  const hydrated = useSettingsHydrated();
  const mail = useSettings((s) => s.mail);
  const set = useSettings((s) => s.set);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    const { mail: m } = useSettings.getState();
    const now = Date.now();
    let pending = m.pending;
    const firstEver = m.received.length === 0 && !pending;
    if (!pending && (firstEver || now - m.lastVisit >= LETTER_GAP_MS)) pending = chooseLetter(awakened, m.received);
    set("mail", { ...m, pending, lastVisit: now });
  }, [hydrated, awakened, set]);

  const letter = mail.pending ? parseLetterId(mail.pending) : null;
  const from = letter ? getLevel(letter.familiarId) : undefined;

  const read = (id: string) => {
    play("rustle");
    setOpen(id);
    const m = useSettings.getState().mail;
    set("mail", { ...m, pending: null, received: [...m.received.filter((r) => r !== id), id] });
  };

  return (
    <>
      {hydrated && letter && from && (
        <motion.button
          type="button"
          onClick={() => read(mail.pending!)}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="group flex w-full items-center gap-3 border-[2.5px] border-ink bg-paper px-3 py-2.5 text-left shadow-[4px_4px_0_var(--color-red)] transition-[translate,box-shadow] duration-150 hover:-translate-x-px hover:-translate-y-px active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0_var(--color-red)]"
          aria-label={`A letter from ${from.name}. Open it.`}
        >
          <Envelope className="h-10 w-14 shrink-0 animate-wobble" />
          <span className="min-w-0 flex-1">
            <span className="block font-display text-[11px] tracking-[0.15em] text-red">YOU&apos;VE GOT MAIL</span>
            <span className="block truncate font-brush text-lg leading-tight">A letter from {from.name}</span>
          </span>
          <span className="relative size-11 shrink-0">
            <FamiliarArt levelId={from.id} animated={false} className="size-full" />
          </span>
        </motion.button>
      )}
      <LetterDialog letter={open} onClose={() => setOpen(null)} />
    </>
  );
}

export function LetterDialog({ letter, onClose }: { letter: string | null; onClose: () => void }) {
  const parsed = letter ? parseLetterId(letter) : null;
  const from = parsed ? getLevel(parsed.familiarId) : undefined;
  return (
    <Dialog open={Boolean(parsed && from)} onClose={onClose} title="A LETTER">
      {parsed && from && (
        <div className="mt-4">
          <LetterPaper familiarId={from.id} text={VOICES[from.id]!.letters[parsed.index]!} />
          <Button variant="ink" className="mt-5 w-full" onClick={onClose}>
            Keep it
          </Button>
        </div>
      )}
    </Dialog>
  );
}

/** A note on ruled paper, signed by its familiar. */
export function LetterPaper({ familiarId, text }: { familiarId: string; text: string }) {
  const from = getLevel(familiarId)!;
  return (
    <div className="relative -rotate-1 border-2 border-ink bg-paper px-5 pb-4 pt-5 shadow-[4px_4px_0_var(--color-ink)]">
      <p
        className="font-brush text-[19px] leading-[32px] text-ink"
        style={{ backgroundImage: "repeating-linear-gradient(to bottom, transparent 0 31px, var(--color-line) 31px 32px)", backgroundPositionY: "-2px" }}
      >
        {text}
      </p>
      <div className="mt-3 flex items-center justify-end gap-2">
        <span className="font-brush text-lg text-ink-2">— {from.name}</span>
        <span className="relative size-12">
          <FamiliarArt levelId={from.id} animated={false} className="size-full" />
        </span>
      </div>
      <span
        aria-hidden
        className="absolute -right-3 -top-3 grid size-10 rotate-12 place-items-center rounded-[22%] border-[2.5px] border-red bg-paper font-display text-lg text-red"
      >
        {from.elementStyle.glyph}
      </span>
    </div>
  );
}

function Envelope({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 40" className={className} aria-hidden="true">
      <rect x="3" y="4" width="50" height="32" rx="2" fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="2.5" />
      <path d="M4 6l24 17L52 6" fill="none" stroke="var(--color-ink)" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="28" cy="23" r="6" fill="var(--color-red)" stroke="var(--color-ink)" strokeWidth="2" />
    </svg>
  );
}

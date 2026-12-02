"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { CloseIcon } from "./icons";

/**
 * Native <dialog> styled as a manga panel, with CSS-only enter/exit
 * animations (`@starting-style` + `transition-behavior: allow-discrete`).
 * Focus trapping, Esc-to-close and top-layer stacking come from the platform.
 */
export function Dialog({
  open,
  onClose,
  title,
  children,
  className = "",
  dismissible = true,
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  className?: string;
  dismissible?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (dismissible) onClose();
      }}
      onClick={(e) => {
        if (dismissible && e.target === e.currentTarget) onClose();
      }}
      className={`gg-dialog m-auto max-h-[90dvh] w-[min(92vw,460px)] overflow-visible bg-transparent p-0 text-ink ${className}`}
    >
      <div className="panel pop relative max-h-[90dvh] overflow-y-auto border-[3px] p-6 sm:p-7">
        {title && (
          <h2 className="-mx-6 -mt-6 mb-1 border-b-[3px] border-ink bg-ink px-6 py-3 pr-14 font-display text-xl tracking-wide text-paper sm:-mx-7 sm:-mt-7 sm:px-7">
            {title}
          </h2>
        )}
        {dismissible && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`absolute right-3 top-2.5 inline-flex size-9 items-center justify-center transition active:scale-90 ${title ? "text-paper hover:text-red" : "text-ink hover:text-red"}`}
          >
            <CloseIcon size={22} />
          </button>
        )}
        {children}
      </div>
    </dialog>
  );
}

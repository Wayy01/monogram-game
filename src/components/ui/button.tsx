import Link, { type LinkProps } from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "ink" | "red" | "paper" | "ghost";
type Size = "sm" | "md" | "lg";

/*
 * Comic-panel buttons: flat fills, a 2.5px ink border and a hard offset
 * shadow that the button "presses into" when tapped.
 */
const base =
  "relative inline-flex select-none items-center justify-center gap-2 border-[2.5px] border-ink font-display tracking-wide uppercase " +
  "transition-[translate,box-shadow,background-color,color] duration-150 ease-(--ease-snap) " +
  "disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-offset-4";

const variants: Record<Variant, string> = {
  ink:
    "bg-ink text-paper shadow-[4px_4px_0_var(--color-red)] hover:-translate-x-px hover:-translate-y-px hover:shadow-[5px_5px_0_var(--color-red)] " +
    "active:translate-x-[3px] active:translate-y-[3px] active:shadow-[1px_1px_0_var(--color-red)]",
  red:
    "bg-red text-paper shadow-[4px_4px_0_var(--color-ink)] hover:-translate-x-px hover:-translate-y-px hover:shadow-[5px_5px_0_var(--color-ink)] " +
    "active:translate-x-[3px] active:translate-y-[3px] active:shadow-[1px_1px_0_var(--color-ink)]",
  paper:
    "bg-paper text-ink shadow-[4px_4px_0_var(--color-ink)] hover:bg-paper-2 hover:-translate-x-px hover:-translate-y-px hover:shadow-[5px_5px_0_var(--color-ink)] " +
    "active:translate-x-[3px] active:translate-y-[3px] active:shadow-[1px_1px_0_var(--color-ink)]",
  ghost: "border-transparent bg-transparent text-ink hover:border-ink active:translate-y-px",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-[13px]",
  md: "h-12 px-5 text-[15px]",
  lg: "h-14 px-7 text-[17px]",
};

export function buttonClass(variant: Variant = "ink", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

export function Button({
  variant = "ink",
  size = "md",
  className = "",
  children,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return (
    <button type="button" className={buttonClass(variant, size, className)} {...props}>
      {children}
    </button>
  );
}

type AnchorRest = Omit<ComponentProps<"a">, "href" | keyof LinkProps<string>>;

export function ButtonLink<R extends string>({
  variant = "ink",
  size = "md",
  className = "",
  children,
  ...props
}: LinkProps<R> & AnchorRest & { variant?: Variant; size?: Size; children: ReactNode }) {
  return (
    <Link className={buttonClass(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}

const iconBase =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full border-[2.5px] border-ink bg-paper text-ink " +
  "shadow-[2.5px_2.5px_0_var(--color-ink)] transition-[translate,box-shadow,background-color] duration-150 ease-(--ease-snap) " +
  "hover:bg-paper-2 active:translate-x-[2px] active:translate-y-[2px] active:shadow-[0.5px_0.5px_0_var(--color-ink)] disabled:opacity-35 disabled:pointer-events-none";

export function IconButton({ label, className = "", children, ...props }: ComponentProps<"button"> & { label: string }) {
  return (
    <button type="button" aria-label={label} title={label} className={`${iconBase} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function IconLink<R extends string>({
  label,
  className = "",
  children,
  ...props
}: LinkProps<R> & AnchorRest & { label: string; children: ReactNode }) {
  return (
    <Link aria-label={label} title={label} className={`${iconBase} ${className}`} {...props}>
      {children}
    </Link>
  );
}

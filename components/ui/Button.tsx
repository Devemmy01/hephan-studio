import Link from "next/link";
import clsx from "clsx";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "inverse" | "ink" | "onDark";
type Size = "md" | "lg";

// primary:   ember fill, forge ink. The one main action in a view.
// secondary: outline in the current theme.
// inverse:   forge fill, ash ink. For ember surfaces (the CTA card).
// ink:       fg fill, bg ink. Quiet solid button for chrome (the nav).
// onDark:    outline button for always-dark surfaces.
const variants: Record<Variant, string> = {
  primary: "bg-ember text-forge hover:bg-[#ff6a43] focus-visible:outline-ember",
  secondary:
    "border border-border bg-transparent text-fg hover:border-fg/40 hover:bg-surface-2 focus-visible:outline-ember",
  inverse: "bg-forge text-ash hover:bg-coal focus-visible:outline-forge",
  ink: "bg-fg text-bg hover:opacity-85 focus-visible:outline-ember",
  // Outline for always-dark surfaces (CTA stage, dark bands), in both themes.
  onDark: "border border-white/20 bg-transparent text-ash hover:border-white/45 hover:bg-white/5 focus-visible:outline-ember",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-body-sm",
  lg: "h-14 px-7 text-body",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  return clsx(
    "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-[background-color,border-color,color,opacity] duration-200 ease-out",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
    variants[variant],
    sizes[size],
    className,
  );
}

type Common = { variant?: Variant; size?: Size; className?: string; children: ReactNode };

export function ButtonLink({
  variant,
  size,
  className,
  children,
  ...props
}: Common & Omit<ComponentProps<typeof Link>, "className" | "children">) {
  return (
    <Link className={buttonClasses({ variant, size, className })} {...props}>
      {children}
    </Link>
  );
}

export function Button({
  variant,
  size,
  className,
  children,
  type = "button",
  ...props
}: Common & Omit<ComponentProps<"button">, "className" | "children">) {
  return (
    <button type={type} className={buttonClasses({ variant, size, className })} {...props}>
      {children}
    </button>
  );
}

export function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

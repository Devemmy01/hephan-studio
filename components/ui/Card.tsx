import Link from "next/link";
import clsx from "clsx";
import type { ReactNode } from "react";

type CardProps = {
  children: ReactNode;
  className?: string;
  /** "surface" sits on the page; "band" is the dark showpiece surface in both themes. */
  tone?: "surface" | "band";
  href?: string;
};

export function Card({ children, className, tone = "surface", href }: CardProps) {
  const classes = clsx(
    "relative block overflow-hidden rounded-card border p-6 md:p-8",
    tone === "surface" ? "border-border bg-surface text-fg" : "border-white/[0.08] bg-coal text-ash",
    href &&
      "transition-[border-color,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-fg/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember",
    className,
  );
  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }
  return <div className={classes}>{children}</div>;
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={clsx("eyebrow", className)}>{children}</p>;
}

/** Small mono pill, e.g. "Live" or "Later". */
export function Tag({
  children,
  tone = "muted",
  className,
}: {
  children: ReactNode;
  tone?: "muted" | "live";
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] uppercase leading-none tracking-label",
        tone === "live" ? "border-signal-deep/30 text-signal-deep dark:border-signal/30 dark:text-signal" : "border-[color:color-mix(in_srgb,currentColor_22%,transparent)]",
        className,
      )}
    >
      {tone === "live" && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}

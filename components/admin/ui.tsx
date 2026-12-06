import clsx from "clsx";
import Link from "next/link";
import type { ReactNode } from "react";

/* Shared building blocks for the dark admin console. No hooks, so both
   server and client components can use them. */

export const inputClass =
  "w-full rounded-xl border border-white/[0.09] bg-white/[0.03] px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-ember/70 focus:bg-white/[0.05] focus:ring-2 focus:ring-ember/20 disabled:opacity-60";

export const labelClass = "mb-1.5 block font-mono text-[10px] uppercase tracking-[0.1em] text-white/55";

export const buttonClass = {
  primary:
    "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-ember px-5 text-sm font-semibold text-forge transition hover:bg-[#ff6a43] disabled:cursor-wait disabled:opacity-60",
  secondary:
    "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-white/[0.12] px-4 text-sm font-semibold text-white/85 transition hover:border-white/25 hover:text-white disabled:cursor-wait disabled:opacity-60",
  quiet:
    "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-white/60 transition hover:bg-white/[0.05] hover:text-white disabled:opacity-50",
  danger:
    "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/[0.06] px-3 text-xs font-semibold text-red-300 transition hover:border-red-500/40 hover:bg-red-500/10 disabled:cursor-wait disabled:opacity-55",
};

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: ReactNode;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="flex flex-col justify-between gap-6 border-b border-white/[0.07] pb-8 md:flex-row md:items-end">
      <div className="min-w-0">
        {eyebrow && (
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-white/55">{eyebrow}</p>
        )}
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-sm leading-6 text-white/60">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </section>
  );
}

export function Panel({
  title,
  action,
  aside,
  children,
  className,
}: {
  title: ReactNode;
  action?: { label: string; href: string };
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={clsx("overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02]", className)}>
      <div className="flex min-h-14 items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-3 sm:px-6">
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        {action && (
          <Link href={action.href} className="shrink-0 text-xs font-semibold text-ember transition hover:text-white">
            {action.label} →
          </Link>
        )}
        {aside}
      </div>
      {children}
    </section>
  );
}

export function Stat({
  label,
  value,
  detail,
  href,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  href?: string;
  tone?: "default" | "alert" | "good";
}) {
  const body = (
    <>
      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/55">{label}</p>
      <p
        className={clsx(
          "mt-3 font-display text-3xl font-semibold tracking-[-0.03em] tabular-nums sm:text-4xl",
          tone === "alert" ? "text-ember" : tone === "good" ? "text-signal" : "text-white",
        )}
      >
        {value}
      </p>
      {detail && <p className="mt-1.5 text-xs leading-5 text-white/55">{detail}</p>}
    </>
  );
  const className = clsx(
    "block rounded-2xl border p-5 transition",
    tone === "alert" ? "border-ember/30 bg-ember/[0.06]" : "border-white/[0.07] bg-white/[0.02]",
  );
  return href ? (
    <Link href={href} className={clsx(className, "hover:border-white/[0.16] hover:bg-white/[0.04]")}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

const PILL_TONES = {
  neutral: "border-white/10 text-white/60",
  ember: "border-ember/30 bg-ember/[0.08] text-ember",
  signal: "border-signal/30 bg-signal/[0.07] text-signal",
  molten: "border-molten/30 bg-molten/[0.07] text-molten",
  red: "border-red-400/30 bg-red-500/[0.08] text-red-300",
  violet: "border-violet-300/25 bg-violet-400/[0.08] text-violet-200",
  sky: "border-sky-300/25 bg-sky-400/[0.08] text-sky-200",
};

export type PillTone = keyof typeof PILL_TONES;

export function Pill({ tone = "neutral", children, className }: { tone?: PillTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={clsx(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em]",
        PILL_TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export const STAGE_TONES: Record<string, PillTone> = {
  lead: "sky",
  proposal: "violet",
  active: "ember",
  review: "molten",
  delivered: "signal",
  maintenance: "signal",
  paused: "neutral",
  lost: "red",
};

export function StatusDot({ state }: { state: "up" | "down" | "unknown" }) {
  return (
    <span className="relative inline-flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
      {state === "up" && <span className="absolute inset-0 animate-ping rounded-full bg-signal/50" />}
      <span
        className={clsx(
          "relative inline-flex h-2.5 w-2.5 rounded-full",
          state === "up" ? "bg-signal" : state === "down" ? "bg-red-400" : "bg-white/25",
        )}
      />
    </span>
  );
}

export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="px-6 py-12 text-center">
      <p className="text-sm text-white/50">{message}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function timeAgo(iso: string | Date) {
  const time = new Date(iso).getTime();
  const seconds = Math.round((Date.now() - time) / 1000);
  if (seconds < 0) {
    const ahead = -seconds;
    const days = Math.round(ahead / 86_400);
    if (days >= 1) return `in ${days}d`;
    const hours = Math.round(ahead / 3600);
    return hours >= 1 ? `in ${hours}h` : "soon";
  }
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return days < 30 ? `${days}d ago` : shortDate(iso);
}

/** Admin dates read in studio time, so the server render and the browser agree. */
export const ADMIN_TIME_ZONE = "Africa/Lagos";

export function shortDate(iso: string | Date | null | undefined, withYear = false) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: ADMIN_TIME_ZONE,
    ...(withYear ? { year: "numeric" } : {}),
  });
}

export function fullDateTime(iso: string | Date) {
  return new Date(iso).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: ADMIN_TIME_ZONE,
  });
}

/** "₦1.2m" style for tight spaces; falls back to the full amount below 10k. */
export function compactMoney(cents: number, currency: string) {
  const amount = cents / 100;
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      notation: amount >= 10_000 ? "compact" : "standard",
      maximumFractionDigits: amount >= 10_000 ? 1 : 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-GB")}`;
  }
}

export function MoneyList({ rows, empty = "—" }: { rows: { currency: string; cents: number }[]; empty?: string }) {
  if (!rows.length) return <>{empty}</>;
  return (
    <>
      {rows.map((row, index) => (
        <span key={row.currency}>
          {index > 0 && <span className="text-white/30"> · </span>}
          {compactMoney(row.cents, row.currency)}
        </span>
      ))}
    </>
  );
}

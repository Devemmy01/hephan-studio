import { ArrowIcon, ButtonLink } from "@/components/ui/Button";

type HeroAction = {
  label: string;
  href: string;
};

interface InteriorHeroProps {
  eyebrow: string;
  title: string;
  accent?: string;
  description: string;
  primaryAction?: HeroAction;
  secondaryAction?: HeroAction;
  /** Short facts shown in a row under the hero, e.g. ["Strategy", "Design"]. */
  signals?: string[];
  /** Label for the signals row. */
  note?: string;
}

// Editorial page hero for interior pages: left-aligned, generous, quiet grid behind.
export default function InteriorHero({
  eyebrow,
  title,
  accent,
  description,
  primaryAction,
  secondaryAction,
  signals = [],
  note,
}: InteriorHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div aria-hidden="true" className="mk-grid mk-fade-top pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-56 h-[520px] w-[720px] rounded-full bg-[radial-gradient(closest-side,rgba(255,75,31,0.12),transparent)]" />
      <div className="relative mx-auto max-w-[1280px] px-4 pb-16 pt-16 md:px-8 md:pb-24 md:pt-28">
        <p className="mk-rise flex items-center gap-3 font-mono text-label uppercase text-muted">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ember" />
          {eyebrow}
        </p>
        <h1 className="mk-display mk-rise mk-rise-1 mt-7 max-w-5xl text-[clamp(2.75rem,7vw,6rem)] text-fg">
          {title}
          {accent ? <span className="block text-muted">{accent}</span> : null}
        </h1>
        <p className="mk-rise mk-rise-2 mt-8 max-w-2xl text-body text-muted md:text-body-lg">{description}</p>

        {primaryAction || secondaryAction ? (
          <div className="mk-rise mk-rise-3 mt-10 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            {primaryAction ? (
              <ButtonLink href={primaryAction.href} size="lg">
                {primaryAction.label}
                <ArrowIcon />
              </ButtonLink>
            ) : null}
            {secondaryAction ? (
              <ButtonLink href={secondaryAction.href} variant="secondary" size="lg">
                {secondaryAction.label}
              </ButtonLink>
            ) : null}
          </div>
        ) : null}

        {signals.length > 0 ? (
          <div className="mk-rise mk-rise-4 mt-14 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:gap-8">
            {note ? <span className="eyebrow shrink-0">{note}</span> : null}
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-body-sm text-fg">
              {signals.map((signal) => (
                <li key={signal} className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-muted" />
                  {signal}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}

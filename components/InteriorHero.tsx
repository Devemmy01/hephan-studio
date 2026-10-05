import { ArrowIcon, ButtonLink } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Card";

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
  signals?: string[];
  note?: string;
}

export default function InteriorHero({
  eyebrow,
  title,
  accent,
  description,
  primaryAction,
  secondaryAction,
  signals = ["Software", "Hardware", "One team"],
  note = "Product studio",
}: InteriorHeroProps) {
  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-[1280px] px-4 pb-16 pt-14 md:px-8 md:pb-24 md:pt-20">
        <div className="mx-auto max-w-4xl text-center">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-6 text-balance font-display text-display-sm font-semibold text-fg md:text-display-lg">
            {title}
            {accent ? <span className="block text-muted">{accent}</span> : null}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-body text-muted md:text-body-lg">{description}</p>

          {primaryAction || secondaryAction ? (
            <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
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
            <div className="mx-auto mt-12 flex max-w-xl flex-col items-center gap-4 border-t border-border pt-8">
              <span className="eyebrow">{note}</span>
              <ul className="flex flex-wrap items-center justify-center gap-2 text-muted">
                {signals.map((signal) => (
                  <li key={signal}>
                    <Tag>{signal}</Tag>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

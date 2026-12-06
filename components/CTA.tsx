import Reveal from "@/components/Reveal";
import { ArrowIcon, ButtonLink } from "@/components/ui/Button";

interface CTAProps {
  headline: string;
  subtext?: string;
  eyebrow?: string;
  primaryCTA: { label: string; href: string };
  secondaryCTA?: { label: string; href: string };
  id?: string;
}

// Closing call to action: a dark stage in both themes, one ember action.
export default function CTA({ headline, subtext, eyebrow, primaryCTA, secondaryCTA, id = "cta-title" }: CTAProps) {
  return (
    <section aria-labelledby={id}>
      <Reveal>
        <div className="relative overflow-hidden rounded-stage border border-white/10 bg-forge px-6 py-16 text-ash md:px-16 md:py-24">
          <div aria-hidden="true" className="mk-grid-dark mk-fade-y pointer-events-none absolute inset-0 opacity-70" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-40 h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(255,75,31,0.32),transparent)]" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 left-1/4 h-[420px] w-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(255,176,59,0.1),transparent)]" />
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="pointer-events-none absolute -bottom-20 right-10 hidden h-72 w-72 text-ash opacity-[0.035] md:block"
          >
            <g fill="none" stroke="currentColor" strokeWidth="18">
              <path d="M30 104V24" />
              <path d="M30 76H44L56 64H90" />
              <path d="M90 104V36" />
            </g>
            <circle cx="30" cy="18" r="12" fill="currentColor" />
            <circle cx="90" cy="25" r="10.5" fill="none" stroke="currentColor" strokeWidth="9" />
          </svg>

          <div className="relative z-10 max-w-3xl">
            {eyebrow && (
              <p className="flex items-center gap-3 font-mono text-label uppercase text-steel">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ember" />
                {eyebrow}
              </p>
            )}
            <h2
              id={id}
              className="mt-5 text-balance font-display text-[clamp(2.25rem,5.5vw,4.5rem)] font-semibold leading-[1] tracking-[-0.045em] text-ash"
            >
              {headline}
            </h2>
            {subtext && <p className="mt-6 max-w-2xl text-body text-steel md:text-body-lg">{subtext}</p>}
          </div>
          <div className="relative z-10 mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={primaryCTA.href} size="lg">
              {primaryCTA.label}
              <ArrowIcon />
            </ButtonLink>
            {secondaryCTA && (
              <ButtonLink href={secondaryCTA.href} size="lg" variant="onDark">
                {secondaryCTA.label}
              </ButtonLink>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

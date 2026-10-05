import Reveal from "@/components/Reveal";
import { ArrowIcon, ButtonLink } from "@/components/ui/Button";

interface CTAProps {
  headline: string;
  subtext?: string;
  primaryCTA: { label: string; href: string };
  secondaryCTA?: { label: string; href: string };
  id?: string;
}

// The ember CTA card. Forge ink on ember in both themes, one inverse button.
export default function CTA({ headline, subtext, primaryCTA, secondaryCTA, id = "cta-title" }: CTAProps) {
  return (
    <section aria-labelledby={id}>
      <Reveal>
        <div className="relative overflow-hidden rounded-card bg-ember px-6 py-14 text-forge md:px-16 md:py-20">
          <div className="relative z-10 max-w-2xl">
            <h2 id={id} className="text-balance font-display text-h2-sm font-semibold md:text-display-lg">
              {headline}
            </h2>
            {subtext && <p className="mt-5 text-body md:text-body-lg">{subtext}</p>}
          </div>
          <div className="relative z-10 mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={primaryCTA.href} variant="inverse" size="lg">
              {primaryCTA.label}
              <ArrowIcon />
            </ButtonLink>
            {secondaryCTA && (
              <ButtonLink
                href={secondaryCTA.href}
                size="lg"
                className="border border-forge/30 bg-transparent text-forge hover:bg-forge/10 focus-visible:outline-forge"
              >
                {secondaryCTA.label}
              </ButtonLink>
            )}
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="pointer-events-none absolute -bottom-10 -right-6 hidden h-72 w-72 text-forge opacity-10 md:block"
          >
            <g fill="none" stroke="currentColor" strokeWidth="18">
              <path d="M30 104V24" />
              <path d="M30 76H44L56 64H90" />
              <path d="M90 104V36" />
            </g>
            <circle cx="30" cy="18" r="12" fill="currentColor" />
            <circle cx="90" cy="25" r="10.5" fill="none" stroke="currentColor" strokeWidth="9" />
          </svg>
        </div>
      </Reveal>
    </section>
  );
}

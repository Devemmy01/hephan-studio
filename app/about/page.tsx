import type { Metadata } from "next";
import SectionWrapper from "@/components/SectionWrapper";
import CTA from "@/components/CTA";
import InteriorHero from "@/components/InteriorHero";
import { buildMetadata, buildWebPageJsonLd, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "About Hephan",
  description:
    "Hephan is an independent product studio. We build software first, then the hardware that runs it, with one small team from first spec to last release.",
  path: "/about",
  keywords: ["about Hephan", "independent product studio", "software and hardware studio"],
});

const jsonLd = buildWebPageJsonLd({
  path: "/about",
  name: "About Hephan",
  description:
    "Hephan is an independent product studio. We build software first, then the hardware that runs it.",
  pageType: "AboutPage",
  keywords: ["about Hephan", "independent product studio", "software and hardware studio"],
});

const teamValues = [
  {
    title: "Independence",
    description:
      "We are independent by intention. No venture metrics. No growth-at-all-costs mandate. Just the freedom to build exactly what we believe in.",
  },
  {
    title: "Long-term thinking",
    description:
      "We build for durability. The best tools are the ones you use for years. We design for that relationship.",
  },
  {
    title: "Small by choice",
    description:
      "We are deliberately small. Small teams make better products. They stay closer to the work, make faster decisions, and argue about fewer things.",
  },
  {
    title: "Craft over scale",
    description:
      "We think about quality of output more than quantity. A small number of excellent products beats a large number of mediocre ones every time.",
  },
];

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <InteriorHero
        eyebrow="About Hephan"
        title="Small studio."
        accent="Serious intent."
        description="Hephan is an independent product studio. We build software first, then the hardware that runs it."
        primaryAction={{ label: "Work with us", href: "/contact" }}
        secondaryAction={{ label: "See our products", href: "/products" }}
        signals={["Independent", "Software first", "Hardware next"]}
        note="Studio profile"
      />

      {/* Mission */}
      <SectionWrapper background="secondary" container="narrow">
        <p className="label-sm mb-6">Mission</p>
        <div className="space-y-5 text-charcoal-muted leading-relaxed text-base md:text-lg">
          <p>
            The goal is simple: build the whole thing, and build it well.
          </p>
          <p>
            We started as a software studio because we were tired of products that interrupted
            constantly, dashboards that showed everything and explained nothing, and apps built
            for engagement instead of use.
          </p>
          <p>
            We kept asking one question: what would this look like if it were built for the
            person using it? More and more, the answer reached past the screen. So we are
            building the hardware too.
          </p>
          <p>
            That is Hephan. Software first, then the hardware that runs it.
          </p>
        </div>
      </SectionWrapper>

      {/* Who we are */}
      <SectionWrapper background="default">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className="rounded-[2rem] border border-[color:var(--border-primary)] bg-[color:var(--bg-secondary)] p-6 md:p-8">
            <p className="label-sm mb-5">Who we are</p>
            <h2 className="heading-md text-charcoal mb-6 max-w-xl">
              Independent by design.
            </h2>
            <div className="space-y-5 text-charcoal-muted leading-relaxed">
              <p>
                Hephan is a small, independent product studio. We don't have investors
                pushing for scale. We don't have a mandate to grow user counts above all else.
              </p>
              <p>
                We have a philosophy we believe in and a set of problems we want to solve.
                The rest follows from that.
              </p>
              <p>
                Our team is small by design. We believe small teams build better products: they
                stay closer to the work, communicate faster, and hold quality to a higher standard
                because they can't hide behind process.
              </p>
              <p>
                Everything we build should earn its place in someone's life, not demand it.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-3 border-t border-[color:var(--border-primary)] pt-6">
              {[
                ["Small", "team"],
                ["Long", "view"],
                ["High", "craft"],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="text-2xl font-medium tracking-tight text-[color:var(--text-primary)] md:text-3xl">
                    {value}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[color:var(--text-tertiary)]">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {teamValues.map((value, index) => (
              <article
                key={value.title}
                className="group grid gap-5 rounded-[1.5rem] border border-[color:var(--border-primary)] bg-[color:var(--bg-secondary)] p-5 transition duration-300 hover:border-ember/45 sm:grid-cols-[72px_1fr]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[color:var(--border-primary)] bg-[color:var(--bg-primary)] text-sm font-semibold text-[color:var(--text-tertiary)] transition group-hover:text-accent-text">
                  0{index + 1}
                </div>
                <div>
                  <h3 className="mb-2 text-xl font-medium tracking-tight text-[color:var(--text-primary)]">
                    {value.title}
                  </h3>
                  <p className="max-w-xl text-sm leading-7 text-[color:var(--text-secondary)]">
                    {value.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </SectionWrapper>

      {/* Approach */}
      <SectionWrapper background="secondary" container="narrow">
        <p className="label-sm mb-6">Our approach</p>
        <h2 className="heading-md text-charcoal mb-8">
          How we work
        </h2>
        <div className="space-y-8">
          {[
            {
              step: "Start with the problem",
              detail:
                "Every product begins with a problem worth solving. Not an opportunity worth capitalising on. There's a difference. Problems have a human at the center. Opportunities often don't.",
            },
            {
              step: "Design by subtraction",
              detail:
                "We design by asking what we can remove, not what we can add. The right product is often the one that finds the most direct path between the person and the thing they're trying to do.",
            },
            {
              step: "Build with care",
              detail:
                "Craftsmanship matters. The details that users notice consciously and the ones they don't both matter. We take time on both.",
            },
            {
              step: "Ship and refine",
              detail:
                "We ship when something is good enough to be genuinely useful. Then we listen. Then we refine. Slowly, carefully, permanently.",
            },
          ].map(({ step, detail }, i) => (
            <div key={step} className="grid gap-4 border-t border-[color:var(--border-primary)] py-7 sm:grid-cols-[64px_1fr]">
              <div className="text-xs font-semibold text-accent-text">
                0{i + 1}
              </div>
              <div>
                <h3 className="font-semibold text-charcoal mb-2">{step}</h3>
                <p className="text-charcoal-muted leading-relaxed text-sm md:text-base">{detail}</p>
              </div>
            </div>
          ))}
        </div>
      </SectionWrapper>

      {/* CTA */}
      <SectionWrapper background="default" size="sm">
        <CTA
          headline="Want to build with us?"
          subtext="Tell us what you are making. We will tell you how we would build it."
          primaryCTA={{ label: "Start a project", href: "/contact" }}
          secondaryCTA={{ label: "Read the journal", href: "/journal" }}
        />
      </SectionWrapper>
    </>
  );
}

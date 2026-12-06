import type { Metadata } from "next";
import Link from "next/link";
import CTA from "@/components/CTA";
import InteriorHero from "@/components/InteriorHero";
import Reveal from "@/components/Reveal";
import { ModelDiagram } from "@/components/home/Visuals";
import { ArrowIcon, ButtonLink } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Card";
import SectionHeader from "@/components/ui/SectionHeader";
import { buildMetadata, buildWebPageJsonLd, serializeJsonLd } from "@/lib/seo";

const DESCRIPTION =
  "Hephan is a product studio. We build and run our own products, and we partner with founders and teams to build theirs: websites, web apps and mobile apps.";

export const metadata: Metadata = buildMetadata({
  title: "About Hephan",
  description: DESCRIPTION,
  path: "/about",
  keywords: ["about Hephan", "product studio", "software product studio", "venture studio"],
});

const jsonLd = buildWebPageJsonLd({
  path: "/about",
  name: "About Hephan",
  description: DESCRIPTION,
  pageType: "AboutPage",
  keywords: ["about Hephan", "product studio", "software product studio"],
});

const container = "mx-auto max-w-[1280px] px-4 md:px-8";

const engines = [
  {
    label: "Studio",
    title: "We build for partners.",
    body: "Founders and teams bring us an idea or a product that needs to grow up. We take it from spec to launch, then stay to run it.",
    points: ["Websites", "Web apps", "Mobile apps", "Product strategy and design"],
    href: "/contact",
    cta: "Start a project",
  },
  {
    label: "Products",
    title: "We build our own.",
    body: "We launch and run products of our own. They keep our skills sharp and prove our methods with real users before we bring them to you.",
    points: ["Hephan Academy", "MindFuel", "Chapread"],
    href: "/work",
    cta: "See our work",
  },
];

const portfolio = [
  { name: "Hephan Academy", kind: "Education", body: "Free, gamified coding courses with an AI tutor and a creator marketplace.", status: "Live", href: "/academy" },
  { name: "MindFuel", kind: "Community", body: "A personal growth network where people share what life is teaching them.", status: "Live", href: "/mindfuel" },
  { name: "Chapread", kind: "Publishing", body: "A home for people who write stories and people who read them, chapter by chapter.", status: null, href: "/work" },
];

const values = [
  ["Ownership", "We stay with what we build. We fix what breaks and keep it running long after launch."],
  ["Long-term thinking", "We build for durability. The best tools are the ones people use for years."],
  ["Small, focused team", "A small team stays close to the work, decides faster and holds a higher bar."],
  ["Quality compounds", "Clear decisions and clean code make every next release faster than the last."],
];

export default function AboutPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />

      <InteriorHero
        eyebrow="Company"
        title="We turn ideas"
        accent="into products."
        description="Hephan is a product studio. We build and run our own products, and we partner with founders and teams to build theirs."
        primaryAction={{ label: "Work with us", href: "/contact" }}
        secondaryAction={{ label: "Partner or invest", href: "/contact?topic=partnership" }}
        signals={["Websites", "Web apps", "Mobile apps", "Our own products"]}
        note="What we do"
      />

      {/* Mission */}
      <section aria-labelledby="mission-title" className="py-24 md:py-36">
        <div className={`${container} grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24`}>
          <Reveal>
            <SectionHeader id="mission-title" index="01" eyebrow="Mission" title="Build it well. Keep it working." />
          </Reveal>
          <Reveal delay={80}>
            <div className="space-y-6 text-body text-muted md:text-body-lg">
              <p className="font-display text-[clamp(1.4rem,2.4vw,1.9rem)] font-semibold leading-snug tracking-[-0.03em] text-fg">
                Most software gets built, launched and left. We build products that do one job well and
                keep working long after launch.
              </p>
              <p>
                That standard applies to everything we ship, ours or yours. We start with the problem,
                cut what doesn&apos;t earn its place, test with real people and stay on after release.
              </p>
              <p>
                Running our own products keeps us honest. We feel every slow page, every confusing step
                and every outage ourselves, so we design and build to avoid them.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Model */}
      <section aria-labelledby="model-title" className="mk-tint border-y border-border py-24 md:py-36">
        <div className={container}>
          <Reveal>
            <SectionHeader
              id="model-title"
              index="02"
              eyebrow="How the company works"
              title="Two engines. One team."
              body="Partner work and our own products feed each other. What we learn in one, we bring to the other."
            />
          </Reveal>
          <div className="mt-14 grid gap-4 md:mt-20 lg:grid-cols-[1fr_1fr_0.9fr] lg:items-stretch">
            {engines.map((engine, index) => (
              <Reveal key={engine.label} delay={index * 80} className="h-full">
                <article className="mk-card flex h-full flex-col rounded-card p-7 md:p-9">
                  <p className="font-mono text-label uppercase text-accent-text">{engine.label}</p>
                  <h3 className="mt-5 font-display text-h3 font-semibold tracking-display text-fg">{engine.title}</h3>
                  <p className="mt-3 text-body text-muted">{engine.body}</p>
                  <ul className="mt-6 flex-1 space-y-2.5 border-t border-border pt-5">
                    {engine.points.map((point) => (
                      <li key={point} className="flex items-center gap-3 text-body-sm text-fg">
                        <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ember" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <Link href={engine.href} className="mt-8 inline-flex items-center gap-2 text-body-sm font-medium text-fg underline-offset-4 hover:underline">
                    {engine.cta} <span aria-hidden="true">→</span>
                  </Link>
                </article>
              </Reveal>
            ))}
            <Reveal delay={160} className="flex items-center justify-center py-8 lg:py-0">
              <ModelDiagram />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Portfolio */}
      <section aria-labelledby="portfolio-title" className="py-24 md:py-36">
        <div className={container}>
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeader id="portfolio-title" index="03" eyebrow="Portfolio" title="Products we have built." />
            <ButtonLink href="/work" variant="secondary" className="self-start md:self-auto">
              See all work
            </ButtonLink>
          </Reveal>
          <ul className="mt-14 divide-y divide-border border-y border-border md:mt-20">
            {portfolio.map((item, index) => (
              <li key={item.name}>
                <Reveal delay={index * 60}>
                  <Link
                    href={item.href}
                    className="group grid items-center gap-4 py-8 md:grid-cols-[2.5rem_1.1fr_1.6fr_auto] md:gap-8"
                  >
                    <span className="font-mono text-label text-muted">0{index + 1}</span>
                    <span className="font-display text-[clamp(1.6rem,3vw,2.4rem)] font-semibold tracking-[-0.04em] text-fg transition-colors group-hover:text-accent-text">
                      {item.name}
                    </span>
                    <span className="text-body text-muted">{item.body}</span>
                    <span className="flex items-center gap-3">
                      {item.status && <Tag tone="live">{item.status}</Tag>}
                      <Tag className="text-muted">{item.kind}</Tag>
                      <span aria-hidden="true" className="text-muted transition-transform group-hover:translate-x-1">→</span>
                    </span>
                  </Link>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Values */}
      <section aria-labelledby="values-title" className="relative overflow-hidden bg-band py-24 text-ash md:py-36">
        <div aria-hidden="true" className="mk-grid-dark mk-fade-y pointer-events-none absolute inset-0 opacity-60" />
        <div className={`${container} relative`}>
          <Reveal>
            <SectionHeader id="values-title" index="04" eyebrow="What we value" title="How we hold the bar." onBand />
          </Reveal>
          <div className="mt-14 grid gap-px overflow-hidden rounded-card border border-white/10 bg-white/10 md:mt-20 md:grid-cols-2">
            {values.map(([title, body], index) => (
              <Reveal key={title} delay={index * 60} className="h-full">
                <div className="h-full bg-band p-8 md:p-10">
                  <p className="font-mono text-label uppercase text-ember">0{index + 1}</p>
                  <h3 className="mt-5 font-display text-h3 font-semibold tracking-display text-ash">{title}</h3>
                  <p className="mt-3 max-w-md text-body text-steel">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Partners and investors */}
      <section aria-labelledby="partners-title" className="py-24 md:py-36">
        <div className={`${container} grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-24`}>
          <Reveal>
            <SectionHeader
              id="partners-title"
              index="05"
              eyebrow="Partners and investors"
              title="Building for the long run."
              body="We are growing Hephan's own products alongside our partner work. If you back or partner with product companies, we would like to talk."
            />
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/contact?topic=partnership" size="lg">
                Talk to us
                <ArrowIcon />
              </ButtonLink>
              <ButtonLink href="/academy" variant="secondary" size="lg">
                See Hephan Academy
              </ButtonLink>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <dl className="mk-card divide-y divide-border rounded-card">
              {[
                ["Model", "Product studio: partner work and our own products"],
                ["Products", "Hephan Academy, MindFuel, Chapread"],
                ["Platforms", "Web, mobile and installable apps"],
                ["Revenue streams", "Partner projects, subscriptions, course sales"],
              ].map(([term, detail]) => (
                <div key={term} className="grid gap-1 p-6 sm:grid-cols-[10rem_1fr] sm:gap-6">
                  <dt className="font-mono text-label uppercase text-muted">{term}</dt>
                  <dd className="text-body text-fg">{detail}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <div className={`${container} pb-24 md:pb-32`}>
        <CTA
          eyebrow="Work with us"
          headline="Want to build with us?"
          subtext="Tell us what you are making. We will tell you how we would build it."
          primaryCTA={{ label: "Start a project", href: "/contact" }}
          secondaryCTA={{ label: "Read the journal", href: "/journal" }}
        />
      </div>
    </>
  );
}

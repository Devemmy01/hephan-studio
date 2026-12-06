import type { Metadata } from "next";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import InteriorHero from "@/components/InteriorHero";
import CTA from "@/components/CTA";
import { ArrowIcon, ButtonLink } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Card";
import SectionHeader from "@/components/ui/SectionHeader";
import { mindFuelPositioning } from "@/lib/ecosystem";
import { buildMetadata, buildProductJsonLd, buildWebPageJsonLd, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "MindFuel",
  description: `${mindFuelPositioning} Explore its reflection feed, thought cards, profiles, and calm reading experience.`,
  path: "/mindfuel",
  keywords: ["MindFuel", "reflection app", "personal growth community", "thought sharing app"],
  imageAlt: "MindFuel reflection and personal growth app",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    buildWebPageJsonLd({
      path: "/mindfuel",
      name: "MindFuel",
      description: `${mindFuelPositioning} Explore its reflection feed, thought cards, profiles, and calm reading experience.`,
      keywords: ["MindFuel", "reflection app", "personal growth network"],
    }),
    buildProductJsonLd({
      name: "MindFuel",
      path: "/mindfuel",
      description: mindFuelPositioning,
      image: "/mindfuel2.png",
      applicationCategory: "LifestyleApplication",
      sameAs: "https://www.mind-fuel.app",
    }),
  ],
};

const features = [
  {
    title: "Reflection Feed",
    description:
      "A quieter stream for lessons, ideas, notes, and thoughtful posts that deserve attention.",
  },
  {
    title: "Thought Cards",
    description:
      "Turn meaningful ideas into polished visual cards designed for sharing and saving.",
  },
  {
    title: "Personal Profiles",
    description:
      "A clean identity layer for people who want their words to feel considered.",
  },
  {
    title: "Real-Time Interactions",
    description:
      "Responsive product moments that keep conversation alive without overwhelming the experience.",
  },
  {
    title: "Premium Themes",
    description:
      "A visual system that gives reflection and reading a calmer, more expressive surface.",
  },
  {
    title: "Readable Interface",
    description:
      "Designed around clarity, pacing, and the simple pleasure of staying with a thought.",
  },
];

const container = "mx-auto max-w-[1280px] px-4 md:px-8";

const facts: Array<[string, string]> = [
  ["Category", "Personal growth network"],
  ["Platform", "Installable web app (PWA)"],
  ["Our role", "Strategy, design, build, run"],
  ["Status", "Live at mind-fuel.app"],
];

export default function MindFuelPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />

      <InteriorHero
        eyebrow="Our product · MindFuel"
        title="Life teaches."
        accent="MindFuel remembers."
        description="Document what life is teaching you, share useful reflections, and grow alongside people choosing intention over noise."
        primaryAction={{ label: "Visit MindFuel", href: "https://www.mind-fuel.app" }}
        secondaryAction={{ label: "See all our work", href: "/work" }}
        signals={["Reflect", "Share perspective", "Grow together"]}
        note="What it's for"
      />

      {/* Showcase */}
      <section aria-label="MindFuel on desktop and mobile" className="pt-16 md:pt-24">
        <div className={container}>
          <Reveal variant="scale">
            <div className="relative overflow-hidden rounded-stage border border-white/10 bg-forge px-4 pb-0 pt-10 sm:px-10 md:px-16 md:pt-16">
              <div aria-hidden="true" className="mk-grid-dark mk-fade-y pointer-events-none absolute inset-0 opacity-60" />
              <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[-30%] h-[80%] w-[80%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(34,197,94,0.24),transparent)]" />
              <div className="relative mx-auto max-w-[1040px]">
                <Image
                  src="/mindfuel3.png"
                  alt="MindFuel profile and reflection history on a laptop"
                  width={1599}
                  height={918}
                  priority
                  sizes="(max-width: 1100px) 92vw, 1040px"
                  className="h-auto w-full"
                />
                <div className="absolute -bottom-2 right-[2%] hidden w-[22%] overflow-hidden rounded-[26px] border-[5px] border-[#2C2925] bg-black shadow-[0_30px_80px_rgba(0,0,0,0.6)] sm:block">
                  <Image src="/mindfuel2.png" alt="MindFuel reflections feed on a phone" width={499} height={1080} sizes="230px" className="h-auto w-full" />
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal className="mt-4">
            <dl className="mk-card grid overflow-hidden rounded-card sm:grid-cols-2 lg:grid-cols-4">
              {facts.map(([term, detail], index) => (
                <div
                  key={term}
                  className={`p-6 md:p-7 ${index > 0 ? "border-t border-border sm:border-t-0" : ""} ${index % 2 === 1 ? "sm:border-l sm:border-border" : ""} ${index >= 2 ? "sm:border-t lg:border-t-0" : ""} ${index > 0 ? "lg:border-l lg:border-border" : ""}`}
                >
                  <dt className="font-mono text-label uppercase text-muted">{term}</dt>
                  <dd className="mt-2 text-body text-fg">{detail}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Story */}
      <section aria-labelledby="story-title" className="py-24 md:py-36">
        <div className={`${container} grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20`}>
          <Reveal>
            <div className="flex gap-2">
              <Tag tone="live">Live</Tag>
              <Tag className="text-muted">Our product</Tag>
            </div>
            <SectionHeader id="story-title" index="01" eyebrow="The product" title="Built for reflection, not noise." className="mt-8" />
            <p className="mt-6 max-w-xl text-body text-muted md:text-body-lg">{mindFuelPositioning}</p>
            <p className="mt-4 max-w-xl text-body text-muted md:text-body-lg">
              A daily prompt gives everyone something worth thinking about. The feed stays calm by default,
              and the best ideas can become cards worth sharing.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="https://www.mind-fuel.app" variant="ink" target="_blank" rel="noopener noreferrer">
                Open MindFuel
                <ArrowIcon />
                <span className="sr-only"> (opens in a new tab)</span>
              </ButtonLink>
              <ButtonLink href="/journal" variant="secondary">
                Read the journal
              </ButtonLink>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="relative overflow-hidden rounded-stage border border-white/10 bg-forge p-3 md:p-4">
              <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(34,197,94,0.22),transparent)]" />
              <Image
                src="/mindfuel.png"
                alt="The MindFuel reflections feed on desktop"
                width={1536}
                height={931}
                sizes="(max-width: 1024px) 92vw, 640px"
                className="relative h-auto w-full rounded-[22px] border border-white/10"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Features */}
      <section aria-labelledby="features-title" className="mk-tint border-y border-border py-24 md:py-36">
        <div className={container}>
          <Reveal>
            <SectionHeader
              id="features-title"
              index="02"
              eyebrow="Experience"
              title="What MindFuel is built around."
              body="A small but complete social product: readable, expressive and calmer by default."
            />
          </Reveal>
          <div className="mt-14 grid gap-4 md:mt-20 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <Reveal key={feature.title} delay={index * 60} className="h-full">
                <article className="mk-card h-full rounded-card p-7 md:p-8">
                  <p className="font-mono text-label uppercase text-accent-text">0{index + 1}</p>
                  <h3 className="mt-5 font-display text-[22px] font-semibold leading-[28px] tracking-display text-fg">{feature.title}</h3>
                  <p className="mt-3 text-body text-muted">{feature.description}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <div className={`${container} py-24 md:py-32`}>
        <CTA
          eyebrow="Hephan Studio"
          headline="We built MindFuel end to end. We can build yours."
          subtext="Strategy, design, engineering and running it after launch, by one team."
          primaryCTA={{ label: "Start a project", href: "/contact" }}
          secondaryCTA={{ label: "Visit MindFuel", href: "https://www.mind-fuel.app" }}
        />
      </div>
    </>
  );
}

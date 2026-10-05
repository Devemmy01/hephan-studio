import type { Metadata } from "next";
import Link from "next/link";
import SectionWrapper from "@/components/SectionWrapper";
import CTA from "@/components/CTA";
import InteriorHero from "@/components/InteriorHero";
import { buildMetadata, buildWebPageJsonLd, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "How We Work",
  description:
    "How Hephan builds software and hardware: spec it, prototype it, test it where it will live, then ship it and keep it running.",
  path: "/philosophy",
  keywords: [
    "product studio method",
    "product development process",
    "software and hardware development",
    "prototyping",
    "field testing",
  ],
});

const jsonLd = buildWebPageJsonLd({
  path: "/philosophy",
  name: "How Hephan works",
  description:
    "The Hephan method for building focused products that do one job well, respect people's time, and keep working long after launch.",
  keywords: ["product development method", "product strategy", "software and hardware"],
});

const principles = [
  {
    number: "01",
    title: "We prioritize what matters.",
    body: "Every feature, button and line of code has to do a clear job. We build the core first and leave out the rest.",
  },
  {
    number: "02",
    title: "We validate before we scale.",
    body: "We build the right thing before we build it big. We test our guesses with real people and change course when they prove us wrong. Growth follows good work. It is not the goal.",
  },
  {
    number: "03",
    title: "We respect the user's time.",
    body: "The best interaction is the one that gets the job done fastest. We design for clarity, so people finish what they came to do and get on with their day. We build for use, not for engagement.",
  },
  {
    number: "04",
    title: "We build things that last.",
    body: "Software should be fast and reliable. Hardware should survive the real world. We test both where they will actually be used, not just on our desks.",
  },
  {
    number: "05",
    title: "We take ownership of the outcome.",
    body: "Shipping is not the finish line. We stay with what we build, fix what breaks and keep it running after launch.",
  },
];

export default function PhilosophyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <InteriorHero
        eyebrow="Our method"
        title="Less noise."
        accent="Better products."
        description="We build focused products that do one job well, respect people’s time, and keep working long after launch."
        primaryAction={{ label: "See what we build", href: "/products" }}
        secondaryAction={{ label: "Read our thinking", href: "/journal" }}
        signals={["Spec", "Prototype", "Field test", "Ship"]}
        note="Product principles"
      />

      {/* Full philosophy statement */}
      <SectionWrapper background="secondary" container="narrow">
        <div className="space-y-6 text-lg text-charcoal-muted leading-loose">
          <p>
            Every Hephan product starts with a <strong className="text-charcoal font-medium">spec</strong>,
            gets a rough <strong className="text-charcoal font-medium">prototype</strong> fast, and is{" "}
            <strong className="text-charcoal font-medium">tested where it will live</strong> before it ships.
          </p>
          <p>
            Technology is everywhere. Products that do one job well are still rare. That is the
            gap we work in.
          </p>
          <p>
            Building is rarely the hard part now. Deciding what to build, and finishing it, is.
          </p>
          <blockquote className="my-10 border-l-2 border-ember pl-6 font-display text-2xl leading-9 text-[color:var(--text-primary)]">
            We test before we scale.<br />
            We finish what we start.
          </blockquote>
          <p>
            These are not slogans. Every product decision passes through them. If a feature does
            not earn its place, it does not ship. If a step gets in the way, we redesign it until it
            doesn&apos;t. If a product tries to do too much, we cut it back until it does one thing well.
          </p>
          <p>
            Our test is simple: does this do the job, and is it easy to use?
          </p>
          <p>
            That question shapes everything we build.
          </p>
        </div>
      </SectionWrapper>

      {/* Principles */}
      <SectionWrapper background="default">
        <div className="mb-14 max-w-3xl">
          <p className="label-sm mb-4">How we work</p>
          <h2 className="heading-lg text-charcoal">Five principles</h2>
        </div>

        <div className="border-b border-[color:var(--border-primary)]">
          {principles.map((principle) => (
            <article
              key={principle.number}
              className="group grid grid-cols-1 gap-4 border-t border-[color:var(--border-primary)] py-9 transition-colors duration-300 md:grid-cols-[100px_1fr] md:gap-10 md:px-5"
            >
              <div className="text-4xl font-medium text-[color:var(--text-tertiary)] group-hover:text-accent-text
                              transition-colors duration-300 tabular-nums tracking-tight">
                {principle.number}
              </div>
              <div>
                <h3 className="heading-sm mb-3 group-hover:text-accent-text
                               transition-colors duration-200">
                  {principle.title}
                </h3>
                <p className="text-charcoal-muted leading-relaxed text-base md:text-lg">
                  {principle.body}
                </p>
              </div>
            </article>
          ))}
        </div>
      </SectionWrapper>

      {/* On building */}
      <SectionWrapper background="secondary" container="narrow">
        <p className="label-sm mb-6">On building</p>
        <h2 className="heading-md text-charcoal mb-6">
          Why we build at all
        </h2>
        <div className="space-y-5 text-charcoal-muted leading-relaxed text-base md:text-lg">
          <p>
            The world does not need more software. It needs better products.
          </p>
          <p>
            Products that fit the way people already work. Software that is useful without being
            complicated. Devices that do their job and stay out of the way.
          </p>
          <p>
            Getting the details right, on the screen and in the hand, is the work. That is where we
            spend our time.
          </p>
        </div>
        <div className="mt-10 flex flex-col sm:flex-row gap-4">
          <Link href="/products" className="btn-primary">
            See what we build
          </Link>
          <Link href="/journal" className="btn-secondary">
            Read the journal
          </Link>
        </div>
      </SectionWrapper>

      {/* CTA */}
      <SectionWrapper background="default" size="sm">
        <CTA
          headline="Ready to build something that works?"
          subtext="We take on a small number of projects at a time. Tell us about yours."
          primaryCTA={{ label: "Start a project", href: "/contact" }}
        />
      </SectionWrapper>
    </>
  );
}

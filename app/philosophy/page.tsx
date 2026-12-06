import type { Metadata } from "next";
import Link from "next/link";
import CTA from "@/components/CTA";
import InteriorHero from "@/components/InteriorHero";
import Reveal from "@/components/Reveal";
import SectionHeader from "@/components/ui/SectionHeader";
import { buildMetadata, buildWebPageJsonLd, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "How We Work",
  description:
    "How Hephan builds products: spec it, prototype it, test it where it will live, then ship it and keep it running.",
  path: "/philosophy",
  keywords: [
    "product studio method",
    "product development process",
    "software product development",
    "prototyping",
    "field testing",
  ],
});

const jsonLd = buildWebPageJsonLd({
  path: "/philosophy",
  name: "How Hephan works",
  description:
    "The Hephan method for building focused products that do one job well, respect people's time, and keep working long after launch.",
  keywords: ["product development method", "product strategy", "software development"],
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
    body: "Software should be fast, reliable and still working years from now. We test it where it will actually be used, not just on our desks.",
  },
  {
    number: "05",
    title: "We take ownership of the outcome.",
    body: "Shipping is not the finish line. We stay with what we build, fix what breaks and keep it running after launch.",
  },
];

const method = [
  { number: "01", title: "Spec it", body: "We write down what the product must do, and what it can skip. You agree to it before we build.", out: "A written spec and a plan" },
  { number: "02", title: "Prototype it", body: "A rough, real version fast, so real people can use it and tell us what is wrong.", out: "A working prototype" },
  { number: "03", title: "Test it for real", body: "We use it where it will live, on the devices and networks people actually have, and fix what breaks.", out: "Field-tested software" },
  { number: "04", title: "Ship it, keep it running", body: "We release it, watch it closely and keep improving it. Launch is the start, not the finish.", out: "A live product we stay on" },
];

const container = "mx-auto max-w-[1280px] px-4 md:px-8";

export default function PhilosophyPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />

      <InteriorHero
        eyebrow="Approach"
        title="Less noise."
        accent="Better products."
        description="We build focused products that do one job well, respect people's time, and keep working long after launch."
        primaryAction={{ label: "Start a project", href: "/contact" }}
        secondaryAction={{ label: "See what we build", href: "/work" }}
        signals={["Spec", "Prototype", "Field test", "Ship"]}
        note="The method"
      />

      {/* Statement */}
      <section aria-labelledby="statement-title" className="py-24 md:py-36">
        <div className={`${container} grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24`}>
          <Reveal>
            <SectionHeader id="statement-title" index="01" eyebrow="Why we work this way" title="Building is easy now. Deciding is hard." />
          </Reveal>
          <Reveal delay={80}>
            <div className="space-y-6 text-body text-muted md:text-body-lg">
              <p>
                Technology is everywhere. Products that do one job well are still rare. That is the gap we
                work in. Deciding what to build, and finishing it, is the real work.
              </p>
              <blockquote className="border-l-2 border-ember py-1 pl-6 font-display text-[clamp(1.5rem,2.6vw,2.1rem)] font-semibold leading-snug tracking-[-0.03em] text-fg">
                We test before we scale.
                <br />
                We finish what we start.
              </blockquote>
              <p>
                Every product decision passes through that. If a feature does not earn its place, it does
                not ship. If a step gets in the way, we redesign it. If a product tries to do too much, we
                cut it back until it does one thing well.
              </p>
              <p>Our test is simple: does this do the job, and is it easy to use?</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Method */}
      <section aria-labelledby="method-title" className="mk-tint border-y border-border py-24 md:py-36">
        <div className={container}>
          <Reveal>
            <SectionHeader
              id="method-title"
              index="02"
              eyebrow="The method"
              title="Four steps, on every product."
              body="The same loop whether the product is ours or yours. Each step ends with something you can see and use."
            />
          </Reveal>
          <div className="mt-14 grid gap-4 md:mt-20 md:grid-cols-2 lg:grid-cols-4">
            {method.map((step, index) => (
              <Reveal key={step.number} delay={index * 70} className="h-full">
                <article className="mk-card flex h-full flex-col rounded-card p-7">
                  <p className="font-mono text-label uppercase text-accent-text">{step.number}</p>
                  <h3 className="mt-5 font-display text-h3 font-semibold tracking-display text-fg">{step.title}</h3>
                  <p className="mt-3 flex-1 text-body text-muted">{step.body}</p>
                  <p className="mt-6 border-t border-border pt-4 text-body-sm text-fg">
                    <span className="eyebrow mr-2">You get</span>
                    {step.out}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Principles */}
      <section aria-labelledby="principles-title" className="py-24 md:py-36">
        <div className={container}>
          <Reveal>
            <SectionHeader id="principles-title" index="03" eyebrow="Principles" title="Five rules we build by." />
          </Reveal>
          <ol className="mt-14 border-b border-border md:mt-20">
            {principles.map((principle, index) => (
              <li key={principle.number}>
                <Reveal delay={index * 50}>
                  <article className="group grid gap-4 border-t border-border py-10 md:grid-cols-[120px_0.9fr_1.1fr] md:gap-10">
                    <p className="mk-tabular font-display text-[40px] font-semibold leading-none tracking-[-0.04em] text-muted transition-colors duration-300 group-hover:text-accent-text">
                      {principle.number}
                    </p>
                    <h3 className="font-display text-h3 font-semibold tracking-display text-fg">{principle.title}</h3>
                    <p className="text-body text-muted md:text-body-lg">{principle.body}</p>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* On building */}
      <section aria-labelledby="building-title" className="relative overflow-hidden bg-band py-24 text-ash md:py-36">
        <div aria-hidden="true" className="mk-grid-dark mk-fade-y pointer-events-none absolute inset-0 opacity-60" />
        <div className={`${container} relative grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24`}>
          <Reveal>
            <SectionHeader id="building-title" index="04" eyebrow="On building" title="Why we build at all." onBand />
          </Reveal>
          <Reveal delay={80}>
            <div className="space-y-6 text-body text-steel md:text-body-lg">
              <p className="font-display text-[clamp(1.4rem,2.4vw,1.9rem)] font-semibold leading-snug tracking-[-0.03em] text-ash">
                The world does not need more software. It needs better products.
              </p>
              <p>
                Products that fit the way people already work. Software that is useful without being
                complicated. Tools that do their job and stay out of the way.
              </p>
              <p>Getting the details right is the work. That is where we spend our time.</p>
              <Link href="/journal" className="inline-flex items-center gap-2 font-medium text-ash underline-offset-4 hover:underline">
                Read the journal <span aria-hidden="true">→</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <div className={`${container} py-24 md:py-32`}>
        <CTA
          eyebrow="Start a project"
          headline="Ready to build something that works?"
          subtext="We take on a small number of projects at a time. Tell us about yours."
          primaryCTA={{ label: "Start a project", href: "/contact" }}
        />
      </div>
    </>
  );
}

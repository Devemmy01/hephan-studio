import type { Metadata } from "next";
import Link from "next/link";
import BlogCard from "@/components/BlogCard";
import CTA from "@/components/CTA";
import Reveal from "@/components/Reveal";
import HeroVisual from "@/components/home/HeroVisual";
import {
  AcademyQuestVisual,
  MobileVisual,
  ModelDiagram,
  ProductWordmarks,
  WebAppVisual,
  WebsiteVisual,
} from "@/components/home/Visuals";
import { ArrowIcon, ButtonLink } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Card";
import SectionHeader from "@/components/ui/SectionHeader";
import WorkCard from "@/components/ui/WorkCard";
import { projects } from "@/components/work/projects";
import dbConnect from "@/lib/mongodb";
import { academyPositioning, mindFuelPositioning } from "@/lib/ecosystem";
import {
  SITE_URL,
  buildProductJsonLd,
  buildMetadata,
  buildWebPageJsonLd,
  serializeJsonLd,
} from "@/lib/seo";
import Post, { IPost } from "@/models/Post";

export const dynamic = "force-dynamic";

const HOME_TITLE = "Hephan: Ideas become products";
const HOME_DESCRIPTION =
  "Hephan is a product studio. We design, build and run websites, web apps and mobile apps, for our own products and for the teams we partner with.";

export const metadata: Metadata = {
  ...buildMetadata({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    path: "/",
    keywords: [
      "product studio",
      "custom software development studio",
      "web application development",
      "mobile app development",
      "website design and development",
    ],
    imageAlt: "Hephan, a product studio for websites, web apps and mobile apps.",
  }),
  title: { absolute: HOME_TITLE },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    buildWebPageJsonLd({
      path: "/",
      name: HOME_TITLE,
      description: HOME_DESCRIPTION,
      keywords: ["product studio", "web apps", "mobile apps", "Hephan Academy", "MindFuel"],
    }),
    {
      "@type": "ItemList",
      "@id": `${SITE_URL}/#products`,
      name: "Hephan products",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          item: { "@id": `${SITE_URL}/academy#softwareapplication` },
        },
        {
          "@type": "ListItem",
          position: 2,
          item: { "@id": `${SITE_URL}/mindfuel#softwareapplication` },
        },
      ],
    },
    buildProductJsonLd({
      name: "Hephan Academy",
      path: "/academy",
      description: academyPositioning,
      image: "/opengraph-image",
      applicationCategory: "EducationalApplication",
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

const services = [
  {
    title: "Websites",
    body: "Fast, clear sites that load quickly, read well on any screen and are built to be found.",
    points: ["Marketing and company sites", "Content, SEO and analytics", "Editing tools your team can use"],
    visual: <WebsiteVisual />,
  },
  {
    title: "Web apps",
    body: "The systems behind your business: dashboards, portals, marketplaces and internal tools.",
    points: ["Accounts, roles and payments", "Dashboards and admin consoles", "APIs and integrations"],
    visual: <WebAppVisual />,
  },
  {
    title: "Mobile apps",
    body: "Products people keep on their home screen, designed for thumbs and built to last.",
    points: ["Mobile-first product design", "Installable web apps (PWA)", "Notifications and offline use"],
    visual: <MobileVisual />,
  },
];

const disciplines = [
  ["Strategy", "We work out what the product must do, and how it reaches people, before code gets written."],
  ["Design", "Interfaces and design systems that hold together at every size, built so the product can grow."],
  ["Engineering", "Fast, durable web and mobile apps, from the first version to the systems behind them."],
  ["AI", "AI that does a real job inside the product, like tutoring or grading, not decoration."],
];

const steps = [
  { number: "01", title: "Spec", body: "We write down what it must do, and agree on it before we build." },
  { number: "02", title: "Prototype", body: "A rough, real version fast, in the hands of real users." },
  { number: "03", title: "Field test", body: "We use it where it will live, and fix what breaks." },
  { number: "04", title: "Ship and run", body: "We release it and keep it running. Updates don't stop at launch." },
];

const principles = [
  ["We prioritize what matters.", "Every feature has to do a clear job. We build the core first and leave out the rest."],
  ["We validate before we scale.", "We test our guesses with real people and change course when they prove us wrong."],
  ["We respect people's time.", "We design for clarity, so people finish what they came to do and get on with their day."],
  ["We build things that last.", "Fast, reliable software that still works years from now, tested where it will be used."],
  ["We own the outcome.", "Shipping is not the finish line. We stay with what we build, fix what breaks and keep it running."],
];

const container = "mx-auto max-w-[1280px] px-4 md:px-8";

export default async function HomePage() {
  let latestPosts: IPost[] = [];

  try {
    await dbConnect();
    latestPosts = (await Post.find({ published: true })
      .sort({ createdAt: -1 })
      .limit(3)
      .lean()) as unknown as IPost[];
  } catch (error) {
    console.warn("Homepage rendered without latest journal posts.", error);
  }

  const academy = projects.find((p) => p.name === "Hephan Academy");
  const otherWork = projects.filter((p) => p.name !== "Hephan Academy");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      {/* 1. Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="mk-grid mk-fade-top pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[-280px] h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,75,31,0.14),transparent)]" />
        <div className={`${container} relative pb-16 pt-14 md:pb-24 md:pt-24`}>
          <div className="mx-auto max-w-5xl text-center">
            <Link
              href="/academy"
              className="mk-rise group inline-flex items-center gap-3 rounded-full border border-border bg-surface py-1.5 pl-1.5 pr-4 text-body-sm text-muted backdrop-blur transition-colors duration-200 hover:border-muted hover:text-fg"
            >
              <span className="rounded-full bg-fg px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-label text-bg">New</span>
              Hephan Academy is live
              <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
            </Link>
            <h1 className="mk-display mk-rise mk-rise-1 mt-8 text-[clamp(3rem,9vw,7.25rem)] text-fg">
              Ideas become products<span className="text-ember">.</span>
            </h1>
            <p className="mk-rise mk-rise-2 mx-auto mt-7 max-w-2xl text-body text-muted md:text-body-lg">
              Hephan is a product studio. We design, build and run websites, web apps and mobile
              apps, for our own products and for the teams we partner with.
            </p>
            <div className="mk-rise mk-rise-3 mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <ButtonLink href="/contact" size="lg">
                Start a project
                <ArrowIcon />
              </ButtonLink>
              <ButtonLink href="#work" variant="secondary" size="lg">
                See our work
              </ButtonLink>
            </div>
          </div>

          <div className="mk-rise mk-rise-4 relative mt-16 md:mt-20">
            <div aria-hidden="true" className="pointer-events-none absolute -inset-x-8 -bottom-10 top-1/3 rounded-full bg-[radial-gradient(closest-side,rgba(255,75,31,0.16),transparent)] blur-2xl" />
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* 2. Proof */}
      <section aria-label="Products built by Hephan" className="border-y border-border mk-tint">
        <div className={`${container} flex flex-col items-center gap-6 py-10 md:flex-row md:justify-between md:py-12`}>
          <p className="eyebrow shrink-0 text-center md:text-left">Designed, built and run by Hephan</p>
          <ProductWordmarks />
        </div>
      </section>

      {/* 3. Services */}
      <section id="services" aria-labelledby="services-title" className="scroll-mt-24 py-24 md:py-36">
        <div className={container}>
          <Reveal className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-end">
            <SectionHeader
              id="services-title"
              index="01"
              eyebrow="What we build"
              title="Software that does the job, and keeps doing it."
            />
            <p className="max-w-xl text-body text-muted md:text-body-lg lg:justify-self-end">
              One team takes your product from first spec to live release, then stays to run it.
              No hand-offs, no lost context.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-4 md:mt-20 md:grid-cols-3">
            {services.map((service, index) => (
              <Reveal key={service.title} delay={index * 70} className="h-full">
                <article className="mk-card group flex h-full flex-col overflow-hidden rounded-card p-2">
                  <div className="relative flex h-60 items-center justify-center overflow-hidden rounded-[18px] bg-forge">
                    <div aria-hidden="true" className="mk-grid-dark absolute inset-0 opacity-60" />
                    <div aria-hidden="true" className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[radial-gradient(closest-side,rgba(255,75,31,0.3),transparent)]" />
                    <div className="relative flex w-full justify-center transition-transform duration-500 ease-out group-hover:-translate-y-1">
                      {service.visual}
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col px-5 pb-6 pt-6">
                    <h3 className="font-display text-h3 font-semibold tracking-display text-fg">{service.title}</h3>
                    <p className="mt-3 text-body text-muted">{service.body}</p>
                    <ul className="mt-6 space-y-2.5 border-t border-border pt-5">
                      {service.points.map((point) => (
                        <li key={point} className="flex items-center gap-3 text-body-sm text-fg">
                          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ember" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-4">
            <dl className="mk-card grid overflow-hidden rounded-card sm:grid-cols-2 lg:grid-cols-4">
              {disciplines.map(([term, detail], index) => (
                <div
                  key={term}
                  className={`p-6 md:p-8 ${index > 0 ? "border-t border-border sm:border-t-0" : ""} ${index % 2 === 1 ? "sm:border-l sm:border-border" : ""} ${index >= 2 ? "sm:border-t lg:border-t-0" : ""} ${index > 0 ? "lg:border-l lg:border-border" : ""}`}
                >
                  <dt className="font-mono text-label uppercase text-accent-text">{term}</dt>
                  <dd className="mt-3 text-body-sm text-muted md:text-body">{detail}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* 4. The model */}
      <section aria-labelledby="model-title" className="relative overflow-hidden border-y border-border mk-tint py-24 md:py-36">
        <div className={`${container} grid items-center gap-16 lg:grid-cols-[1fr_1fr] lg:gap-20`}>
          <Reveal>
            <SectionHeader
              id="model-title"
              index="02"
              eyebrow="Why Hephan"
              title="A studio that ships its own products."
              body="Most agencies only build for others. We also launch and run products of our own, so the advice you get comes from people who live with the same decisions you are about to make."
            />
            <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-border pt-8">
              {[
                ["3", "Products built in-house"],
                ["4", "Disciplines in one team"],
                ["0", "Hand-offs between teams"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd>
                    <span className="mk-tabular block font-display text-[clamp(1.6rem,3vw,2.5rem)] font-semibold leading-none tracking-[-0.04em] text-fg">
                      {value}
                    </span>
                    <span className="mt-2 block text-body-sm text-muted">{label}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={100}>
            <ModelDiagram />
          </Reveal>
        </div>
      </section>

      {/* 5. Work */}
      <section id="work" aria-labelledby="work-title" className="scroll-mt-24 py-24 md:py-36">
        <div className={container}>
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeader id="work-title" index="03" eyebrow="Selected work" title="Products in the world." />
            <ButtonLink href="/work" variant="secondary" className="self-start md:self-auto">
              All work
            </ButtonLink>
          </Reveal>

          {academy && (
            <Reveal className="mt-14 md:mt-20">
              <article className="mk-card grid overflow-hidden rounded-stage lg:grid-cols-[1fr_1.05fr]">
                <div className="flex flex-col justify-center p-8 md:p-12 lg:p-16">
                  <div className="flex flex-wrap gap-2">
                    <Tag tone="live">Live</Tag>
                    <Tag className="text-muted">Our product</Tag>
                  </div>
                  <h3 className="mt-6 font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-fg">
                    Hephan Academy
                  </h3>
                  <p className="mt-5 max-w-lg text-body text-muted md:text-body-lg">
                    Free coding courses that feel like a game: bite-sized lessons, streaks, leagues and
                    an AI tutor called Astra. Creators can publish and sell their own courses.
                  </p>
                  <dl className="mt-8 grid max-w-md grid-cols-2 gap-x-8 gap-y-4 border-t border-border pt-6 text-body-sm">
                    {[
                      ["Role", "Strategy, design, build, run"],
                      ["Platform", "Web and installable app"],
                      ["AI", "Tutoring and project review"],
                      ["Payments", "Subscriptions and creator payouts"],
                    ].map(([term, detail]) => (
                      <div key={term}>
                        <dt className="font-mono text-label uppercase text-muted">{term}</dt>
                        <dd className="mt-1 text-fg">{detail}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-10">
                    <ButtonLink href="/academy" variant="ink">
                      Explore Hephan Academy
                      <ArrowIcon />
                    </ButtonLink>
                  </div>
                </div>
                <div className="relative flex min-h-[420px] items-center justify-center overflow-hidden bg-forge p-8 md:p-12">
                  <div aria-hidden="true" className="mk-grid-dark absolute inset-0 opacity-60" />
                  <div aria-hidden="true" className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(closest-side,rgba(255,75,31,0.32),transparent)]" />
                  <div className="relative w-full max-w-[420px]">
                    <AcademyQuestVisual />
                  </div>
                </div>
              </article>
            </Reveal>
          )}

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {otherWork.map((item, index) => (
              <Reveal key={item.name} className="h-full" delay={index * 70}>
                <WorkCard {...item} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Process */}
      <section aria-labelledby="process-title" className="border-t border-border py-24 md:py-36">
        <div className={container}>
          <Reveal>
            <SectionHeader
              id="process-title"
              index="04"
              eyebrow="How we work"
              title="From idea to shipped, in four steps."
              body="The same loop on every product, ours or yours. Small steps, real users, then ship."
            />
          </Reveal>
          <Reveal className="mt-14 md:mt-20">
            <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
              <div aria-hidden="true" className="mk-hairline absolute left-0 right-0 top-[7px] hidden lg:block" />
              {steps.map((step) => (
                <li key={step.number} className="relative lg:pr-10">
                  <span aria-hidden="true" className="relative z-10 block h-[15px] w-[15px] rounded-full border-[3px] border-bg bg-ember shadow-[0_0_0_1px_var(--border)]" />
                  <p className="mt-6 font-mono text-label uppercase text-accent-text">{step.number}</p>
                  <h3 className="mt-3 font-display text-h3 font-semibold tracking-display text-fg">{step.title}</h3>
                  <p className="mt-3 max-w-xs text-body text-muted">{step.body}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* 7. Standards */}
      <section aria-labelledby="standards-title" className="relative overflow-hidden bg-band py-24 text-ash md:py-36">
        <div aria-hidden="true" className="mk-grid-dark mk-fade-y pointer-events-none absolute inset-0 opacity-60" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-0 h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(255,75,31,0.18),transparent)]" />
        <div className={`${container} relative`}>
          <Reveal>
            <SectionHeader
              id="standards-title"
              index="05"
              eyebrow="Our standard"
              title="Five rules every product passes through."
              onBand
            />
          </Reveal>
          <div className="mt-14 grid gap-px overflow-hidden rounded-card border border-white/10 bg-white/10 md:mt-20 md:grid-cols-2 lg:grid-cols-3">
            {principles.map(([title, body], index) => (
              <Reveal key={title} delay={index * 50} className="h-full">
                <div className="h-full bg-band p-7 md:p-9">
                  <p className="font-mono text-label uppercase text-ember">0{index + 1}</p>
                  <h3 className="mt-5 font-display text-[22px] font-semibold leading-[28px] tracking-display text-ash">{title}</h3>
                  <p className="mt-3 text-body text-steel">{body}</p>
                </div>
              </Reveal>
            ))}
            <div className="flex h-full flex-col justify-between bg-[#1f1c19] p-7 md:p-9">
              <p className="text-body text-steel">The full method, and why we work this way.</p>
              <Link href="/philosophy" className="mt-8 inline-flex items-center gap-2 font-medium text-ash underline-offset-4 hover:underline">
                Read how we work <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Journal */}
      <section aria-labelledby="journal-title" className="py-24 md:py-36">
        <div className={container}>
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeader id="journal-title" index="06" eyebrow="Journal" title="Notes from the studio." />
            <ButtonLink href="/journal" variant="secondary" className="self-start md:self-auto">
              All notes
            </ButtonLink>
          </Reveal>

          {latestPosts.length > 0 ? (
            <div className="mt-14 grid gap-4 md:grid-cols-3">
              {latestPosts.map((post, index) => (
                <Reveal key={post.slug} delay={index * 60} className="flex h-full">
                  <BlogCard
                    title={post.title}
                    slug={post.slug}
                    excerpt={post.excerpt}
                    tags={post.tags?.slice(0, 1)}
                    readingTime={post.readingTime}
                    createdAt={post.createdAt}
                    index={index}
                  />
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="mt-10 border-t border-border pt-6 text-body text-muted">
              New notes are on the way.{" "}
              <Link href="/journal" className="text-fg underline underline-offset-4">
                Visit the journal
              </Link>
            </p>
          )}
        </div>
      </section>

      {/* CTA */}
      <div className={`${container} pb-24 md:pb-32`}>
        <CTA
          eyebrow="Start a project"
          headline="Have an idea worth building?"
          subtext="Tell us what it should do. We will come back with how we would build it, and what it takes."
          primaryCTA={{ label: "Start a project", href: "/contact" }}
          secondaryCTA={{ label: "Partner or invest", href: "/contact?topic=partnership" }}
        />
      </div>
    </>
  );
}

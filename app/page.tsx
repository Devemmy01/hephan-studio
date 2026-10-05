import type { Metadata } from "next";
import Link from "next/link";
import BlogCard from "@/components/BlogCard";
import Reveal from "@/components/Reveal";
import HeroStage from "@/components/home/HeroStage";
import Nameplate from "@/components/home/Nameplate";
import { ArrowIcon, ButtonLink } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Card";
import FeatureCard from "@/components/ui/FeatureCard";
import SectionHeader from "@/components/ui/SectionHeader";
import Step from "@/components/ui/Step";
import WorkCard from "@/components/ui/WorkCard";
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

const HOME_TITLE = "Hephan: Build the whole thing";
const HOME_DESCRIPTION =
  "Hephan is a product studio. We build software first, then the hardware that runs it.";

export const metadata: Metadata = {
  ...buildMetadata({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    path: "/",
    keywords: [
      "product studio",
      "software and hardware product studio",
      "custom software development studio",
      "web application development",
      "connected hardware",
    ],
    imageAlt: "Hephan. Build the whole thing.",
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
      keywords: ["product studio", "software", "hardware", "Hephan Academy", "MindFuel"],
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
      image: "/og-image.png",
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

const subBrands = [
  {
    title: "Labs",
    body: "Free tools we built for our own work. Use them for yours.",
    href: "/tools",
  },
  {
    title: "Guides",
    body: "Short, practical field guides on building and selling online.",
    href: "/guides",
  },
  {
    title: "Academy",
    body: "Learn to code on a clear path, from first line to shipped project.",
    href: "/academy",
  },
];

const specs: [string, string][] = [
  ["Model", "HPN-H-001"],
  ["Class", "Connected device"],
  ["Software", "Written in-house"],
  ["Status", "In design"],
];

const steps: { number: string; title: string; lines: [string, string] }[] = [
  { number: "01", title: "Spec", lines: ["Write down what it must do.", "Agree on it before we build."] },
  { number: "02", title: "Prototype", lines: ["Make a rough version fast.", "Put it in real hands."] },
  { number: "03", title: "Field test", lines: ["Use it where it will live.", "Fix what breaks."] },
  { number: "04", title: "Ship", lines: ["Release it and keep it running.", "Updates don't stop at launch."] },
];

// TODO(confirm): StoryForge and ScrollHouse Radio copy and links are placeholders.
const work = [
  {
    name: "StoryForge",
    kind: "Web app",
    description: "A writing tool for shaping stories from first idea to finished draft.",
    note: "Case study soon",
  },
  {
    name: "ScrollHouse Radio",
    kind: "Audio",
    description: "An online radio station with live shows, schedules and a listening app.",
    note: "Case study soon",
  },
  {
    name: "MindFuel",
    kind: "Mobile app",
    description: "A personal growth network. People write down what life is teaching them and grow together.",
    href: "/mindfuel",
    image: { src: "/mindfuel2.png", alt: "MindFuel app screens on a phone" },
  },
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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      {/* 1. Hero */}
      <section className="pb-20 pt-16 md:pb-28 md:pt-24">
        <div className={container}>
          <div className="mx-auto max-w-5xl text-center">
            <p className="eyebrow">Product studio · Software + hardware</p>
            <h1 className="mt-6 text-balance font-display text-display-sm font-semibold text-fg md:text-display-lg lg:text-display-xl">
              Build the whole thing<span className="text-ember">.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-body text-muted md:text-body-lg">
              We make software first, then the hardware that runs it. One team and one
              standard, from the first line of code to the last screw.
            </p>
            <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <ButtonLink href="/contact" size="lg">
                Start a project
                <ArrowIcon />
              </ButtonLink>
              <ButtonLink href="#work" variant="secondary" size="lg">
                See our work
              </ButtonLink>
            </div>
          </div>

          <div className="mt-14 md:mt-20">
            <HeroStage />
          </div>
        </div>
      </section>

      {/* 2. Two halves */}
      <section aria-labelledby="halves-title" className="pb-24 md:pb-32">
        <div className={container}>
          <Reveal>
            <SectionHeader
              id="halves-title"
              eyebrow="What we make"
              title="Two halves. One product."
              body="Most teams stop at the screen. We build the app and the thing it talks to, so they work as one."
            />
          </Reveal>

          <div className="mt-12 grid gap-4 md:mt-16 md:grid-cols-2">
            <Reveal className="h-full">
              <FeatureCard
                title="Software"
                body="Web apps, mobile apps and the systems behind them. Designed, built and run by the same team."
                meta={<Tag tone="live">Live</Tag>}
              >
                <ul className="grid gap-2 font-mono text-label uppercase text-muted">
                  {["Web and mobile apps", "Back ends and APIs", "AI features that earn their place"].map((item) => (
                    <li key={item} className="flex items-center gap-3 border-t border-border pt-2">
                      <span className="h-1 w-1 rounded-full bg-fg" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </FeatureCard>
            </Reveal>
            <Reveal className="h-full" delay={80}>
              <FeatureCard
                title="Hardware"
                body="Devices that run on our own software. We are designing the first one now."
                meta={
                  <>
                    <Tag>Coming</Tag>
                    <Tag>HPN-H</Tag>
                  </>
                }
              >
                <ul className="grid gap-2 font-mono text-label uppercase text-muted">
                  {["Industrial design", "Electronics and firmware", "Field tested before it ships"].map((item) => (
                    <li key={item} className="flex items-center gap-3 border-t border-border pt-2">
                      <span className="h-1 w-1 rounded-full bg-fg" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </FeatureCard>
            </Reveal>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {subBrands.map((brand, index) => (
              <Reveal key={brand.href} className="h-full" delay={index * 60}>
                <FeatureCard size="sm" title={brand.title} body={brand.body} href={brand.href} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Showpiece band */}
      <section aria-labelledby="showpiece-title" className="bg-band py-24 text-ash md:py-32">
        <div className={`${container} grid items-center gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-20`}>
          <Reveal>
            <p className="eyebrow !text-steel">The first device</p>
            <h2
              id="showpiece-title"
              className="mt-4 text-balance font-display text-h2-sm font-semibold text-ash md:text-display-lg"
            >
              Software is the fire. Hardware is the metal.
            </h2>
            <p className="mt-6 max-w-xl text-body text-steel md:text-body-lg">
              Our first device is on the bench. It runs software we wrote, on hardware we
              designed, so nothing gets lost between the two.
            </p>
            <dl className="mt-10 max-w-md font-mono text-label uppercase">
              {specs.map(([term, value]) => (
                <div key={term} className="flex justify-between gap-6 border-t border-white/10 py-3">
                  <dt className="text-steel">{term}</dt>
                  <dd className="text-ash">{value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal className="flex justify-center lg:justify-end" delay={100}>
            <Nameplate />
          </Reveal>
        </div>
      </section>

      {/* 4. How we build */}
      <section aria-labelledby="process-title" className="py-24 md:py-32">
        <div className={container}>
          <Reveal>
            <SectionHeader
              id="process-title"
              eyebrow="How we build"
              title="Four steps. No shortcuts."
              body="The same loop for an app or a device. Small steps, real users, then ship."
            />
          </Reveal>
          <Reveal className="mt-12 md:mt-16">
            <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {steps.map((step) => (
                <Step key={step.number} {...step} />
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* 5. Work */}
      <section id="work" aria-labelledby="work-title" className="scroll-mt-24 pb-24 md:pb-32">
        <div className={container}>
          <Reveal>
            <SectionHeader
              id="work-title"
              eyebrow="Work"
              title="Things we have made."
            />
          </Reveal>
          <div className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3">
            {work.map((item, index) => (
              <Reveal key={item.name} className="h-full" delay={index * 60}>
                <WorkCard {...item} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Journal */}
      <section aria-labelledby="journal-title" className="pb-24 md:pb-32">
        <div className={container}>
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeader id="journal-title" eyebrow="Journal" title="Notes from the studio." />
            <ButtonLink href="/journal" variant="secondary" className="self-start md:self-auto">
              All notes
            </ButtonLink>
          </Reveal>

          {latestPosts.length > 0 ? (
            <div className="mt-12 grid gap-4 md:grid-cols-3">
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

      {/* 6. CTA */}
      <section aria-labelledby="cta-title" className="pb-24 md:pb-32">
        <div className={container}>
          <Reveal>
            <div className="relative overflow-hidden rounded-card bg-ember px-6 py-14 text-forge md:px-16 md:py-20">
              <div className="max-w-2xl">
                <h2 id="cta-title" className="text-balance font-display text-h2-sm font-semibold md:text-display-lg">
                  Have a product in mind?
                </h2>
                <p className="mt-5 text-body md:text-body-lg">
                  Tell us what it should do. We will tell you how we would build it, and what it
                  takes.
                </p>
              </div>
              <ButtonLink href="/contact" variant="inverse" size="lg" className="mt-10">
                Start a project
                <ArrowIcon />
              </ButtonLink>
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
        </div>
      </section>
    </>
  );
}

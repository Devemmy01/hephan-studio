import type { Metadata } from "next";
import CTA from "@/components/CTA";
import InteriorHero from "@/components/InteriorHero";
import Reveal from "@/components/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Card";
import { AcademyQuestVisual } from "@/components/home/Visuals";
import { projects } from "@/components/work/projects";
import { academyPositioning, mindFuelPositioning } from "@/lib/ecosystem";
import { SITE_URL, buildMetadata, buildProductJsonLd, buildWebPageJsonLd, serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Work",
  description:
    "What Hephan has built: Chapread, a home for serial stories; Hephan Academy, free coding courses; and MindFuel, a personal growth app.",
  path: "/work",
  keywords: ["Hephan work", "Chapread", "Hephan Academy", "MindFuel", "product studio portfolio"],
});

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    buildWebPageJsonLd({
      path: "/work",
      name: "Hephan Work",
      description: "Products designed, built and run by Hephan.",
      pageType: "CollectionPage",
      keywords: ["Hephan work", "Chapread", "Hephan Academy", "MindFuel"],
    }),
    {
      "@type": "ItemList",
      "@id": `${SITE_URL}/work#project-list`,
      name: "Things Hephan has made",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Chapread" },
        { "@type": "ListItem", position: 2, item: { "@id": `${SITE_URL}/academy#softwareapplication` } },
        { "@type": "ListItem", position: 3, item: { "@id": `${SITE_URL}/mindfuel#softwareapplication` } },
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
      image: "/logofuel.webp",
      applicationCategory: "LifestyleApplication",
      sameAs: "https://www.mind-fuel.app",
    }),
  ],
};

const container = "mx-auto max-w-[1280px] px-4 md:px-8";

// What Hephan did on each product, shown beside its case study.
const FACTS: Record<string, Array<[string, string]>> = {
  Chapread: [
    ["Role", "Strategy, design, build"],
    ["Platform", "Web app"],
  ],
  "Hephan Academy": [
    ["Role", "Strategy, design, build, run"],
    ["Platform", "Web and installable app"],
    ["AI", "Tutoring and project review"],
    ["Payments", "Subscriptions and creator payouts"],
  ],
  MindFuel: [
    ["Role", "Strategy, design, build, run"],
    ["Platform", "Installable web app (PWA)"],
  ],
};

export default function WorkPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />

      <InteriorHero
        eyebrow="Work"
        title="Products in"
        accent="the world."
        description="Products we designed, built and launched ourselves, from first spec to live release. The same team, and the same method, builds for our partners."
        primaryAction={{ label: "Start a project", href: "/contact" }}
        secondaryAction={{ label: "How we work", href: "/philosophy" }}
        signals={projects.map((project) => project.name)}
        note="On this page"
      />

      <section aria-label="Projects" className="py-16 md:py-28">
        <div className={`${container} space-y-6 md:space-y-10`}>
          {projects.map((project, index) => {
            const facts = FACTS[project.name] ?? [];
            const reversed = index % 2 === 1;
            return (
              <Reveal key={project.name} delay={index * 60}>
                <article className="mk-card grid overflow-hidden rounded-stage lg:grid-cols-2">
                  <div
                    className={`relative flex min-h-[340px] items-center justify-center overflow-hidden bg-forge p-10 md:min-h-[480px] ${reversed ? "lg:order-2" : ""}`}
                  >
                    <div aria-hidden="true" className="mk-grid-dark absolute inset-0 opacity-60" />
                    <div aria-hidden="true" className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[radial-gradient(closest-side,rgba(255,75,31,0.3),transparent)]" />
                    <div className="relative flex w-full justify-center">
                      {project.name === "Hephan Academy" ? (
                        <AcademyQuestVisual />
                      ) : project.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element -- small brand logos (SVG/WebP)
                        <img
                          src={project.logo.src}
                          alt={project.logo.alt}
                          width={project.logo.width}
                          height={project.logo.height}
                          className="h-auto max-w-[62%]"
                        />
                      ) : (
                        project.visual
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col justify-center p-8 md:p-12 lg:p-16">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-label text-muted">0{index + 1}</span>
                      <Tag className="text-muted">{project.kind}</Tag>
                      {(project.href || project.externalHref) && <Tag tone="live">Live</Tag>}
                    </div>
                    <h2 className="mt-6 font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-fg">
                      {project.name}
                    </h2>
                    <p className="mt-5 max-w-lg text-body text-muted md:text-body-lg">{project.description}</p>
                    {facts.length > 0 && (
                      <dl className="mt-8 grid max-w-md grid-cols-2 gap-x-8 gap-y-4 border-t border-border pt-6 text-body-sm">
                        {facts.map(([term, detail]) => (
                          <div key={term}>
                            <dt className="font-mono text-label uppercase text-muted">{term}</dt>
                            <dd className="mt-1 text-fg">{detail}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    {(project.href || project.externalHref) && (
                      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                        {project.href && (
                          <ButtonLink href={project.href} variant="ink">
                            Explore {project.name}
                          </ButtonLink>
                        )}
                        {project.externalHref && (
                          <ButtonLink href={project.externalHref} variant="secondary" target="_blank" rel="noopener noreferrer">
                            Open the app
                            <span className="sr-only"> (opens in a new tab)</span>
                          </ButtonLink>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <div className={`${container} pb-24 md:pb-32`}>
        <CTA
          eyebrow="Start a project"
          headline="Have a product in mind?"
          subtext="Tell us what it should do. We will tell you how we would build it, and what it takes."
          primaryCTA={{ label: "Start a project", href: "/contact" }}
        />
      </div>
    </>
  );
}

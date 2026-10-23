import type { Metadata } from "next";
import CTA from "@/components/CTA";
import InteriorHero from "@/components/InteriorHero";
import Reveal from "@/components/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Card";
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
      image: "/og-image.png",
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

export default function WorkPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />

      <InteriorHero
        eyebrow="Work"
        title="Things we have made."
        description="Products we designed, built and still run. Software today. Hardware comes later."
        primaryAction={{ label: "Start a project", href: "/contact" }}
        secondaryAction={{ label: "How we work", href: "/philosophy" }}
        signals={projects.map((project) => project.name)}
        note="On this page"
      />

      <section aria-label="Projects" className="py-16 md:py-24">
        <div className={`${container} space-y-4 md:space-y-6`}>
          {projects.map((project, index) => (
            <Reveal key={project.name} delay={index * 60}>
              <article className="grid overflow-hidden rounded-card border border-border bg-surface p-3 md:grid-cols-[1fr_1fr] md:gap-6 md:p-4">
                <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[18px] bg-forge p-10 md:aspect-auto md:min-h-[360px]">
                  <div
                    aria-hidden="true"
                    className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(255,75,31,0.28),transparent_70%)]"
                  />
                  <div className="relative flex justify-center">
                    {project.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element -- small brand logos (SVG/WebP)
                      <img
                        src={project.logo.src}
                        alt={project.logo.alt}
                        width={project.logo.width}
                        height={project.logo.height}
                        className="h-auto max-w-[70%]"
                      />
                    ) : (
                      project.visual
                    )}
                  </div>
                </div>

                <div className="flex flex-col justify-center px-3 pb-5 pt-7 md:px-6 md:py-10">
                  <Tag className="self-start text-muted">{project.kind}</Tag>
                  <h2 className="mt-5 font-display text-h2-sm font-semibold tracking-display text-fg md:text-h2">
                    {project.name}
                  </h2>
                  <p className="mt-4 max-w-lg text-body text-muted md:text-body-lg">{project.description}</p>
                  {(project.href || project.externalHref) && (
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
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
          ))}
        </div>
      </section>

      <div className={`${container} pb-24 md:pb-32`}>
        <CTA
          headline="Have a product in mind?"
          subtext="Tell us what it should do. We will tell you how we would build it, and what it takes."
          primaryCTA={{ label: "Start a project", href: "/contact" }}
        />
      </div>
    </>
  );
}

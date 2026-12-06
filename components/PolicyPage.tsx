import Link from "next/link";

export type PolicySection = {
  title: string;
  /** Stable anchor for links from elsewhere; defaults to the section's position. */
  id?: string;
  paragraphs?: React.ReactNode[];
  bullets?: React.ReactNode[];
};

export default function PolicyPage({ eyebrow, title, summary, updated, sections }: { eyebrow: string; title: string; summary: string; updated: string; sections: PolicySection[] }) {
  return (
    <div className="bg-bg px-4 py-16 text-fg md:px-8 md:py-24">
      <div className="mx-auto max-w-[1120px]">
        <header className="relative overflow-hidden rounded-card border border-border bg-surface p-7 md:p-12">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-5 max-w-4xl text-balance font-display text-h2-sm font-semibold md:text-display-lg">{title}</h1>
          <p className="mt-6 max-w-3xl text-body text-muted md:text-body-lg">{summary}</p>
          <p className="eyebrow mt-8">Last updated {updated}</p>
        </header>

        <div className="mt-12 grid gap-12 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="h-fit lg:sticky lg:top-28">
            <p className="eyebrow" id="policy-toc">On this page</p>
            <nav className="mt-4 space-y-1" aria-labelledby="policy-toc">
              {sections.map((section, index) => <a key={section.title} href={`#${section.id ?? `section-${index + 1}`}`} className="block rounded-chip px-3 py-2 text-body-sm text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-fg">{index + 1}. {section.title}</a>)}
            </nav>
            <div className="mt-7 border-t border-border pt-6 text-body-sm text-muted">Questions? <Link href="/contact" className="font-medium text-accent-text underline underline-offset-4">Contact Hephan</Link>.</div>
          </aside>

          <div className="divide-y divide-border border-y border-border">
            {sections.map((section, index) => (
              <section key={section.title} id={section.id ?? `section-${index + 1}`} className="scroll-mt-28 py-8 md:py-10">
                <div className="flex gap-5"><span className="pt-1.5 font-mono text-label text-accent-text">{String(index + 1).padStart(2, "0")}</span><div className="min-w-0 flex-1"><h2 className="font-display text-[24px] font-semibold leading-[30px] tracking-display md:text-h3">{section.title}</h2>{section.paragraphs?.map((paragraph, paragraphIndex) => <div key={paragraphIndex} className="mt-5 text-body-sm text-muted md:text-body">{paragraph}</div>)}{section.bullets?.length ? <ul className="mt-5 space-y-3">{section.bullets.map((bullet, bulletIndex) => <li key={bulletIndex} className="flex gap-3 text-body-sm text-muted md:text-body"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-fg" />{bullet}</li>)}</ul> : null}</div></div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

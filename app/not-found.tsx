import type { Metadata } from "next";
import { ArrowIcon, ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The page you're looking for doesn't exist.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className="relative flex min-h-[72vh] items-center overflow-hidden">
      <div aria-hidden="true" className="mk-grid mk-fade-top pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[-240px] h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,75,31,0.14),transparent)]" />
      <div className="relative mx-auto max-w-3xl px-4 py-24 text-center md:px-8">
        <p className="font-mono text-label uppercase text-muted">Error 404</p>
        <h1 className="mk-display mt-6 text-[clamp(2.75rem,7vw,5.5rem)] text-fg">
          This page doesn&apos;t exist<span className="text-ember">.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-md text-body text-muted md:text-body-lg">
          It may have moved, or the link may be wrong. Here are good places to go next.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/" size="lg">
            Back to home
            <ArrowIcon />
          </ButtonLink>
          <ButtonLink href="/work" variant="secondary" size="lg">
            See our work
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

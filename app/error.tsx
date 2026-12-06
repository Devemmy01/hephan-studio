"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="relative flex min-h-[60vh] items-center overflow-hidden">
      <div aria-hidden="true" className="mk-grid mk-fade-top pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-2xl px-4 py-24 text-center md:px-8">
        <p className="font-mono text-label uppercase text-muted">Something went wrong</p>
        <h1 className="mk-display mt-6 text-[clamp(2.25rem,5vw,4rem)] text-fg">An unexpected error occurred.</h1>
        <p className="mx-auto mt-6 max-w-md text-body text-muted">
          Sorry about that. Try again, or head back home.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Button size="lg" onClick={reset}>
            Try again
          </Button>
          <ButtonLink href="/" variant="secondary" size="lg">
            Back to home
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

"use client";

import type { MouseEvent, ReactNode } from "react";
import { isStandalonePwa } from "@/lib/academy-app";

type AcademyHomeLinkProps = {
  children: ReactNode;
  className?: string;
  label?: string;
};

export default function AcademyHomeLink({
  children,
  className,
  label = "Academy home",
}: AcademyHomeLinkProps) {
  function openAcademyHome(event: MouseEvent<HTMLAnchorElement>) {
    if (!isStandalonePwa()) return;

    event.preventDefault();
    window.open(new URL("/academy", window.location.origin).toString(), "_blank", "noopener,noreferrer");
  }

  return (
    <a
      href="/academy"
      aria-label={label}
      className={className}
      rel="noopener noreferrer external"
      onClick={openAcademyHome}
    >
      {children}
    </a>
  );
}

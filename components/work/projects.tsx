import type { ReactNode } from "react";
import { HephanLogo } from "@/components/Logo";

export type Project = {
  name: string;
  kind: string;
  description: string;
  /** Internal page for the project, if it has one. */
  href?: string;
  /** Live product, if it runs outside this site. */
  externalHref?: string;
  logo?: { src: string; alt: string; width: number; height: number };
  visual?: ReactNode;
};

// Shown on the homepage ("Things we have made") and on /work.
export const projects: Project[] = [
  {
    name: "Chapread",
    kind: "Web app",
    description: "A home for people who write stories and people who read them, chapter by chapter.",
    logo: { src: "/chapread-lockup-transparent-for-dark.svg", alt: "Chapread", width: 1018, height: 400 },
  },
  {
    name: "Hephan Academy",
    kind: "Web app",
    description: "Learn to code on a clear path, from first line to shipped project. Every lesson is free.",
    href: "/academy",
    visual: (
      <span className="flex items-center gap-2 text-ash">
        <HephanLogo height={44} title="Hephan Academy" />
        <span className="font-display text-[20px] font-bold leading-none tracking-[-0.01em]" aria-hidden="true">
          academy
        </span>
      </span>
    ),
  },
  {
    name: "MindFuel",
    kind: "PWA",
    description: "A personal growth network. People write down what life is teaching them and grow together.",
    href: "/mindfuel",
    externalHref: "https://www.mind-fuel.app",
    logo: { src: "/logofuel.webp", alt: "MindFuel", width: 200, height: 46 },
  },
];

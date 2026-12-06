import Link from "next/link";
import { HephanLogo } from "./Logo";

const footerLinks = [
  {
    title: "Services",
    links: [
      { label: "Websites", href: "/#services" },
      { label: "Web apps", href: "/#services" },
      { label: "Mobile apps", href: "/#services" },
      { label: "Start a project", href: "/contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "How we work", href: "/philosophy" },
      { label: "Work", href: "/work" },
      { label: "Journal", href: "/journal" },
    ],
  },
  {
    title: "Products",
    links: [
      { label: "Hephan Academy", href: "/academy" },
      { label: "Creator Studio", href: "/academy/studio" },
      { label: "MindFuel", href: "/mindfuel" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
      { label: "Refunds", href: "/refund-policy" },
    ],
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-border bg-bg text-fg">
      <div className="mx-auto max-w-[1280px] px-4 md:px-8">
        <div className="flex flex-col gap-8 border-b border-border py-14 md:flex-row md:items-end md:justify-between md:py-20">
          <p className="max-w-2xl font-display text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-fg">
            Ideas become products<span className="text-ember">.</span>
          </p>
          <Link
            href="/contact"
            className="group inline-flex items-center gap-3 self-start text-body font-medium text-fg md:self-auto"
          >
            <span className="underline decoration-border decoration-1 underline-offset-[6px] transition-colors group-hover:decoration-fg">
              Start a project
            </span>
            <span
              aria-hidden="true"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-ember text-forge transition-transform duration-200 group-hover:translate-x-0.5"
            >
              →
            </span>
          </Link>
        </div>

        <div className="grid gap-12 py-14 md:grid-cols-[1.3fr_2.7fr] md:py-16">
          <div className="max-w-xs">
            <Link
              href="/"
              aria-label="Hephan home"
              className="inline-block rounded-chip focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
            >
              <HephanLogo height={34} title="" />
            </Link>
            <p className="mt-5 text-body-sm text-muted">
              A product studio. We design, build and run websites, web apps and mobile apps, for our
              own products and for the teams we partner with.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
            {footerLinks.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="eyebrow mb-5">{group.title}</h2>
                <ul className="space-y-3">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-body-sm text-muted transition-colors duration-200 hover:text-fg"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-border py-6 text-body-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} Hephan. All rights reserved.</p>
          <p className="font-mono text-label uppercase">Say it: HEF-an</p>
        </div>
      </div>
    </footer>
  );
}

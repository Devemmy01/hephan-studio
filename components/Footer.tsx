import Link from "next/link";
import { HephanLogo } from "./Logo";

const footerLinks = [
  {
    title: "Studio",
    links: [
      { label: "About", href: "/about" },
      { label: "How we work", href: "/philosophy" },
      { label: "Start a project", href: "/contact" },
    ],
  },
  {
    title: "Made here",
    links: [
      { label: "Products", href: "/products" },
      { label: "Academy", href: "/academy" },
      { label: "MindFuel", href: "/mindfuel" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "Journal", href: "/journal" },
      { label: "Guides", href: "/guides" },
      { label: "Labs", href: "/tools" },
    ],
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-bg text-fg">
      <div className="mx-auto max-w-[1280px] px-4 py-14 md:px-8 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1.2fr_2fr]">
          <div className="max-w-xs">
            <Link
              href="/"
              aria-label="Hephan home"
              className="inline-block rounded-chip focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
            >
              <HephanLogo height={36} title="" />
            </Link>
            <p className="mt-5 text-body-sm text-muted">
              A product studio. We build software first, then the hardware that runs it.
            </p>
            <p className="eyebrow mt-6">Say it: HEF-an</p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {footerLinks.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <h2 className="eyebrow mb-4">{group.title}</h2>
                <ul className="space-y-3">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-body-sm text-fg transition-colors duration-200 hover:text-accent-text"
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

        <div className="mt-14 flex flex-col gap-4 border-t border-border pt-6 text-body-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} Hephan</p>
          <ul className="flex gap-5">
            <li>
              <Link href="/terms" className="transition-colors duration-200 hover:text-fg">Terms</Link>
            </li>
            <li>
              <Link href="/refund-policy" className="transition-colors duration-200 hover:text-fg">Refunds</Link>
            </li>
            <li>
              <Link href="/privacy" className="transition-colors duration-200 hover:text-fg">Privacy</Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

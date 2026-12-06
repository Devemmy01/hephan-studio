"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { HephanLogo } from "./Logo";
import { useTheme } from "./ThemeProvider";
import { ArrowIcon, ButtonLink } from "./ui/Button";

const navLinks = [
  { href: "/#services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/philosophy", label: "Approach" },
  { href: "/about", label: "Company" },
  { href: "/academy", label: "Academy" },
];

// The mobile menu has room for one more.
const mobileLinks = [...navLinks, { href: "/journal", label: "Journal" }];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Mobile links close the menu on every tap. Same-page anchors (like
  // /#services on the homepage) also need a manual scroll: the router's own
  // hash jump fires while the open menu still has the page scroll-locked.
  const handleMobileNav = (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    setMenuOpen(false);
    const [path, hash] = href.split("#");
    if (hash && (path || "/") === pathname) {
      event.preventDefault();
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
        window.history.replaceState(null, "", `#${hash}`);
      }, 60);
    }
  };

  const isActive = (href: string) =>
    !href.includes("#") && (pathname === href || pathname.startsWith(href + "/"));

  return (
    <>
      <header
        className={clsx(
          "fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl backdrop-saturate-150 transition-colors duration-200",
          scrolled || menuOpen
            ? "border-border bg-bg/75 shadow-[0_1px_0_rgba(0,0,0,0.02)]"
            : "border-transparent bg-transparent",
        )}
      >
        <nav
          aria-label="Main"
          className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-6 px-4 md:h-[72px] md:px-8"
        >
          <Link
            href="/"
            className="shrink-0 rounded-chip text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
            aria-label="Hephan home"
          >
            <HephanLogo height={34} title="" />
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {navLinks.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive(href) ? "page" : undefined}
                  className={clsx(
                    "relative rounded-full px-4 py-2 text-body-sm font-medium transition-colors duration-200",
                    isActive(href) ? "text-fg" : "text-muted hover:text-fg",
                  )}
                >
                  {label}
                  {isActive(href) && (
                    <span aria-hidden="true" className="absolute inset-x-4 -bottom-[13px] h-px bg-fg md:-bottom-[17px]" />
                  )}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <ThemeToggleButton isDark={isDark} onToggle={toggleTheme} className="hidden sm:inline-flex" />
            <ButtonLink href="/contact" variant="ink" className="hidden sm:inline-flex">
              Start a project
              <ArrowIcon />
            </ButtonLink>
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border text-fg transition-colors duration-200 hover:bg-surface-2 lg:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeWidth={1.6} d="M6 18 18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeWidth={1.6} d="M4 9h16M4 15h16" />
                )}
              </svg>
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={clsx(
          "fixed inset-x-0 bottom-0 top-16 z-40 flex flex-col bg-bg px-4 pb-8 pt-6 transition-[opacity,transform] duration-200 ease-out md:top-[72px] lg:hidden",
          menuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none -translate-y-2 opacity-0",
        )}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <ul className="flex flex-col">
          {mobileLinks.map(({ href, label }) => (
            <li key={href} className="border-b border-border">
              <Link
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                onClick={handleMobileNav(href)}
                className="flex items-center justify-between py-5 font-display text-h2-sm font-semibold tracking-display text-fg"
              >
                {label}
                {isActive(href) && <span className="h-2 w-2 rounded-full bg-ember" aria-hidden="true" />}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex items-center gap-3">
          <ButtonLink href="/contact" variant="primary" size="lg" className="flex-1" onClick={() => setMenuOpen(false)}>
            Start a project
          </ButtonLink>
          <ThemeToggleButton isDark={isDark} onToggle={toggleTheme} className="h-14 w-14" />
        </div>
      </div>
    </>
  );
}

function ThemeToggleButton({
  isDark,
  onToggle,
  className,
}: {
  isDark: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={clsx(
        "inline-flex h-11 w-11 items-center justify-center rounded-full border border-border text-fg transition-colors duration-200 hover:bg-surface-2",
        className,
      )}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M12 2.75v2.5M12 18.75v2.5M21.25 12h-2.5M5.25 12h-2.5M18.54 5.46l-1.77 1.77M7.23 16.77l-1.77 1.77M18.54 18.54l-1.77-1.77M7.23 7.23 5.46 5.46"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.8"
          />
        </svg>
      ) : (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M20 14.4A7.7 7.7 0 0 1 9.6 4a8 8 0 1 0 10.4 10.4Z"
            stroke="currentColor"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
      )}
    </button>
  );
}

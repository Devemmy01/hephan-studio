"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ScrollProgress from "./ScrollProgress";
import InstalledAppLinks from "./academy/InstalledAppLinks";

export default function LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const isAcademyStandalone =
    pathname?.startsWith("/academy/dashboard") ||
    pathname?.startsWith("/academy/sign-in") ||
    pathname?.startsWith("/academy/payment") ||
    pathname?.startsWith("/academy/studio");

  if (isAdmin || isAcademyStandalone) {
    return (
      <>
        {!isAdmin && <InstalledAppLinks />}
        {children}
      </>
    );
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-[70] rounded-full bg-fg px-4 py-2 text-body-sm text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        Skip to content
      </a>
      <InstalledAppLinks />
      <ScrollProgress />
      <Navbar />
      <main className="flex-1 pt-16 md:pt-[72px]" id="main-content">
        {children}
      </main>
      <Footer />
    </>
  );
}

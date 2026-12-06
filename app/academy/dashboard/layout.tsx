import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { ACADEMY_SW_SCRIPT, academyAppMetadata, academyAppViewport } from "@/lib/academy-app";

export const metadata: Metadata = {
  ...academyAppMetadata,
  // Page titles below already end in "| Hephan Academy"; don't add the site's "| Hephan" too.
  title: { default: "Hephan Academy", template: "%s" },
  applicationName: "Hephan Academy",
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = academyAppViewport;

export default function AcademyDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Script id="academy-sw-register" strategy="afterInteractive">
        {ACADEMY_SW_SCRIPT}
      </Script>
      {children}
    </>
  );
}

import type { Metadata, Viewport } from "next";
import Script from "next/script";
import StudioShell from "@/components/studio/StudioShell";
import { ACADEMY_SW_SCRIPT, academyAppMetadata, academyAppViewport } from "@/lib/academy-app";

export const metadata: Metadata = {
  ...academyAppMetadata,
  title: { default: "Creator Studio", template: "%s | Creator Studio" },
  applicationName: "Hephan Academy",
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = academyAppViewport;

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Script id="academy-sw-register" strategy="afterInteractive">
        {ACADEMY_SW_SCRIPT}
      </Script>
      <StudioShell>{children}</StudioShell>
    </>
  );
}

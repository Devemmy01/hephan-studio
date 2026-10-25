import type { Metadata } from "next";
import StudioShell from "@/components/studio/StudioShell";

export const metadata: Metadata = {
  title: { default: "Creator Studio", template: "%s | Creator Studio" },
  robots: { index: false, follow: false, nocache: true },
};

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <StudioShell>{children}</StudioShell>;
}

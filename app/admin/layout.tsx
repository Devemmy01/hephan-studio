import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hephan Admin",
  robots: { index: false, follow: false, nocache: true },
};

// The signed-in console (sidebar and page frame) lives in the (console) route
// group. /admin/login stays outside it: Next.js keeps a shared layout across
// client-side navigation, so a layout rendered for the signed-out login page
// would otherwise stay frameless after sign-in until a full reload.
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}

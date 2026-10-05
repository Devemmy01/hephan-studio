import clsx from "clsx";
import { HephanLogo } from "./Logo";

// Temporary shim while Navbar/Footer move to components/Logo. Removed in the copy sweep.
export default function LumynLogo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return <HephanLogo height={compact ? 26 : 30} className={clsx("text-fg", className)} />;
}

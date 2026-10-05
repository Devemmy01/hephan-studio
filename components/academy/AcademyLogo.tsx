import clsx from "clsx";
import { HephanLogo } from "@/components/Logo";

type AcademyLogoProps = {
  compact?: boolean;
  className?: string;
};

export default function AcademyLogo({ compact = false, className }: AcademyLogoProps) {
  return (
    <span
      className={clsx(
        "group inline-flex items-center gap-2.5 text-[#18131f] dark:text-white",
        className,
      )}
    >
      <HephanLogo height={compact ? 26 : 32} title="Hephan Academy" />
    </span>
  );
}

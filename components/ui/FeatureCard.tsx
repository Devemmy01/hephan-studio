import clsx from "clsx";
import type { ReactNode } from "react";
import { Card } from "./Card";

type FeatureCardProps = {
  title: string;
  body: ReactNode;
  /** Tags or status shown above the title. */
  meta?: ReactNode;
  /** Optional visual, rendered under the copy on large cards. */
  children?: ReactNode;
  href?: string;
  size?: "lg" | "sm";
  className?: string;
};

export default function FeatureCard({
  title,
  body,
  meta,
  children,
  href,
  size = "lg",
  className,
}: FeatureCardProps) {
  return (
    <Card
      href={href}
      className={clsx("group flex h-full flex-col", size === "lg" ? "md:p-10" : "", className)}
    >
      {meta && <div className="mb-6 flex flex-wrap items-center gap-2">{meta}</div>}
      <h3
        className={clsx(
          "font-display font-semibold tracking-display text-fg",
          size === "lg" ? "text-h3" : "text-[22px] leading-[28px]",
        )}
      >
        {title}
        {href && (
          <span
            aria-hidden="true"
            className="ml-2 inline-block text-muted transition-transform duration-200 ease-out group-hover:translate-x-1"
          >
            →
          </span>
        )}
      </h3>
      <p className={clsx("mt-3 text-muted", size === "lg" ? "text-body md:text-body-lg" : "text-body-sm md:text-body")}>
        {body}
      </p>
      {children && <div className="mt-8 flex-1">{children}</div>}
    </Card>
  );
}

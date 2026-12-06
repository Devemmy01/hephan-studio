import clsx from "clsx";
import type { ReactNode } from "react";

type SectionHeaderProps = {
  eyebrow?: ReactNode;
  /** Section number shown before the eyebrow, e.g. "01". */
  index?: string;
  title: ReactNode;
  body?: ReactNode;
  align?: "left" | "center";
  /** Heading level. Pages own their single h1, so sections default to h2. */
  as?: "h1" | "h2";
  className?: string;
  /** Set when the header sits on a dark band in both themes. */
  onBand?: boolean;
  id?: string;
};

export default function SectionHeader({
  eyebrow,
  index,
  title,
  body,
  align = "left",
  as: Heading = "h2",
  className,
  onBand = false,
  id,
}: SectionHeaderProps) {
  return (
    <div
      className={clsx(
        "max-w-3xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      {eyebrow && (
        <p
          className={clsx(
            "eyebrow mb-5 flex items-center gap-3",
            align === "center" && "justify-center",
            onBand && "!text-steel",
          )}
        >
          {index && (
            <>
              <span className="text-accent-text">{index}</span>
              <span aria-hidden="true" className={clsx("h-px w-8", onBand ? "bg-white/20" : "bg-border")} />
            </>
          )}
          {eyebrow}
        </p>
      )}
      <Heading
        id={id}
        className={clsx(
          "text-balance font-display text-h2-sm font-semibold tracking-[-0.04em] md:text-[56px] md:leading-[60px]",
          onBand ? "text-ash" : "text-fg",
        )}
      >
        {title}
      </Heading>
      {body && (
        <p
          className={clsx(
            "mt-5 text-body md:text-body-lg",
            align === "center" && "mx-auto max-w-2xl",
            onBand ? "text-steel" : "text-muted",
          )}
        >
          {body}
        </p>
      )}
    </div>
  );
}

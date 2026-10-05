import clsx from "clsx";
import type { ReactNode } from "react";
import { Card, Tag } from "./Card";

type WorkCardProps = {
  name: string;
  kind: string;
  description: string;
  href?: string;
  /** Product logo, light on transparent, shown centered on the dark panel. */
  logo?: { src: string; alt: string; width: number; height: number };
  /** Custom content for the dark panel when a logo file is not the right fit. */
  visual?: ReactNode;
  /** Shown when there is no link yet, e.g. "Case study soon". */
  note?: string;
};

export default function WorkCard({ name, kind, description, href, logo, visual, note }: WorkCardProps) {
  return (
    <Card href={href} className="group flex h-full flex-col !p-3 md:!p-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-forge">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(255,75,31,0.28),transparent_70%)]" aria-hidden="true" />
        <div className="relative flex h-full items-center justify-center p-8 transition-transform duration-500 ease-out group-hover:scale-[1.03]">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element -- small brand logos (SVG/WebP), no optimisation needed
            <img src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} className="h-auto max-w-[70%]" />
          ) : visual ? (
            visual
          ) : (
            <p className="font-display text-[40px] font-semibold leading-[44px] tracking-display text-ash" aria-hidden="true">
              {name}
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-[22px] font-semibold leading-[28px] tracking-display text-fg">
            {name}
          </h3>
          <Tag>{kind}</Tag>
        </div>
        <p className="mt-3 flex-1 text-body-sm text-muted md:text-body">{description}</p>
        <p
          className={clsx(
            "mt-6 font-mono text-label uppercase",
            href ? "text-fg" : "text-muted",
          )}
        >
          {href ? (
            <>
              View project{" "}
              <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </>
          ) : (
            note ?? "\u00a0"
          )}
        </p>
      </div>
    </Card>
  );
}

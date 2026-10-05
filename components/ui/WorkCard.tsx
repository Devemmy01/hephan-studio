import Image from "next/image";
import clsx from "clsx";
import { Card, Tag } from "./Card";

type WorkCardProps = {
  name: string;
  kind: string;
  description: string;
  href?: string;
  image?: { src: string; alt: string };
  /** Shown when there is no link yet, e.g. "Case study soon". */
  note?: string;
};

export default function WorkCard({ name, kind, description, href, image, note }: WorkCardProps) {
  return (
    <Card href={href} className="group flex h-full flex-col !p-3 md:!p-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-forge">
        {image ? (
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes="(max-width: 767px) 92vw, 30vw"
            className="object-contain p-6 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 flex items-end p-6" aria-hidden="true">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(255,75,31,0.35),transparent_70%)]" />
            <p className="relative font-display text-[40px] font-semibold leading-[44px] tracking-display text-ash">
              {name}
            </p>
          </div>
        )}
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
            note
          )}
        </p>
      </div>
    </Card>
  );
}

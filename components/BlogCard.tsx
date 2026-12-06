import Link from "next/link";
import clsx from "clsx";

interface BlogCardProps {
  title: string;
  slug: string;
  excerpt: string;
  tags?: string[];
  readingTime?: number;
  createdAt: string | Date;
  coverImage?: string;
  variant?: "default" | "featured";
  index?: number;
}

function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function BlogCard({
  title,
  slug,
  excerpt,
  tags = [],
  readingTime,
  createdAt,
  variant = "default",
}: BlogCardProps) {
  const featured = variant === "featured";
  return (
    <Link
      href={`/journal/${slug}`}
      className={clsx(
        "group relative flex h-full flex-col gap-4 overflow-hidden rounded-card border p-6 transition-[border-color,transform] duration-200 ease-out hover:-translate-y-0.5 sm:gap-5 sm:p-7",
        featured
          ? "min-h-[340px] justify-end border-white/10 bg-forge text-ash hover:border-white/25 md:min-h-[420px] md:p-12"
          : "mk-card hover:border-muted",
      )}
    >
      {featured && (
        <>
          <span aria-hidden="true" className="mk-grid-dark mk-fade-y pointer-events-none absolute inset-0 opacity-60" />
          <span aria-hidden="true" className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-[radial-gradient(closest-side,rgba(255,75,31,0.32),transparent)]" />
        </>
      )}

      {tags.length > 0 && (
        <div className="relative flex flex-wrap gap-2">
          {/* Two tags on phones, three from sm up; a long tag truncates instead of wrapping. */}
          {tags.slice(0, 3).map((tag, i) => (
            <span
              key={tag}
              className={clsx(
                "max-w-full truncate rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase leading-none tracking-label sm:text-[11px]",
                featured ? "border-white/15 text-steel" : "border-border text-muted",
                i === 2 && "hidden sm:inline-block",
              )}
            >
              {tag.replace(/-/g, " ")}
            </span>
          ))}
        </div>
      )}

      <h3
        className={clsx(
          "relative font-display font-semibold tracking-display",
          featured
            ? "max-w-3xl text-[clamp(1.9rem,4vw,3.25rem)] leading-[1.04] tracking-[-0.04em] text-ash"
            : "text-[22px] leading-[28px] text-fg md:text-h3",
        )}
      >
        {title}
      </h3>

      <p className={clsx("relative line-clamp-3 text-body-sm md:text-body", featured ? "max-w-2xl text-steel md:text-body-lg" : "flex-1 text-muted")}>
        {excerpt}
      </p>

      <div
        className={clsx(
          "relative flex flex-wrap items-center gap-x-3 gap-y-2 whitespace-nowrap border-t pt-4 font-mono text-label uppercase",
          featured ? "border-white/10 text-steel" : "border-border text-muted",
        )}
      >
        {featured && <span className="text-ember">Featured</span>}
        {featured && <span aria-hidden="true">·</span>}
        <time dateTime={new Date(createdAt).toISOString()}>{formatDate(createdAt)}</time>
        {readingTime && (
          <>
            <span aria-hidden="true">·</span>
            <span>{readingTime} min read</span>
          </>
        )}
        <span
          className={clsx(
            "ml-auto flex items-center gap-1 transition-transform duration-200 group-hover:translate-x-1",
            featured ? "text-ash" : "text-fg",
          )}
        >
          Read
          <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M1 7h12M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </Link>
  );
}

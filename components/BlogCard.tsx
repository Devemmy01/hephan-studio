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
  return (
    <Link
      href={`/journal/${slug}`}
      className={clsx(
        "group flex h-full flex-col gap-4 overflow-hidden rounded-card border border-border bg-surface p-5 transition-[border-color,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-fg/30 sm:gap-5 sm:p-7",
        variant === "featured" && "min-h-[300px] justify-end sm:min-h-[340px] md:p-10"
      )}
    >
      {/* Tags */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {/* Two tags on phones, three from sm up; a long tag truncates instead of wrapping. */}
          {tags.slice(0, 3).map((tag, i) => (
            <span
              key={tag}
              className={clsx(
                "max-w-full truncate rounded-full border border-border px-2.5 py-1 font-mono text-[10px] uppercase leading-none tracking-label text-muted sm:text-[11px]",
                i === 2 && "hidden sm:inline-block"
              )}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Title */}
      <h3
        className={clsx(
          "font-display font-semibold tracking-display text-fg",
          variant === "featured" ? "text-h2-sm md:text-h2" : "text-[22px] leading-[28px] md:text-h3"
        )}
      >
        {title}
      </h3>

      {/* Excerpt */}
      <p className="line-clamp-3 flex-1 text-body-sm text-muted md:text-body">
        {excerpt}
      </p>

      {/* Meta */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 whitespace-nowrap border-t border-border pt-4 font-mono text-label uppercase text-muted">
        <time dateTime={new Date(createdAt).toISOString()}>
          {formatDate(createdAt)}
        </time>
        {readingTime && (
          <>
            <span aria-hidden="true">·</span>
            <span>{readingTime} min read</span>
          </>
        )}
        <span
          className="ml-auto flex items-center gap-1 text-fg transition-transform duration-200 group-hover:translate-x-1"
        >
          Read
          <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M1 7h12M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5"
                  strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </span>
      </div>
    </Link>
  );
}

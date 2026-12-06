"use client";

import { useState } from "react";
import Link from "next/link";

interface JournalTagsFilterProps {
  allTags: string[];
  currentTag?: string;
}

export default function JournalTagsFilter({
  allTags,
  currentTag,
}: JournalTagsFilterProps) {
  const [showAllTags, setShowAllTags] = useState(false);
  const visibleCount = 5;
  const hasMoreTags = allTags.length > visibleCount;
  const visibleTags = showAllTags ? allTags : allTags.slice(0, visibleCount);

  return (
    <div className="mk-card rounded-card p-6">
      <h2 className="eyebrow mb-4 flex items-center justify-between">
        Browse by topic
        {currentTag && (
          <Link href="/journal" className="normal-case tracking-normal text-accent-text hover:underline">
            Clear
          </Link>
        )}
      </h2>
      <div className="flex flex-wrap gap-2">
        {visibleTags.sort().map((t) => {
          const isActive = currentTag === t;
          return (
            <Link
              key={t}
              href={isActive ? "/journal" : `/journal/tag/${t}`}
              aria-current={isActive ? "page" : undefined}
              className={
                isActive
                  ? "rounded-full border border-fg bg-fg px-3 py-1.5 text-body-sm text-bg"
                  : "rounded-full border border-border px-3 py-1.5 text-body-sm text-muted transition-colors duration-200 hover:border-muted hover:text-fg"
              }
            >
              {t.replace(/-/g, " ")}
            </Link>
          );
        })}
        {hasMoreTags && (
          <button
            type="button"
            onClick={() => setShowAllTags((current) => !current)}
            className="rounded-full border border-dashed border-border px-3 py-1.5 text-body-sm text-muted transition-colors duration-200 hover:border-muted hover:text-fg"
          >
            {showAllTags ? "Show less" : `${allTags.length - visibleCount} more`}
          </button>
        )}
      </div>
    </div>
  );
}

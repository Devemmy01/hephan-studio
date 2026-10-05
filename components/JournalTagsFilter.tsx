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
    <div className="card-flat rounded-2xl p-6" style={{
      backgroundColor: "var(--bg-primary)",
      borderColor: "var(--border-primary)",
      border: "1px solid var(--border-primary)"
    }}>
      <h2 className="font-semibold text-sm mb-4 tracking-tight flex items-center justify-between" style={{ color: "var(--text-primary)" }}>
        Browse by Topic
        {currentTag && (
          <Link href="/journal" className="text-xs text-accent-text font-medium hover:underline">
            Clear Tag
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
              className="rounded-full border border-[color:var(--border-primary)] px-3 py-2 text-xs transition-colors hover:border-ember hover:bg-ember hover:text-forge"
              style={{
                backgroundColor: isActive ? "#FF4B1F" : "var(--bg-secondary)",
                color: isActive ? "white" : "var(--text-secondary)"
              }}
            >
              {t.replace(/-/g, " ")}
            </Link>
          );
        })}
        {hasMoreTags && (
          <button
            type="button"
            onClick={() => setShowAllTags((current) => !current)}
            className="cursor-pointer rounded-full border border-dashed border-[color:var(--border-primary)] px-3 py-2 text-xs transition-colors hover:border-ember hover:text-accent-text"
            style={{
              backgroundColor: "var(--bg-secondary)",
              color: "var(--text-secondary)",
              borderStyle: "dashed"
            }}
          >
            {showAllTags ? "Show less" : `Show more (${allTags.length - visibleCount})`}
          </button>
        )}
      </div>
    </div>
  );
}

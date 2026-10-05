import type { Metadata } from "next";
import Link from "next/link";
import { FilterQuery } from "mongoose";
import dbConnect from "@/lib/mongodb";
import Post, { IPost } from "@/models/Post";
import BlogCard from "@/components/BlogCard";
import SectionWrapper from "@/components/SectionWrapper";
import JournalSearch from "@/components/JournalSearch";
import JournalPagination from "@/components/JournalPagination";
import SubscribeForm from "@/components/SubscribeForm";
import JournalTagsFilter from "@/components/JournalTagsFilter";
import InteriorHero from "@/components/InteriorHero";
import AdSlot from "@/components/ads/AdSlot";
import { buildMetadata, buildWebPageJsonLd, serializeJsonLd, SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(String(params.page ?? "1"), 10) || 1);
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const suffix = page > 1 ? `?page=${page}` : "";
  const title = `Software Engineering & Product Journal${page > 1 ? ` | Page ${page}` : ""}`;

  return buildMetadata({
    title,
    description:
      "Practical essays on software engineering, MVP development, web applications, product strategy, and building useful digital products.",
    path: `/journal${suffix}`,
    keywords: [
      "software engineering blog",
      "product strategy",
      "MVP development",
      "web application development",
      "product development",
    ],
    noIndex: Boolean(query),
  });
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    buildWebPageJsonLd({
      path: "/journal",
      name: "Hephan Journal",
      description:
        "Essays on software engineering, product strategy, AI learning, and building useful digital products.",
      pageType: "Blog",
      keywords: [
        "software engineering blog",
        "product strategy",
        "AI learning",
        "digital product thinking",
      ],
    }),
    {
      "@type": "Blog",
      "@id": `${SITE_URL}/journal#blog`,
      name: "Hephan Journal",
      description:
        "Essays on software engineering, product strategy, AI learning, and building useful digital products.",
      url: `${SITE_URL}/journal`,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en",
    },
  ],
};

export default async function JournalPage({ searchParams }: PageProps) {
  await dbConnect();
  
  const resolvedParams = await searchParams;
  const page = parseInt(resolvedParams.page as string) || 1;
  const query = (resolvedParams.q as string) || "";
  const limit = 6;
  const skip = (page - 1) * limit;

  // Build Filter
  const filter: FilterQuery<IPost> = { published: true };
  if (query) {
    filter.$or = [
      { title: { $regex: query, $options: "i" } },
      { slug: { $regex: query, $options: "i" } },
      { excerpt: { $regex: query, $options: "i" } }
    ];
  }

  // Fetch db data
  const [posts, totalCount, allTags] = await Promise.all([
    Post.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Post.countDocuments(filter),
    Post.distinct("tags", { published: true })
  ]);

  const totalPages = Math.ceil(totalCount / limit);
  const featured = page === 1 && !query ? posts[0] : null;
  const rest = featured ? posts.slice(1) : posts;

  // Parse query params for links/pagination
  const queryParams = new URLSearchParams();
  if (query) queryParams.set("q", query);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <InteriorHero
        eyebrow="Journal"
        title="Ideas in"
        accent="working form."
        description="Essays on software engineering, product judgment, learning, and the thinking behind the tools we build."
        signals={["Product thinking", "Engineering", "Learning"]}
        note="Hephan Journal"
      />

      <SectionWrapper background="default">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_300px] lg:gap-16">
          
          {/* Posts Column */}
          <div>
            {!posts.length && (
              <div className="py-12 border border-dashed  text-center" style={{ borderColor: "var(--border-primary)", color: "var(--text-secondary)" }}>
                <p>No posts found matching your criteria.</p>
                {query && (
                  <Link href="/journal" className="text-accent-text font-medium mt-4 inline-block hover:underline">
                    Clear filters
                  </Link>
                )}
              </div>
            )}

            {/* Featured */}
            {featured && (
              <div className="mb-10">
                <h2 className="label-sm mb-5">Featured</h2>
                <BlogCard
                  title={featured.title}
                  slug={featured.slug}
                  excerpt={featured.excerpt}
                  tags={featured.tags}
                  readingTime={featured.readingTime}
                  createdAt={featured.createdAt}
                  variant="featured"
                />
              </div>
            )}

            {/* Rest */}
            {rest.length > 0 && (
              <div className={featured ? "border-t pt-10" : ""} style={featured ? { borderColor: "var(--border-primary)" } : {}}>
                <h2 className={featured ? "label-sm mb-6" : "sr-only"}>All articles</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {rest.map((post: IPost, i: number) => (
                    <BlogCard
                      key={post._id.toString()}
                      title={post.title}
                      slug={post.slug}
                      excerpt={post.excerpt}
                      tags={post.tags}
                      readingTime={post.readingTime}
                      createdAt={post.createdAt}
                      index={i}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Pagination Component */}
            <JournalPagination
              currentPage={page}
              totalPages={totalPages}
              queryParams={queryParams}
            />

            <div className="mt-12 flex justify-center">
              <AdSlot placement="journal-index-bottom" />
            </div>
          </div>

          {/* Sidebar */}
          <aside className="h-fit space-y-5 lg:sticky lg:top-32" aria-label="Journal sidebar">
            {/* Search */}
            <div className="card-flat rounded-2xl p-6" style={{
              backgroundColor: "var(--bg-primary)",
              borderColor: "var(--border-primary)",
              border: "1px solid var(--border-primary)"
            }}>
              <h2 className="font-semibold text-sm mb-4 tracking-tight" style={{ color: "var(--text-primary)" }}>
                Search
              </h2>
              <JournalSearch />
            </div>

            {/* Tags */}
            <JournalTagsFilter
              allTags={allTags as string[]}
            />

            {/* Subscribe box */}
            <div className="rounded-2xl p-6" style={{
              backgroundColor: "var(--bg-secondary)",
              borderColor: "var(--border-primary)",
              border: "1px solid var(--border-primary)"
            }}>
              <h2 className="font-semibold text-sm mb-2 tracking-tight" style={{ color: "var(--text-primary)" }}>
                Subscribe
              </h2>
              <p className="text-xs leading-relaxed mb-4" style={{ color: "var(--text-secondary)" }}>
                Occasional essays. No fluff.
              </p>
              <SubscribeForm />
            </div>

            <div className="flex justify-center">
              <AdSlot placement="journal-index-sidebar" />
            </div>
          </aside>
        </div>
      </SectionWrapper>
    </>
  );
}

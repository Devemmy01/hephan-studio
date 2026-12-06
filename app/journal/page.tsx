import type { Metadata } from "next";
import Link from "next/link";
import { FilterQuery } from "mongoose";
import dbConnect from "@/lib/mongodb";
import Post, { IPost } from "@/models/Post";
import BlogCard from "@/components/BlogCard";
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
        title="Notes from"
        accent="the studio."
        description="Essays on software engineering, product judgment and learning: the thinking behind what we build, for us and for our partners."
        signals={["Product strategy", "Engineering", "Learning"]}
        note="Topics"
      />

      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1280px] px-4 md:px-8">
          {featured && (
            <div className="mb-14 md:mb-20">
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

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_320px] lg:gap-16">
            <div>
              <div className="mb-8 flex items-end justify-between gap-4 border-b border-border pb-5">
                <h2 className="font-display text-h3 font-semibold tracking-display text-fg">
                  {query ? `Results for “${query}”` : featured ? "Latest" : "Articles"}
                </h2>
                <p className="font-mono text-label uppercase text-muted">
                  {totalCount} {totalCount === 1 ? "article" : "articles"}
                </p>
              </div>

              {!posts.length && (
                <div className="mk-card rounded-card px-6 py-14 text-center">
                  <p className="text-body text-muted">No articles match that search.</p>
                  {query && (
                    <Link href="/journal" className="mt-4 inline-block font-medium text-fg underline underline-offset-4">
                      Clear search
                    </Link>
                  )}
                </div>
              )}

              {rest.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              )}

              <JournalPagination currentPage={page} totalPages={totalPages} queryParams={queryParams} />

              <div className="mt-12 flex justify-center">
                <AdSlot placement="journal-index-bottom" />
              </div>
            </div>

            <aside className="h-fit space-y-4 lg:sticky lg:top-28" aria-label="Journal sidebar">
              <div className="mk-card rounded-card p-6">
                <h2 className="eyebrow mb-4">Search</h2>
                <JournalSearch />
              </div>

              <JournalTagsFilter allTags={allTags as string[]} />

              <div className="relative overflow-hidden rounded-card border border-white/10 bg-forge p-6 text-ash">
                <div aria-hidden="true" className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[radial-gradient(closest-side,rgba(255,75,31,0.3),transparent)]" />
                <h2 className="relative font-mono text-label uppercase text-steel">Newsletter</h2>
                <p className="relative mt-3 font-display text-[22px] font-semibold leading-[28px] tracking-display text-ash">
                  New essays, a few times a month.
                </p>
                <p className="relative mb-5 mt-2 text-body-sm text-steel">No fluff. Unsubscribe any time.</p>
                <div className="relative [&_input]:border-white/15 [&_input]:bg-white/5 [&_input]:text-ash [&_input]:placeholder:text-steel">
                  <SubscribeForm />
                </div>
              </div>

              <div className="flex justify-center">
                <AdSlot placement="journal-index-sidebar" />
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}

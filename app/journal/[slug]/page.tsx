import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import dbConnect from "@/lib/mongodb";
import Post, { IPost } from "@/models/Post";
import SectionWrapper from "@/components/SectionWrapper";
import BlogCard from "@/components/BlogCard";
import UpvoteButton from "@/components/UpvoteButton";
import ShareButtons from "@/components/ShareButtons";
import { slugifyTag } from "@/lib/tags";
import AdSlot from "@/components/ads/AdSlot";
import { splitAfterBlock } from "@/lib/ads/split-content";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildMetadata,
  serializeJsonLd,
} from "@/lib/seo";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  await dbConnect();
  const { slug } = await params;
  const post = await Post.findOne({ slug, published: true }).lean();

  if (!post) {
    return { title: "Article Not Found" };
  }

  return buildMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/journal/${post.slug}`,
    type: "article",
    publishedAt: post.createdAt?.toISOString(),
    modifiedAt: post.updatedAt?.toISOString(),
    tags: post.tags || [],
    ogImage: post.coverImage || "/og-image.png",
    imageAlt: post.title,
  });
}

// NextJS dynamic params caching
export async function generateStaticParams() {
  try {
    await dbConnect();
    const posts = await Post.find({ published: true }).select("slug").lean();
    return posts.map((post) => ({ slug: post.slug }));
  } catch (error) {
    console.error("Statically generating params failed (DB connection error):", error);
    return [];
  }
}

export default async function JournalPostPage({ params }: PageProps) {
  await dbConnect();
  const { slug } = await params;
  
  const post = await Post.findOne({ slug, published: true }).lean();
  if (!post) notFound();

  // Fetch related posts (same tags, exclude self)
  const relatedPosts = await Post.find({
    published: true,
    _id: { $ne: post._id },
    tags: { $in: post.tags }
  })
    .sort({ createdAt: -1 })
    .limit(2)
    .lean();

  // If no related via tag, just get latest
  const finalRelated = relatedPosts.length > 0 
    ? relatedPosts 
    : await Post.find({ published: true, _id: { $ne: post._id } })
        .sort({ createdAt: -1 })
        .limit(2)
        .lean();


  // Use SEO lib helper for JSON-LD
  const jsonLd = buildArticleJsonLd({
    title: post.title,
    description: post.excerpt,
    slug: post.slug,
    publishedAt: post.createdAt?.toISOString() || new Date().toISOString(),
    modifiedAt: post.updatedAt?.toISOString(),
    tags: post.tags || [],
    image: post.coverImage,
    wordCount: post.content
      ? post.content.trim().split(/\s+/).filter(Boolean).length
      : undefined,
    readingTime: post.readingTime,
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Journal", path: "/journal" },
    { name: post.title, path: `/journal/${post.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
      />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[color:var(--border-primary)] bg-[color:var(--bg-secondary)] py-16 md:py-24">
        <div className="pointer-events-none absolute -right-40 -top-56 h-[32rem] w-[32rem] rounded-full bg-ember/15 blur-[130px]" />
        <div className="container-narrow relative">
          {/* Back */}
          <Link
            href="/journal"
            className="group mb-10 inline-flex items-center gap-2 text-sm transition-colors duration-200 hover:text-accent-text"
            style={{ color: "var(--text-secondary)" }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
                 className="transition-transform duration-200 group-hover:-translate-x-1"
                 aria-hidden="true">
              <path d="M13 7H1M6 3L2 7l4 4" stroke="currentColor" strokeWidth="1.5"
                    strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back to Journal
          </Link>

          {/* Tags — a single horizontally-scrollable row on mobile (tag
              labels are often multi-word and each one can be nearly as
              wide as a phone screen, which turned flex-wrap into a tall
              stack of one tag per row); wraps normally from md: up where
              there's enough width for that to look fine. */}
          {post.tags.length > 0 && (
            <div
              className="mb-6 flex flex-nowrap gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0"
              aria-label="Article topics"
            >
              {post.tags.map((tag: string) => (
                <span
                  key={tag}
                  className="shrink-0 rounded-full border border-[color:var(--border-primary)] px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[color:var(--text-tertiary)]"
                >
                  {tag.replace(/-/g, " ")}
                </span>
              ))}
            </div>
          )}

          <h1 className="mb-7 max-w-4xl text-balance text-[clamp(2rem,4.5vw,4.25rem)] font-medium leading-[1.05] tracking-[-0.03em] opacity-0 animate-fade-up" style={{
            color: "var(--text-primary)",
            animationDelay: "100ms",
            animationFillMode: "forwards"
          }}>
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] md:gap-4" style={{ color: "var(--text-tertiary)" }}>
            <span>Hephan</span>
            <span aria-hidden="true">·</span>
            <time dateTime={post.createdAt?.toISOString()}>
              {new Date(post.createdAt || Date.now()).toLocaleDateString("en-US", {
                year: "numeric", month: "long", day: "numeric"
              })}
            </time>
            {post.readingTime && (
              <>
                <span aria-hidden="true">·</span>
                <span>{post.readingTime} min read</span>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Content */}
      <SectionWrapper background="default" container="narrow" size="sm">
        {post.coverImage && (
          <div className="mb-12 overflow-hidden rounded-[2rem] border border-[color:var(--border-primary)] bg-[color:var(--bg-secondary)]">
            <Image src={post.coverImage} alt={post.title} width={1200} height={630} className="h-auto w-full object-cover" />
          </div>
        )}
        {(() => {
          const split = splitAfterBlock(post.content, 3);
          if (!split) {
            return (
              <article
                className="prose prose-hephan max-w-none prose-a:text-accent-text prose-a:no-underline hover:prose-a:underline prose-img:"
                aria-label="Article content"
                style={{ color: "var(--text-secondary)" }}
                dangerouslySetInnerHTML={{ __html: post.content }}
              />
            );
          }
          return (
            <article
              className="prose prose-hephan max-w-none prose-a:text-accent-text prose-a:no-underline hover:prose-a:underline prose-img:"
              aria-label="Article content"
              style={{ color: "var(--text-secondary)" }}
            >
              <div dangerouslySetInnerHTML={{ __html: split.before }} />
              <div className="not-prose my-10 flex justify-center">
                <AdSlot placement="journal-inline" />
              </div>
              <div dangerouslySetInnerHTML={{ __html: split.after }} />
            </article>
          );
        })()}

        <div className="mt-16 pt-8 flex flex-col sm:flex-row justify-between items-center gap-8 border-t" style={{ borderColor: "var(--border-primary)" }}>
          <UpvoteButton postId={post._id.toString()} initialUpvotes={post.upvotes || 0} />
          <ShareButtons title={post.title} slug={post.slug} />
        </div>
      </SectionWrapper>

      {/* Free resources promo — every article funnels toward the free tools
          and paid guides, since journal traffic converts best right after
          someone's finished reading, not from the nav alone. */}
      <SectionWrapper background="default" container="narrow" size="sm">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Link
            href="/tools"
            className="group flex flex-col gap-2 rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1"
            style={{ borderColor: "var(--border-primary)", backgroundColor: "var(--bg-secondary)" }}
          >
            <p className="label-sm">Labs</p>
            <p className="font-medium" style={{ color: "var(--text-primary)" }}>
              Invoicing, money transfer, and hiring-cost calculators
            </p>
            <span
              className="mt-1 flex items-center gap-1.5 text-sm font-medium transition-all duration-200 group-hover:translate-x-1"
              style={{ color: "var(--accent-text)" }}
            >
              Try a free tool
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M1 7h12M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </Link>

          <Link
            href="/guides"
            className="group flex flex-col gap-2 rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1"
            style={{ borderColor: "var(--border-primary)", backgroundColor: "var(--bg-secondary)" }}
          >
            <p className="label-sm">Guides</p>
            <p className="font-medium" style={{ color: "var(--text-primary)" }}>
              Practical guides on pricing, visibility, and getting paid
            </p>
            <span
              className="mt-1 flex items-center gap-1.5 text-sm font-medium transition-all duration-200 group-hover:translate-x-1"
              style={{ color: "var(--accent-text)" }}
            >
              Browse field guides
              <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M1 7h12M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </Link>
        </div>

        <div className="mt-10 flex justify-center">
          <AdSlot placement="journal-inline-2" />
        </div>
      </SectionWrapper>

      {/* Share + Tags */}
      <SectionWrapper background="secondary" container="narrow" size="sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border-t pt-8" style={{ borderColor: "var(--border-primary)" }}>
          <div>
            <p className="text-xs mb-2 uppercase tracking-widest font-medium" style={{ color: "var(--text-tertiary)" }}>
              Filed under
            </p>
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag: string) => (
                <Link key={tag} href={`/journal/tag/${slugifyTag(tag)}`} className="tag p-2">
                  {tag.replace(/-/g, " ")}
                </Link>
              ))}
            </div>
          </div>

          <Link href="/journal" className="btn-ghost group shrink-0">
            More articles
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
                 className="transition-transform duration-200 group-hover:translate-x-1"
                 aria-hidden="true">
              <path d="M1 7h12M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5"
                    strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
        </div>
      </SectionWrapper>

      {/* Related */}
      {finalRelated.length > 0 && (
        <SectionWrapper background="default" size="sm">
          <div className="container-mid">
            <h2 className="label-sm mb-6">Continue reading</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {finalRelated.map((related: IPost, i: number) => (
                <BlogCard
                  key={related._id.toString()}
                  title={related.title}
                  slug={related.slug}
                  excerpt={related.excerpt}
                  tags={related.tags}
                  readingTime={related.readingTime}
                  createdAt={related.createdAt || Date.now()}
                  index={i}
                />
              ))}
            </div>
          </div>
        </SectionWrapper>
      )}
    </>
  );
}

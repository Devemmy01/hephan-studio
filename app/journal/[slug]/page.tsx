import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import dbConnect from "@/lib/mongodb";
import Post, { IPost } from "@/models/Post";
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
    ogImage: post.coverImage || "/opengraph-image",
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

      {/* Header */}
      <section className="relative overflow-hidden border-b border-border">
        <div aria-hidden="true" className="mk-grid mk-fade-top pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-56 h-[520px] w-[720px] rounded-full bg-[radial-gradient(closest-side,rgba(255,75,31,0.12),transparent)]" />
        <div className="relative mx-auto max-w-[860px] px-4 pb-14 pt-12 md:px-8 md:pb-20 md:pt-20">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-label uppercase text-muted">
            <Link href="/journal" className="transition-colors hover:text-fg">
              Journal
            </Link>
            {post.tags[0] && (
              <>
                <span aria-hidden="true">/</span>
                <Link href={`/journal/tag/${slugifyTag(post.tags[0])}`} className="truncate transition-colors hover:text-fg">
                  {post.tags[0].replace(/-/g, " ")}
                </Link>
              </>
            )}
          </nav>
          <h1 className="mk-display mk-rise mt-8 text-[clamp(2.25rem,5vw,4rem)] leading-[1.04] text-fg">{post.title}</h1>
          {post.excerpt && <p className="mk-rise mk-rise-1 mt-6 max-w-2xl text-body text-muted md:text-body-lg">{post.excerpt}</p>}
          <div className="mk-rise mk-rise-2 mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-6 font-mono text-label uppercase text-muted">
            <span className="flex items-center gap-2 text-fg">
              <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full bg-fg font-sans text-[11px] font-bold normal-case text-bg">H</span>
              Hephan
            </span>
            <span aria-hidden="true">·</span>
            <time dateTime={post.createdAt?.toISOString()}>
              {new Date(post.createdAt || Date.now()).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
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

      {/* Body */}
      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-[860px] px-4 md:px-8">
          {post.coverImage && (
            <div className="mb-12 overflow-hidden rounded-card border border-border bg-surface">
              <Image src={post.coverImage} alt={post.title} width={1200} height={630} className="h-auto w-full object-cover" />
            </div>
          )}
          {(() => {
            const split = splitAfterBlock(post.content, 3);
            if (!split) {
              return <article className="mk-prose" aria-label="Article content" dangerouslySetInnerHTML={{ __html: post.content }} />;
            }
            return (
              <article className="mk-prose" aria-label="Article content">
                <div dangerouslySetInnerHTML={{ __html: split.before }} />
                <div className="my-10 flex justify-center">
                  <AdSlot placement="journal-inline" />
                </div>
                <div dangerouslySetInnerHTML={{ __html: split.after }} />
              </article>
            );
          })()}

          <div className="mt-14 flex flex-col items-center justify-between gap-8 border-t border-border pt-8 sm:flex-row">
            <UpvoteButton postId={post._id.toString()} initialUpvotes={post.upvotes || 0} />
            <ShareButtons title={post.title} slug={post.slug} />
          </div>

          {post.tags.length > 0 && (
            <div className="mt-10">
              <p className="eyebrow mb-3">Filed under</p>
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag: string) => (
                  <Link
                    key={tag}
                    href={`/journal/tag/${slugifyTag(tag)}`}
                    className="rounded-full border border-border px-3 py-1.5 text-body-sm text-muted transition-colors duration-200 hover:border-muted hover:text-fg"
                  >
                    {tag.replace(/-/g, " ")}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Next steps: journal readers convert best right after finishing an article. */}
      <section className="pb-16 md:pb-24">
        <div className="mx-auto max-w-[860px] px-4 md:px-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Link
              href="/contact"
              className="group relative overflow-hidden rounded-card border border-white/10 bg-forge p-7 text-ash transition-transform duration-200 hover:-translate-y-0.5"
            >
              <span aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[radial-gradient(closest-side,rgba(255,75,31,0.32),transparent)]" />
              <p className="relative font-mono text-label uppercase text-steel">Hephan Studio</p>
              <p className="relative mt-3 font-display text-[22px] font-semibold leading-[28px] tracking-display">
                Have a product in mind? Tell us what it should do.
              </p>
              <span className="relative mt-6 inline-flex items-center gap-2 text-body-sm font-medium text-ash">
                Start a project <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
              </span>
            </Link>
            <Link href="/academy" className="mk-card group rounded-card p-7 transition-transform duration-200 hover:-translate-y-0.5">
              <p className="font-mono text-label uppercase text-muted">Hephan Academy</p>
              <p className="mt-3 font-display text-[22px] font-semibold leading-[28px] tracking-display text-fg">
                Learn Python, JavaScript or TypeScript, free.
              </p>
              <span className="mt-6 inline-flex items-center gap-2 text-body-sm font-medium text-fg">
                Start learning <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
              </span>
            </Link>
          </div>
          <div className="mt-10 flex justify-center">
            <AdSlot placement="journal-inline-2" />
          </div>
        </div>
      </section>

      {/* Related */}
      {finalRelated.length > 0 && (
        <section className="mk-tint border-t border-border py-16 md:py-24">
          <div className="mx-auto max-w-[1280px] px-4 md:px-8">
            <div className="mb-8 flex items-end justify-between gap-4">
              <h2 className="font-display text-h2-sm font-semibold tracking-[-0.04em] text-fg md:text-h2">Continue reading</h2>
              <Link href="/journal" className="font-medium text-fg underline-offset-4 hover:underline">
                All articles →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
        </section>
      )}
    </>
  );
}

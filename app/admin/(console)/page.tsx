import type { Metadata } from "next";
import Link from "next/link";
import { DailyBars, RevenueBars, formatMoney } from "@/components/admin/AdminCharts";
import { MoneyList, Pill, StatusDot, buttonClass, type PillTone } from "@/components/admin/ui";
import { getActivityFeed, getAdminAnalytics, type AdminAnalytics } from "@/lib/admin-analytics";
import dbConnect from "@/lib/mongodb";
import { listProducts, type ProductView } from "@/lib/products";
import { getStackSummary, type StackSummary } from "@/lib/stack";
import { getStudioSummary, type StudioSummary } from "@/lib/studio";
import { PROJECT_STAGES, parseInquiryMessage } from "@/lib/studio-constants";
import Contact from "@/models/Contact";
import Post from "@/models/Post";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Overview | Admin",
};

type RecentInquiry = { _id: { toString(): string }; name?: string; email?: string; message?: string; status?: string; createdAt?: Date };
type RecentPost = { _id: { toString(): string }; title?: string; published?: boolean; createdAt?: Date };

async function loadOverview() {
  const [analytics, feed, recent, studio, products, stack] = await Promise.allSettled([
    getAdminAnalytics(30),
    getActivityFeed({}, 10),
    (async () => {
      await dbConnect();
      return Promise.all([
        Contact.find().sort({ createdAt: -1 }).limit(5).lean() as Promise<RecentInquiry[]>,
        Post.find().select("title published createdAt").sort({ createdAt: -1 }).limit(5).lean() as Promise<RecentPost[]>,
      ]);
    })(),
    getStudioSummary(),
    listProducts(),
    getStackSummary(),
  ]);
  if (analytics.status === "rejected") console.error("[admin overview] analytics", analytics.reason);
  return {
    analytics: analytics.status === "fulfilled" ? analytics.value : null,
    feed: feed.status === "fulfilled" ? feed.value.events : [],
    inquiries: recent.status === "fulfilled" ? recent.value[0] : [],
    posts: recent.status === "fulfilled" ? recent.value[1] : [],
    studio: studio.status === "fulfilled" ? studio.value : null,
    products: products.status === "fulfilled" ? products.value : [],
    stack: stack.status === "fulfilled" ? stack.value : null,
    healthy: [analytics, feed, recent, studio, products, stack].every((result) => result.status === "fulfilled"),
  };
}

export default async function AdminDashboard() {
  const data = await loadOverview();
  const today = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  const a = data.analytics;

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-6 border-b border-white/[0.07] pb-8 md:flex-row md:items-end">
        <div>
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-white/55">
            <span className={data.healthy ? "h-2 w-2 rounded-full bg-signal" : "h-2 w-2 rounded-full bg-molten"} aria-hidden="true" />
            {data.healthy ? "All systems connected" : "Some data is unavailable"} · {today}
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-white sm:text-5xl">Overview</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/60">
            Studio work, products, learners, payments and the site. Numbers cover the last 30 days.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link href="/admin/posts/new" className={buttonClass.secondary}>
            New journal post
          </Link>
          <Link href="/admin/projects/new" className={buttonClass.primary}>
            New project
          </Link>
        </div>
      </section>

      <AttentionRow analytics={a} studio={data.studio} stack={data.stack} />

      <section className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        {data.studio && <StudioPanel studio={data.studio} />}
        <ProductsPanel products={data.products} />
      </section>

      {a ? (
        <>
          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label="Key numbers">
            <Stat label="Learners" value={a.learners.total} detail={`+${a.learners.newInRange} in 30 days`} href="/admin/academy" />
            <Stat label="Active learners" value={a.learners.activeLast7} detail="completed a lesson in the last 7 days" />
            <Stat label="Lessons completed" value={a.lessonCompletionsInRange} detail="last 30 days" />
            <Stat label="Enrollments" value={a.enrollments.total} detail={`+${a.enrollments.newInRange} in 30 days`} href="/admin/academy" />
            <Stat label="Marketplace" value={a.marketplace.publishedCourses} detail={`published courses · ${a.marketplace.salesInRange} sales in 30 days`} href="/admin/marketplace" />
            <Stat label="Subscribers" value={a.site.subscribers} detail={`${a.site.inquiriesInRange} project inquiries in 30 days`} href="/admin/subscribers" />
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            <DailyBars title="New learners" unit="sign-ups" unitSingular="sign-up" points={a.signupsByDay} />
            <DailyBars title="Lessons completed" unit="lessons" unitSingular="lesson" points={a.completionsByDay} />
          </section>

          <section className="grid gap-4 xl:grid-cols-[1fr_1.2fr]">
            <RevenueBars revenue={a.revenue} rangeDays={a.rangeDays} />
            <Panel title="Recent activity" action={{ label: "Full activity log", href: "/admin/activity" }}>
              {data.feed.length ? (
                <ul className="divide-y divide-white/[0.06]">
                  {data.feed.map((event) => (
                    <li key={event.id} className="flex items-start justify-between gap-4 px-5 py-3 sm:px-6">
                      <div className="min-w-0">
                        <p className="truncate text-sm text-white">{event.summary}</p>
                        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-white/45">{event.type.replace(".", " · ").replace("_", " ")}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        {event.amountCents !== null && event.currency && (
                          <p className="text-xs tabular-nums text-white">{formatMoney(event.amountCents, event.currency)}</p>
                        )}
                        <time className="text-[11px] text-white/45" dateTime={event.createdAt}>
                          {timeAgo(event.createdAt)}
                        </time>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState message="Activity appears here as people sign up, learn, pay and publish." />
              )}
            </Panel>
          </section>
        </>
      ) : (
        <div role="status" className="rounded-2xl border border-molten/25 bg-molten/[0.06] px-5 py-4 text-sm text-white/75">
          Analytics couldn&apos;t load right now. Refresh in a moment; every tool is still available from the sidebar.
        </div>
      )}

      <section className="grid gap-4 xl:grid-cols-2">
        <Panel title="Recent inquiries" action={{ label: "View all", href: "/admin/inquiries" }}>
          {data.inquiries.length ? (
            <ul className="divide-y divide-white/[0.06]">
              {data.inquiries.map((inquiry) => (
                <li key={inquiry._id.toString()} className="px-5 py-4 sm:px-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 truncate text-sm font-semibold text-white">
                        {inquiry.name || "Unknown sender"}
                        {(inquiry.status ?? "new") === "new" && <Pill tone="ember">New</Pill>}
                      </p>
                      <p className="mt-1 truncate text-xs text-ember">{inquiry.email || "No email"}</p>
                    </div>
                    <time className="shrink-0 text-[11px] text-white/45">
                      {inquiry.createdAt ? new Date(inquiry.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : ""}
                    </time>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-white/60">{inquiry.message ? parseInquiryMessage(inquiry.message).body : "No message"}</p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState message="No inquiries yet." />
          )}
        </Panel>

        <Panel title="Latest journal posts" action={{ label: "Manage posts", href: "/admin/posts" }}>
          {data.posts.length ? (
            <ul className="divide-y divide-white/[0.06]">
              {data.posts.map((post) => (
                <li key={post._id.toString()}>
                  <Link href={`/admin/posts/${post._id}`} className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-white/[0.02] sm:px-6">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{post.title || "Untitled post"}</p>
                      <p className="mt-1 text-xs text-white/45">
                        {post.createdAt ? new Date(post.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] ${post.published ? "border-signal/25 text-signal" : "border-white/10 text-white/50"}`}>
                      {post.published ? "Published" : "Draft"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState message="No posts yet." />
          )}
        </Panel>
      </section>
    </div>
  );
}

function AttentionRow({
  analytics,
  studio,
  stack,
}: {
  analytics: AdminAnalytics | null;
  studio: StudioSummary | null;
  stack: StackSummary | null;
}) {
  const items = [
    ...(studio
      ? [
          { label: "New inquiries", value: studio.newInquiries, href: "/admin/inquiries", hint: "reply or convert to a project" },
          {
            label: "Overdue projects",
            value: studio.overdue.length,
            href: "/admin/projects?view=list",
            hint: studio.overdue.slice(0, 2).map((project) => project.title).join(", "),
          },
        ]
      : []),
    ...(stack
      ? [
          {
            label: "Renewals due",
            value: stack.renewals.length,
            href: "/admin/stack?view=renewals",
            hint: stack.renewals.slice(0, 2).map((renewal) => renewal.name).join(", "),
          },
        ]
      : []),
    ...(analytics
      ? [
          { label: "Creator applications", value: analytics.queues.pendingCreators, href: "/admin/creators", hint: "promised within 24 hours" },
          { label: "Refunds due", value: analytics.queues.refundsDue, href: "/admin/creators?view=refunds", hint: "rejected creators to refund" },
          { label: "Courses in review", value: analytics.queues.coursesInReview, href: "/admin/marketplace", hint: "waiting to go live" },
        ]
      : []),
  ];
  if (!items.length) return null;
  return (
    <section aria-label="Needs your attention" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          className={`group flex items-center justify-between gap-4 rounded-2xl border p-5 transition ${
            item.value > 0 ? "border-ember/35 bg-ember/[0.07] hover:bg-ember/[0.11]" : "border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.04]"
          }`}
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white">{item.label}</p>
            <p className="mt-1 truncate text-xs text-white/55">{item.value > 0 ? item.hint : "Nothing waiting"}</p>
          </div>
          <span className={`font-display text-3xl font-semibold tabular-nums ${item.value > 0 ? "text-ember" : "text-white/40"}`}>{item.value}</span>
        </Link>
      ))}
    </section>
  );
}

const STAGE_BAR: Record<string, string> = {
  lead: "bg-sky-300/70",
  proposal: "bg-violet-300/70",
  active: "bg-ember",
  review: "bg-molten",
  delivered: "bg-signal",
  maintenance: "bg-signal/60",
};

function StudioPanel({ studio }: { studio: StudioSummary }) {
  const flow = PROJECT_STAGES.filter((stage) => stage.id in STAGE_BAR);
  const total = flow.reduce((sum, stage) => sum + studio.stageCounts[stage.id], 0);
  return (
    <Panel title="Studio pipeline" action={{ label: "Open projects", href: "/admin/projects" }}>
      <div className="space-y-6 p-5 sm:p-6">
        <dl className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          <MiniStat label="Open leads" value={String(studio.leads)} detail={<MoneyList rows={studio.pipeline} empty="no values" />} />
          <MiniStat label="In delivery" value={String(studio.working)} detail={`${studio.dueSoon} due this week`} />
          <MiniStat label="Contracted" value={<MoneyList rows={studio.contracted} />} detail="active and delivered" />
          <MiniStat label="Outstanding" value={<MoneyList rows={studio.outstanding} empty="—" />} detail="still to be paid" />
        </dl>
        {total > 0 ? (
          <div>
            <div className="flex h-2.5 overflow-hidden rounded-full bg-white/[0.05]" aria-hidden="true">
              {flow.map((stage) =>
                studio.stageCounts[stage.id] ? (
                  <span key={stage.id} className={`${STAGE_BAR[stage.id]} border-r border-forge last:border-0`} style={{ width: `${(studio.stageCounts[stage.id] / total) * 100}%` }} />
                ) : null,
              )}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
              {flow.map((stage) => (
                <li key={stage.id} className="flex items-center gap-2 text-xs text-white/60">
                  <span className={`h-2 w-2 rounded-full ${STAGE_BAR[stage.id]}`} aria-hidden="true" />
                  {stage.label}
                  <span className="tabular-nums text-white">{studio.stageCounts[stage.id]}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-white/[0.1] px-4 py-5 text-center text-sm text-white/50">
            No projects yet. <Link href="/admin/projects/new" className="font-semibold text-ember hover:text-white">Add the first one</Link> or convert an inquiry.
          </p>
        )}
      </div>
    </Panel>
  );
}

function MiniStat({ label, value, detail }: { label: string; value: React.ReactNode; detail: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-white/50">{label}</dt>
      <dd className="mt-2 font-display text-xl font-semibold leading-tight tabular-nums tracking-[-0.02em] text-white sm:text-2xl">{value}</dd>
      <dd className="mt-1 truncate text-[11px] text-white/45">{detail}</dd>
    </div>
  );
}

const PRODUCT_TONES: Record<string, PillTone> = { live: "signal", beta: "sky", building: "violet", paused: "neutral", retired: "neutral" };

function ProductsPanel({ products }: { products: ProductView[] }) {
  return (
    <Panel title="Products" action={{ label: "Monitor", href: "/admin/products" }}>
      {products.length ? (
        <ul className="divide-y divide-white/[0.06]">
          {products.map((product) => {
            const state = product.lastCheck ? (product.lastCheck.ok ? "up" : "down") : "unknown";
            return (
              <li key={product.id} className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
                <StatusDot state={product.url || product.healthUrl ? state : "unknown"} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{product.name}</p>
                  <p className="truncate text-[11px] text-white/45">
                    {!product.url && !product.healthUrl
                      ? "No address yet"
                      : product.lastCheck
                        ? `${product.lastCheck.ok ? "Answering" : "Not answering"} · checked ${timeAgo(product.lastCheck.checkedAt)}`
                        : "Not checked yet"}
                  </p>
                </div>
                {typeof product.lastCheck?.responseMs === "number" && product.lastCheck.ok && (
                  <span className="text-xs tabular-nums text-white/60">{product.lastCheck.responseMs}ms</span>
                )}
                <Pill tone={PRODUCT_TONES[product.status]}>{product.status}</Pill>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState message="Products couldn't load." />
      )}
    </Panel>
  );
}

function Stat({ label, value, detail, href }: { label: string; value: number; detail: string; href?: string }) {
  const body = (
    <>
      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/55">{label}</p>
      <p className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-white tabular-nums">{value.toLocaleString()}</p>
      <p className="mt-1.5 text-xs text-white/55">{detail}</p>
    </>
  );
  const className = "block rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition";
  return href ? (
    <Link href={href} className={`${className} hover:border-white/[0.14] hover:bg-white/[0.04]`}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

function Panel({ title, action, children }: { title: string; action: { label: string; href: string }; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02]">
      <div className="flex h-14 items-center justify-between border-b border-white/[0.07] px-5 sm:px-6">
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        <Link href={action.href} className="text-xs font-semibold text-ember transition hover:text-white">
          {action.label} →
        </Link>
      </div>
      {children}
    </section>
  );
}

function EmptyState({ message }: { message: string }) {
  return <p className="px-6 py-12 text-center text-sm text-white/50">{message}</p>;
}

function timeAgo(iso: string) {
  const seconds = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return days < 30 ? `${days}d ago` : new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

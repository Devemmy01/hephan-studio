import type { Metadata } from "next";
import Link from "next/link";
import { DailyBars, RevenueBars, formatMoney } from "@/components/admin/AdminCharts";
import { getActivityFeed, getAdminAnalytics, type AdminAnalytics } from "@/lib/admin-analytics";
import dbConnect from "@/lib/mongodb";
import Contact from "@/models/Contact";
import Post from "@/models/Post";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Overview | Admin",
};

type RecentInquiry = { _id: { toString(): string }; name?: string; email?: string; message?: string; createdAt?: Date };
type RecentPost = { _id: { toString(): string }; title?: string; published?: boolean; createdAt?: Date };

async function loadOverview() {
  const [analytics, feed, recent] = await Promise.allSettled([
    getAdminAnalytics(30),
    getActivityFeed({}, 10),
    (async () => {
      await dbConnect();
      return Promise.all([
        Contact.find().sort({ createdAt: -1 }).limit(5).lean() as Promise<RecentInquiry[]>,
        Post.find().select("title published createdAt").sort({ createdAt: -1 }).limit(5).lean() as Promise<RecentPost[]>,
      ]);
    })(),
  ]);
  if (analytics.status === "rejected") console.error("[admin overview] analytics", analytics.reason);
  return {
    analytics: analytics.status === "fulfilled" ? analytics.value : null,
    feed: feed.status === "fulfilled" ? feed.value.events : [],
    inquiries: recent.status === "fulfilled" ? recent.value[0] : [],
    posts: recent.status === "fulfilled" ? recent.value[1] : [],
    healthy: [analytics, feed, recent].every((result) => result.status === "fulfilled"),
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
            Learners, creators, payments and the site, for the last 30 days.
          </p>
        </div>
        <Link
          href="/admin/posts/new"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-ember px-5 text-sm font-semibold text-forge transition hover:bg-[#ff6a43]"
        >
          New journal post
        </Link>
      </section>

      {a && <AttentionRow analytics={a} />}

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
                      <p className="truncate text-sm font-semibold text-white">{inquiry.name || "Unknown sender"}</p>
                      <p className="mt-1 truncate text-xs text-ember">{inquiry.email || "No email"}</p>
                    </div>
                    <time className="shrink-0 text-[11px] text-white/45">
                      {inquiry.createdAt ? new Date(inquiry.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : ""}
                    </time>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-white/60">{inquiry.message || "No message"}</p>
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

function AttentionRow({ analytics }: { analytics: AdminAnalytics }) {
  const items = [
    { label: "Creator applications", value: analytics.queues.pendingCreators, href: "/admin/creators", hint: "promised within 24 hours" },
    { label: "Refunds due", value: analytics.queues.refundsDue, href: "/admin/creators?view=refunds", hint: "rejected creators to refund" },
    { label: "Courses in review", value: analytics.queues.coursesInReview, href: "/admin/marketplace", hint: "waiting to go live" },
  ];
  return (
    <section aria-label="Needs your attention" className="grid gap-3 md:grid-cols-3">
      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          className={`group flex items-center justify-between gap-4 rounded-2xl border p-5 transition ${
            item.value > 0 ? "border-ember/35 bg-ember/[0.07] hover:bg-ember/[0.11]" : "border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.04]"
          }`}
        >
          <div>
            <p className="text-sm font-semibold text-white">{item.label}</p>
            <p className="mt-1 text-xs text-white/55">{item.value > 0 ? item.hint : "Nothing waiting"}</p>
          </div>
          <span className={`font-display text-3xl font-semibold tabular-nums ${item.value > 0 ? "text-ember" : "text-white/40"}`}>{item.value}</span>
        </Link>
      ))}
    </section>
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

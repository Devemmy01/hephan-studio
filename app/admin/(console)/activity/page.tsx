import type { Metadata } from "next";
import Link from "next/link";
import { formatMoney } from "@/components/admin/AdminCharts";
import { getActivityFeed } from "@/lib/admin-analytics";
import { ACTIVITY_TYPES } from "@/models/ActivityEvent";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Activity | Admin" };

const AREAS = [
  { id: "", label: "Everything" },
  { id: "studio", label: "Studio" },
  { id: "stack", label: "Stack" },
  { id: "student", label: "Learners" },
  { id: "payment", label: "Payments" },
  { id: "creator", label: "Creators" },
  { id: "course", label: "Courses" },
  { id: "site", label: "Site" },
  { id: "journal", label: "Journal" },
];

const label = (type: string) => type.split(".").pop()!.replace(/_/g, " ");

export default async function AdminActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ area?: string; type?: string; q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const area = AREAS.some((item) => item.id === params.area) ? params.area ?? "" : "";
  const type = (ACTIVITY_TYPES as readonly string[]).includes(params.type ?? "") ? params.type : undefined;
  const q = params.q?.trim().slice(0, 80) || undefined;
  const page = Math.max(1, Number(params.page) || 1);

  let feed: Awaited<ReturnType<typeof getActivityFeed>> | null = null;
  try {
    feed = await getActivityFeed({ area: area || undefined, type, q, page });
  } catch (error) {
    console.error("[admin activity]", error);
  }

  const query = (overrides: Record<string, string | number | undefined>) => {
    const next = new URLSearchParams();
    const merged = { area, type, q, page, ...overrides };
    for (const [key, value] of Object.entries(merged)) {
      if (value !== undefined && value !== "" && !(key === "page" && value === 1)) next.set(key, String(value));
    }
    const text = next.toString();
    return text ? `/admin/activity?${text}` : "/admin/activity";
  };

  return (
    <div className="space-y-7">
      <header className="border-b border-white/[0.07] pb-7">
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/55">Tracking</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-white">Activity</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/60">
          Everything that happens across the Academy, Creator Studio, marketplace and site, newest first.
        </p>
      </header>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Activity areas" className="flex flex-wrap gap-2">
          {AREAS.map((item) => (
            <Link
              key={item.id || "all"}
              href={query({ area: item.id || undefined, type: undefined, page: 1 })}
              aria-current={area === item.id && !type ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-sm transition ${
                area === item.id && !type ? "border-white/20 bg-white/[0.08] text-white" : "border-white/[0.07] text-white/60 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <form action="/admin/activity" className="flex gap-2">
          {area && <input type="hidden" name="area" value={area} />}
          {type && <input type="hidden" name="type" value={type} />}
          <label htmlFor="activity-search" className="sr-only">
            Search by email or text
          </label>
          <input
            id="activity-search"
            name="q"
            defaultValue={q}
            placeholder="Search email or text"
            className="h-10 w-full rounded-full border border-white/10 bg-white/[0.03] px-4 text-sm text-white placeholder:text-white/40 outline-none focus:border-ember lg:w-72"
          />
          <button type="submit" className="h-10 rounded-full border border-white/15 px-4 text-sm text-white hover:bg-white/[0.06]">
            Search
          </button>
        </form>
      </div>

      {type && (
        <p className="text-sm text-white/60">
          Showing only <span className="text-white">{type}</span> ·{" "}
          <Link href={query({ type: undefined, page: 1 })} className="text-ember hover:text-white">
            clear
          </Link>
        </p>
      )}

      {!feed ? (
        <p role="alert" className="rounded-2xl border border-molten/25 bg-molten/[0.06] px-5 py-4 text-sm text-white/75">
          Activity couldn&apos;t load right now. Refresh in a moment.
        </p>
      ) : feed.events.length === 0 ? (
        <p className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-6 py-12 text-center text-sm text-white/55">
          No activity matches. New events appear here as they happen.
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/[0.07]">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Activity log</caption>
            <thead className="bg-white/[0.03] font-mono text-[10px] uppercase tracking-[0.08em] text-white/55">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium sm:px-6">When</th>
                <th scope="col" className="px-4 py-3 font-medium">What happened</th>
                <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">Type</th>
                <th scope="col" className="px-4 py-3 text-right font-medium sm:px-6">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {feed.events.map((event) => (
                <tr key={event.id} className="align-top">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-white/55 sm:px-6">
                    <time dateTime={event.createdAt}>
                      {new Date(event.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                    </time>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-white">{event.summary}</p>
                    {event.actorEmail && <p className="mt-0.5 text-xs text-white/50">{event.actorEmail}</p>}
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <Link
                      href={query({ type: event.type, area: undefined, page: 1 })}
                      className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-white/65 hover:border-white/25 hover:text-white"
                    >
                      {event.type.split(".")[0]} · {label(event.type)}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-white sm:px-6">
                    {event.amountCents !== null && event.currency ? formatMoney(event.amountCents, event.currency) : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {feed && feed.pageCount > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between text-sm text-white/60">
          <span>
            Page {page} of {feed.pageCount} · {feed.total.toLocaleString()} events
          </span>
          <span className="flex gap-2">
            {page > 1 && (
              <Link href={query({ page: page - 1 })} className="rounded-full border border-white/10 px-4 py-2 hover:text-white">
                Newer
              </Link>
            )}
            {page < feed.pageCount && (
              <Link href={query({ page: page + 1 })} className="rounded-full border border-white/10 px-4 py-2 hover:text-white">
                Older
              </Link>
            )}
          </span>
        </nav>
      )}
    </div>
  );
}

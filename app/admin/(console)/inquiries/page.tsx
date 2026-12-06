import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import type { FilterQuery } from "mongoose";
import AdminPagination from "@/components/admin/AdminPagination";
import InquiryActions from "@/components/admin/studio/InquiryActions";
import { EmptyState, PageHeader, Pill, fullDateTime, inputClass, timeAgo, type PillTone } from "@/components/admin/ui";
import dbConnect from "@/lib/mongodb";
import { INQUIRY_STATUSES, parseInquiryMessage, type InquiryStatus } from "@/lib/studio-constants";
import Contact, { type IContact } from "@/models/Contact";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Inquiries | Admin",
};

const PAGE_SIZE = 15;

const STATUS_TONES: Record<InquiryStatus, PillTone> = {
  new: "ember",
  replied: "sky",
  converted: "signal",
  archived: "neutral",
};

type SearchParams = { status?: string; q?: string; page?: string };

// Older inquiries were saved before triage existed and have no status.
const statusFilter = (status: InquiryStatus): FilterQuery<IContact> =>
  status === "new" ? { $or: [{ status: "new" }, { status: { $exists: false } }] } : { status };

export default async function InquiriesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const status = (INQUIRY_STATUSES.some((item) => item.id === params.status) ? params.status : params.status === "all" ? "all" : "new") as
    | InquiryStatus
    | "all";
  const q = (params.q ?? "").trim().slice(0, 80);
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  await dbConnect();

  const filters: FilterQuery<IContact>[] = [];
  if (status !== "all") filters.push(statusFilter(status));
  if (q) {
    const pattern = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    filters.push({ $or: [{ name: pattern }, { email: pattern }, { message: pattern }] });
  }
  const filter: FilterQuery<IContact> = filters.length ? { $and: filters } : {};

  const [inquiries, total, counts] = await Promise.all([
    Contact.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean<IContact[]>(),
    Contact.countDocuments(filter),
    Promise.all(INQUIRY_STATUSES.map((item) => Contact.countDocuments(statusFilter(item.id)))),
  ]);
  const countFor = Object.fromEntries(INQUIRY_STATUSES.map((item, index) => [item.id, counts[index]])) as Record<InquiryStatus, number>;
  const allCount = counts.reduce((sum, value) => sum + value, 0);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const queryParams = new URLSearchParams();
  if (status !== "new") queryParams.set("status", status);
  if (q) queryParams.set("q", q);

  const tabHref = (id: string) => {
    const search = new URLSearchParams();
    if (id !== "new") search.set("status", id);
    if (q) search.set("q", q);
    const text = search.toString();
    return `/admin/inquiries${text ? `?${text}` : ""}`;
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Studio"
        title="Inquiries"
        description="Messages from the contact form. Reply, archive, or convert the good ones into projects so they're tracked to delivery."
      />

      <section className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Inquiry status" className="flex flex-wrap gap-1.5">
          {[...INQUIRY_STATUSES, { id: "all", label: "All" } as const].map((item) => {
            const active = status === item.id;
            const count = item.id === "all" ? allCount : countFor[item.id];
            return (
              <Link
                key={item.id}
                href={tabHref(item.id)}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                  active ? "border-white/20 bg-white/[0.08] text-white" : "border-white/[0.07] text-white/55 hover:text-white",
                )}
              >
                {item.label}
                <span className={clsx("tabular-nums", item.id === "new" && count > 0 ? "text-ember" : "text-white/40")}>{count}</span>
              </Link>
            );
          })}
        </nav>
        <form action="/admin/inquiries" className="w-full lg:w-72">
          {status !== "new" && <input type="hidden" name="status" value={status} />}
          <label htmlFor="inquiry-search" className="sr-only">Search inquiries</label>
          <input id="inquiry-search" name="q" defaultValue={q} placeholder="Search name, email or message" className={clsx(inputClass, "h-9 py-0")} />
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02]">
        {inquiries.length === 0 ? (
          <EmptyState
            message={
              q
                ? "No inquiries match this search."
                : status === "new"
                  ? "Inbox zero. New messages from the contact form land here."
                  : "Nothing here yet."
            }
          />
        ) : (
          <ul className="divide-y divide-white/[0.06]">
            {inquiries.map((inquiry) => {
              const parsed = parseInquiryMessage(inquiry.message);
              const itemStatus: InquiryStatus = inquiry.status ?? "new";
              return (
                <li key={inquiry._id.toString()} className="grid gap-5 px-5 py-5 sm:px-6 lg:grid-cols-[1fr_auto]">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-white">{inquiry.name}</p>
                      {parsed.company && <span className="text-sm text-white/55">· {parsed.company}</span>}
                      <Pill tone={STATUS_TONES[itemStatus]}>{itemStatus}</Pill>
                      {parsed.topic && <Pill>{parsed.topic}</Pill>}
                    </div>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-white/45">
                      <a href={`mailto:${inquiry.email}`} className="text-ember hover:text-white">
                        {inquiry.email}
                      </a>
                      <span aria-hidden="true">·</span>
                      <time dateTime={new Date(inquiry.createdAt).toISOString()} title={fullDateTime(inquiry.createdAt)}>
                        {timeAgo(inquiry.createdAt)}
                      </time>
                    </p>
                    <details className="group mt-3 max-w-3xl">
                      <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                        <p className="line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-white/70 group-open:hidden">{parsed.body}</p>
                        {parsed.body.length > 220 && (
                          <span className="mt-1 inline-block text-xs font-semibold text-ember group-open:hidden">Read all</span>
                        )}
                        <span className="hidden text-xs font-semibold text-ember group-open:inline-block">Show less</span>
                      </summary>
                      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-white/80">{parsed.body}</p>
                    </details>
                  </div>
                  <InquiryActions
                    id={inquiry._id.toString()}
                    name={inquiry.name}
                    email={inquiry.email}
                    status={itemStatus}
                    projectId={inquiry.projectId ? inquiry.projectId.toString() : null}
                  />
                </li>
              );
            })}
          </ul>
        )}
        {totalPages > 1 && (
          <div className="border-t border-white/[0.07] p-5 sm:px-6">
            <AdminPagination currentPage={page} totalPages={totalPages} baseUrl="/admin/inquiries" queryParams={queryParams} />
          </div>
        )}
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import CreatorApplications from "@/components/admin/CreatorApplications";
import { listCreators, type AdminCreatorRow } from "@/lib/admin-creators";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Creators | Admin" };

const VIEWS = [
  { id: "pending", label: "Waiting for approval" },
  { id: "refunds", label: "Refunds due" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
  { id: "all", label: "All" },
] as const;

type ViewId = (typeof VIEWS)[number]["id"];

function filterCreators(creators: AdminCreatorRow[], view: ViewId) {
  if (view === "all") return creators;
  if (view === "refunds") return creators.filter((creator) => creator.refund?.status === "due");
  const rows = creators.filter((creator) => creator.status === view);
  // Oldest first for the queue, so the longest wait is at the top.
  return view === "pending"
    ? rows.sort((a, b) => (a.submittedAt ?? "").localeCompare(b.submittedAt ?? ""))
    : rows;
}

export default async function AdminCreatorsPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view: rawView } = await searchParams;
  const view: ViewId = VIEWS.some((item) => item.id === rawView) ? (rawView as ViewId) : "pending";

  let creators: AdminCreatorRow[] = [];
  let failed = false;
  try {
    creators = await listCreators();
  } catch (error) {
    console.error("[admin creators]", error);
    failed = true;
  }

  const counts: Record<ViewId, number> = {
    pending: creators.filter((creator) => creator.status === "pending").length,
    refunds: creators.filter((creator) => creator.refund?.status === "due").length,
    approved: creators.filter((creator) => creator.status === "approved").length,
    rejected: creators.filter((creator) => creator.status === "rejected").length,
    all: creators.length,
  };

  return (
    <div className="space-y-7">
      <header className="border-b border-white/[0.07] pb-7">
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/55">Creator Studio</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.03em] text-white">Creators</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/60">
          Approve new creators within 24 hours of payment. Approving sets up their Paystack payouts. Rejecting
          emails them your reason and marks their listing fee for a manual refund.
        </p>
      </header>

      <nav aria-label="Creator views" className="flex flex-wrap gap-2">
        {VIEWS.map((item) => (
          <Link
            key={item.id}
            href={item.id === "pending" ? "/admin/creators" : `/admin/creators?view=${item.id}`}
            aria-current={view === item.id ? "page" : undefined}
            className={`rounded-full border px-4 py-2 text-sm transition ${
              view === item.id ? "border-white/20 bg-white/[0.08] text-white" : "border-white/[0.07] text-white/60 hover:text-white"
            }`}
          >
            {item.label} <span className="ml-1 tabular-nums text-white/45">{counts[item.id]}</span>
          </Link>
        ))}
      </nav>

      {failed ? (
        <p role="alert" className="rounded-2xl border border-molten/25 bg-molten/[0.06] px-5 py-4 text-sm text-white/75">
          Creators couldn&apos;t load right now. Refresh in a moment.
        </p>
      ) : (
        <CreatorApplications creators={filterCreators(creators, view)} />
      )}
    </div>
  );
}

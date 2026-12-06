"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AdminCreatorRow } from "@/lib/admin-creators";

const ID_LABELS: Record<string, string> = {
  nin: "NIN",
  bvn: "BVN",
  passport: "Passport",
  drivers_license: "Driver's licence",
  voters_card: "Voter's card",
};

const STATUS_STYLES: Record<AdminCreatorRow["status"], string> = {
  pending: "border-ember/40 text-ember",
  approved: "border-signal/30 text-signal",
  rejected: "border-white/15 text-white/60",
  none: "border-white/15 text-white/60",
};

function money(cents: number | null | undefined, currency: string | null | undefined) {
  if (cents == null || !currency) return "—";
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency, maximumFractionDigits: 0 }).format(cents / 100);
  } catch {
    return `${currency} ${(cents / 100).toFixed(0)}`;
  }
}

function date(iso: string | null | undefined) {
  return iso ? new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "—";
}

function waitingFor(iso: string | null) {
  if (!iso) return null;
  const hours = Math.floor((Date.now() - new Date(iso).getTime()) / 3_600_000);
  return hours < 1 ? "under an hour" : hours < 48 ? `${hours}h` : `${Math.floor(hours / 24)} days`;
}

export default function CreatorApplications({ creators }: { creators: AdminCreatorRow[] }) {
  if (!creators.length) {
    return <p className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-6 py-12 text-center text-sm text-white/55">Nothing here.</p>;
  }
  return (
    <ul className="space-y-3">
      {creators.map((creator) => (
        <CreatorCard key={creator.uid} creator={creator} />
      ))}
    </ul>
  );
}

function CreatorCard({ creator }: { creator: AdminCreatorRow }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const wait = creator.status === "pending" ? waitingFor(creator.submittedAt) : null;
  const overdue = creator.status === "pending" && creator.submittedAt && Date.now() - new Date(creator.submittedAt).getTime() > 24 * 3_600_000;

  async function act(action: "approve" | "reject" | "mark_refunded") {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/creators/${encodeURIComponent(creator.uid)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(action === "reject" ? { action, reason } : { action }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error ?? "That didn't work. Try again.");
      setRejecting(false);
      router.refresh();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "That didn't work. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-base font-semibold text-white">{creator.name || creator.email}</p>
            <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] ${STATUS_STYLES[creator.status]}`}>
              {creator.status}
            </span>
            {creator.refund?.status === "due" && (
              <span className="rounded-full border border-molten/40 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-molten">
                Refund due
              </span>
            )}
            {creator.refund?.status === "refunded" && (
              <span className="rounded-full border border-white/15 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-white/60">
                Refunded
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-white/60">{creator.email}</p>
          {wait && (
            <p className={`mt-2 text-xs ${overdue ? "text-ember" : "text-white/55"}`}>
              Waiting {wait}
              {overdue ? " · past the 24-hour promise" : ""}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          {creator.status === "pending" && !rejecting && (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => act("approve")}
                className="h-10 rounded-full bg-ember px-5 text-sm font-semibold text-forge transition hover:bg-[#ff6a43] disabled:opacity-60"
              >
                {busy ? "Working…" : "Approve"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setRejecting(true)}
                className="h-10 rounded-full border border-white/15 px-5 text-sm font-semibold text-white transition hover:bg-white/[0.06] disabled:opacity-60"
              >
                Reject
              </button>
            </>
          )}
          {creator.refund?.status === "due" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => act("mark_refunded")}
              className="h-10 rounded-full border border-molten/40 px-5 text-sm font-semibold text-molten transition hover:bg-molten/10 disabled:opacity-60"
            >
              {busy ? "Working…" : `Mark ${money(creator.refund.amountCents, creator.refund.currency)} refunded`}
            </button>
          )}
        </div>
      </div>

      <dl className="mt-5 grid gap-x-6 gap-y-3 border-t border-white/[0.06] pt-5 text-sm sm:grid-cols-2 xl:grid-cols-4">
        <Field label="Legal name" value={creator.identity?.legalName} />
        <Field label="ID" value={creator.identity ? `${ID_LABELS[creator.identity.idType] ?? creator.identity.idType} · ${creator.identity.idNumber}` : null} />
        <Field label="Payout account" value={creator.bank ? `${creator.bank.businessName} · ••••${creator.bank.accountLast4} (bank ${creator.bank.bankCode})` : null} />
        <Field label="Listing fee" value={`${money(creator.listingFee.amountCents, creator.listingFee.currency)} · ${date(creator.listingFee.paidAt)}`} />
        <Field label="Applied" value={date(creator.submittedAt)} />
        <Field label="Guidelines accepted" value={date(creator.guidelinesAcceptedAt)} />
        <Field label="Courses" value={`${creator.courseCount} total · ${creator.publishedCount} published`} />
        <Field label="Decision" value={creator.decidedAt ? date(creator.decidedAt) : "—"} />
      </dl>

      {creator.rejectionReason && (
        <p className="mt-4 rounded-xl bg-white/[0.03] px-4 py-3 text-sm text-white/70">
          <span className="text-white">Rejection reason:</span> {creator.rejectionReason}
        </p>
      )}

      {rejecting && (
        <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-4">
          <label htmlFor={`reason-${creator.uid}`} className="text-sm font-semibold text-white">
            Why are you rejecting this application?
          </label>
          <p className="mt-1 text-xs text-white/55">
            The applicant sees this in their email and in Creator Studio. Their listing fee is marked as a refund due.
          </p>
          <textarea
            id={`reason-${creator.uid}`}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={3}
            className="mt-3 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:border-ember"
          />
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={busy || !reason.trim()}
              onClick={() => act("reject")}
              className="h-10 rounded-full bg-white px-5 text-sm font-semibold text-forge transition hover:bg-ash disabled:opacity-50"
            >
              {busy ? "Working…" : "Reject and mark refund due"}
            </button>
            <button type="button" onClick={() => setRejecting(false)} className="h-10 rounded-full px-4 text-sm text-white/70 hover:text-white">
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 text-sm text-ember">
          {error}
        </p>
      )}
    </li>
  );
}

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="min-w-0">
      <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/45">{label}</dt>
      <dd className="mt-1 break-words text-white/85">{value || "—"}</dd>
    </div>
  );
}

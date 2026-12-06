"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { CreatorCoursesRoute } from "@/components/academy/dashboard/CreatorCoursesRoute";
import { ListingFeeModal } from "@/components/academy/dashboard/ListingFeeModal";
import { LoadingSpinner } from "@/components/academy/dashboard/LoadingStates";
import { CREATOR_APPROVAL_MESSAGE, type CreatorStatus } from "@/lib/creator";
import { getFirebaseAuth } from "@/lib/firebase/client";

type Profile = {
  status: CreatorStatus;
  application: {
    submittedAt: string | null;
    rejectionReason: string | null;
    refundStatus: "due" | "refunded" | null;
  };
};
type Pricing = { listingFeeCents: number; platformSharePercent: number; currency: string };

function formatMoney(cents: number, currency: string) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency, maximumFractionDigits: 0 }).format(cents / 100);
}

/** Studio landing: apply, wait for approval, or manage courses once approved. */
export default function StudioHome() {
  const auth = useMemo(() => getFirebaseAuth(), []);
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [pricing, setPricing] = useState<Pricing | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);

  useEffect(() => onAuthStateChanged(auth, setUser), [auth]);
  const getToken = useCallback(async () => (user ? user.getIdToken() : null), [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void (async () => {
      try {
        const token = await user.getIdToken();
        const response = await fetch("/api/marketplace/creator/profile", { headers: { Authorization: `Bearer ${token}` } });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error ?? "Could not load your creator profile.");
        if (!active) return;
        setProfile(payload.creatorProfile);
        setPricing(payload.pricing);
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load your creator profile.");
      }
    })();
    return () => {
      active = false;
    };
  }, [user]);

  if (error) {
    return (
      <div role="alert" className="rounded-card border border-border bg-surface p-6 text-body text-muted">
        {error}
      </div>
    );
  }
  if (!profile) {
    return (
      <div className="flex items-center gap-3 py-20 text-body-sm text-muted">
        <LoadingSpinner /> Loading your studio…
      </div>
    );
  }

  if (profile.status === "approved") return <CreatorCoursesRoute />;

  if (profile.status === "pending") {
    return (
      <section className="mx-auto max-w-2xl rounded-card border border-border bg-surface p-8 text-center md:p-12">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface-2" aria-hidden="true">
          <span className="h-3 w-3 animate-pulse rounded-full bg-ember motion-reduce:animate-none" />
        </span>
        <p className="eyebrow mt-6">Application received</p>
        <h1 className="mt-3 font-display text-h2-sm font-semibold tracking-display">Thank you for your payment</h1>
        <p className="mt-4 text-body text-muted md:text-body-lg">{CREATOR_APPROVAL_MESSAGE}</p>
        {profile.application.submittedAt && (
          <p className="mt-6 font-mono text-label uppercase text-muted">
            Applied {new Date(profile.application.submittedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
          </p>
        )}
      </section>
    );
  }

  const rejected = profile.status === "rejected";
  return (
    <div className="space-y-8">
      {rejected && (
        <div role="status" className="rounded-card border border-border bg-surface p-6">
          <p className="eyebrow">About your last application</p>
          <p className="mt-2 text-body">We couldn&apos;t approve your creator account.</p>
          {profile.application.rejectionReason && (
            <p className="mt-2 text-body text-muted">
              <span className="text-fg">Reason:</span> {profile.application.rejectionReason}
            </p>
          )}
          <p className="mt-2 text-body-sm text-muted">
            {profile.application.refundStatus === "refunded"
              ? "Your listing fee has been refunded."
              : "Your listing fee will be refunded to your original payment method."}{" "}
            You can apply again below once the issue is fixed.
          </p>
        </div>
      )}

      <section className="grid gap-8 rounded-card border border-border bg-surface p-6 md:grid-cols-[1.2fr_1fr] md:p-10">
        <div>
          <p className="eyebrow">Teach on Hephan</p>
          <h1 className="mt-3 font-display text-h2-sm font-semibold tracking-display md:text-h2">
            {rejected ? "Apply again" : "Become a creator"}
          </h1>
          <p className="mt-4 text-body text-muted md:text-body-lg">
            Sell your own video courses to Hephan learners. Apply once with your ID and payout details, pay the
            one-time listing fee, and we&apos;ll approve your account within 24 hours.
          </p>
          <button
            type="button"
            onClick={() => setApplying(true)}
            className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-ember px-6 text-body-sm font-semibold text-forge transition-colors hover:bg-[#ff6a43] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            Apply to teach
          </button>
        </div>
        <ol className="space-y-4 border-t border-border pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0">
          {[
            ["01", "Apply", "Your legal name, a government ID and the bank account for payouts."],
            [
              "02",
              "Pay the listing fee",
              pricing && pricing.listingFeeCents > 0
                ? `${formatMoney(pricing.listingFeeCents, pricing.currency)}, once. Refunded if we can't approve you.`
                : "Paid once. Refunded if we can't approve you.",
            ],
            ["03", "Get approved", "Within 24 hours. Then create courses and upload your lessons."],
            [
              "04",
              "Publish and earn",
              pricing
                ? `We review each course before it goes live. You keep ${100 - pricing.platformSharePercent}% of every sale.`
                : "We review each course before it goes live, then you earn from every sale.",
            ],
          ].map(([number, title, body]) => (
            <li key={number} className="flex gap-4">
              <span className="font-mono text-label text-accent-text">{number}</span>
              <span>
                <span className="block font-medium">{title}</span>
                <span className="block text-body-sm text-muted">{body}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {applying && <ListingFeeModal getToken={getToken} pricing={pricing} onClose={() => setApplying(false)} />}
    </div>
  );
}

import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { logActivity } from "@/lib/activity";
import { authOptions } from "@/lib/auth";
import { getCreatorStatus } from "@/lib/creator";
import { sendCreatorApproved, sendCreatorRejected } from "@/lib/creator-emails";
import { activateCreatorPayouts, CreatorPayoutSetupError } from "@/lib/creator-payouts";
import connectDB from "@/lib/mongodb";
import AcademyStudent from "@/models/AcademyStudent";
import MarketplacePayment from "@/models/MarketplacePayment";

type RouteContext = { params: Promise<{ uid: string }> };

/**
 * Admin decisions on a creator application.
 * body: { action: "approve" } | { action: "reject", reason } | { action: "mark_refunded" }
 */
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    const adminEmail = session.user?.email ?? "admin";

    const { uid } = await params;
    const body = (await request.json().catch(() => null)) as {
      action?: "approve" | "reject" | "mark_refunded";
      reason?: string;
    } | null;

    await connectDB();
    const creator = await AcademyStudent.findOne({ firebaseUid: uid });
    if (!creator) {
      return NextResponse.json({ error: "Creator was not found." }, { status: 404 });
    }
    const status = getCreatorStatus(creator.creatorProfile);
    const now = new Date();

    if (body?.action === "approve") {
      if (status !== "pending") {
        return NextResponse.json({ error: "Only a pending application can be approved." }, { status: 400 });
      }
      try {
        await activateCreatorPayouts(creator);
      } catch (error) {
        if (error instanceof CreatorPayoutSetupError) {
          return NextResponse.json({ error: error.message }, { status: error.httpStatus });
        }
        throw error;
      }
      creator.set("creatorProfile.application", {
        ...(creator.creatorProfile?.application ?? {}),
        status: "approved",
        submittedAt: creator.creatorProfile?.application?.submittedAt ?? creator.creatorProfile?.listingFee?.paidAt,
        decidedAt: now,
        decidedBy: adminEmail,
        rejectionReason: undefined,
      });
      await creator.save();
      await logActivity({
        type: "creator.approved",
        summary: `${creator.email} was approved as a creator`,
        actorId: "admin",
        actorEmail: adminEmail,
        subjectId: uid,
      });
      await sendCreatorApproved(creator.email);
      return NextResponse.json({ success: true, status: "approved" });
    }

    if (body?.action === "reject") {
      const reason = body.reason?.trim();
      if (!reason) {
        return NextResponse.json({ error: "A reason is required. The applicant sees it." }, { status: 400 });
      }
      if (status !== "pending") {
        return NextResponse.json({ error: "Only a pending application can be rejected." }, { status: 400 });
      }
      const reference = creator.creatorProfile?.listingFee?.paymentReference;
      const payment = reference ? await MarketplacePayment.findOne({ reference }).lean() : null;
      creator.set("creatorProfile.application", {
        status: "rejected",
        submittedAt: creator.creatorProfile?.application?.submittedAt ?? creator.creatorProfile?.listingFee?.paidAt,
        decidedAt: now,
        decidedBy: adminEmail,
        rejectionReason: reason,
        refund: {
          status: "due",
          amountCents: payment?.amount,
          currency: payment?.currency,
          paymentReference: reference,
        },
      });
      // The fee is refunded, so they would pay again if they re-apply.
      creator.set("creatorProfile.listingFee", { status: "unpaid" });
      creator.set("creatorProfile.payoutStatus", "unpaid");
      await creator.save();
      await logActivity({
        type: "creator.rejected",
        summary: `${creator.email}'s creator application was rejected`,
        actorId: "admin",
        actorEmail: adminEmail,
        subjectId: uid,
        metadata: { reason },
      });
      await sendCreatorRejected(creator.email, reason);
      return NextResponse.json({ success: true, status: "rejected" });
    }

    if (body?.action === "mark_refunded") {
      const refund = creator.creatorProfile?.application?.refund;
      if (refund?.status !== "due") {
        return NextResponse.json({ error: "There is no refund due for this creator." }, { status: 400 });
      }
      creator.set("creatorProfile.application.refund.status", "refunded");
      creator.set("creatorProfile.application.refund.refundedAt", now);
      await creator.save();
      await logActivity({
        type: "creator.refunded",
        summary: `Listing fee refunded to ${creator.email}`,
        actorId: "admin",
        actorEmail: adminEmail,
        subjectId: uid,
        amountCents: refund.amountCents,
        currency: refund.currency,
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (error) {
    console.error("[PATCH /api/admin/creators/:uid]", error);
    return NextResponse.json({ error: "Could not update this creator." }, { status: 500 });
  }
}

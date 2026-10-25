import { platformSharePercent, type PaystackChargeData } from "@/lib/paystack";
import connectDB from "@/lib/mongodb";
import AcademyStudent from "@/models/AcademyStudent";
import CreatorCourse from "@/models/CreatorCourse";
import CreatorCoursePurchase from "@/models/CreatorCoursePurchase";
import MarketplacePayment from "@/models/MarketplacePayment";
import { logActivity } from "@/lib/activity";
import { notifyAdminOfApplication, sendCreatorApplicationReceived } from "@/lib/creator-emails";

function isDuplicateKeyError(error: unknown): boolean {
  return Boolean(error && typeof error === "object" && "code" in error && (error as { code?: number }).code === 11000);
}

export async function activateMarketplacePayment(data: PaystackChargeData) {
  await connectDB();

  const payment = await MarketplacePayment.findOne({ reference: data.reference });
  if (!payment) throw new Error("Payment reference was not issued by Hephan Marketplace.");
  if (payment.status === "success") {
    return { payment, alreadyProcessed: true };
  }

  if (
    data.status !== "success" ||
    Number(data.amount) !== payment.amount ||
    data.currency.toUpperCase() !== payment.currency.toUpperCase()
  ) {
    payment.status = "failed";
    await payment.save();
    throw new Error("Payment verification did not match the checkout.");
  }

  payment.status = "success";
  payment.providerTransactionId = data.id?.toString();
  payment.paidAt = data.paid_at ? new Date(data.paid_at) : new Date();
  await payment.save();

  if (payment.kind === "listing_fee") {
    // Paying the listing fee submits a creator application. The creator can
    // upload courses only after an admin approves it (see /admin/creators).
    await AcademyStudent.findOneAndUpdate(
      { firebaseUid: payment.studentUid },
      {
        $set: {
          "creatorProfile.listingFee.status": "paid",
          "creatorProfile.listingFee.paymentReference": payment.reference,
          "creatorProfile.listingFee.paidAt": payment.paidAt,
          "creatorProfile.payoutStatus": "pending_first_approval",
          "creatorProfile.application": { status: "pending", submittedAt: payment.paidAt ?? new Date() },
        },
      },
    );
    await logActivity({
      type: "payment.listing_fee",
      summary: `${payment.studentEmail} paid the creator listing fee`,
      actorId: payment.studentUid,
      actorEmail: payment.studentEmail,
      subjectId: payment.reference,
      amountCents: payment.amount,
      currency: payment.currency,
    });
    await logActivity({
      type: "creator.applied",
      summary: `${payment.studentEmail} applied to become a creator`,
      actorId: payment.studentUid,
      actorEmail: payment.studentEmail,
    });
    await Promise.all([
      sendCreatorApplicationReceived(payment.studentEmail),
      notifyAdminOfApplication(payment.studentEmail),
    ]);
  }

  if (payment.kind === "course_purchase" && payment.courseId) {
    const course = await CreatorCourse.findById(payment.courseId);
    if (course) {
      const platformFeeCents = Math.round((payment.amount * platformSharePercent()) / 100);
      const creatorEarningsCents = payment.amount - platformFeeCents;
      try {
        await CreatorCoursePurchase.create({
          studentUid: payment.studentUid,
          studentEmail: payment.studentEmail,
          courseId: course._id,
          courseSlug: course.slug,
          creatorUid: course.creatorUid,
          priceCentsPaid: payment.amount,
          currency: payment.currency,
          platformFeeCents,
          creatorEarningsCents,
          paymentReference: payment.reference,
        });
        course.purchaseCount += 1;
        await course.save();
        await logActivity({
          type: "payment.course_purchase",
          summary: `${payment.studentEmail} bought “${course.title}”`,
          actorId: payment.studentUid,
          actorEmail: payment.studentEmail,
          subjectId: course._id.toString(),
          amountCents: payment.amount,
          currency: payment.currency,
          metadata: { creatorUid: course.creatorUid, platformFeeCents, creatorEarningsCents },
        });
      } catch (error) {
        if (!isDuplicateKeyError(error)) throw error;
      }
    }
  }

  return { payment, alreadyProcessed: false };
}

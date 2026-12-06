import { decryptField } from "@/lib/crypto";
import { getCreatorStatus, type CreatorStatus } from "@/lib/creator";
import connectDB from "@/lib/mongodb";
import AcademyStudent from "@/models/AcademyStudent";
import CreatorCourse from "@/models/CreatorCourse";
import MarketplacePayment from "@/models/MarketplacePayment";

export type AdminCreatorRow = {
  uid: string;
  name: string;
  email: string;
  status: CreatorStatus;
  payoutStatus: string;
  submittedAt: string | null;
  decidedAt: string | null;
  rejectionReason: string | null;
  refund: { status: "due" | "refunded"; amountCents?: number; currency?: string; refundedAt?: string } | null;
  identity: { legalName: string; idType: string; idNumber: string } | null;
  bank: { businessName: string; bankCode: string; accountLast4: string } | null;
  guidelinesAcceptedAt: string | null;
  listingFee: { paidAt: string | null; amountCents: number | null; currency: string | null; reference: string | null };
  courseCount: number;
  publishedCount: number;
};

const iso = (value?: Date | null) => (value ? new Date(value).toISOString() : null);

/** Everyone who has applied to be a creator, newest application first. */
export async function listCreators(): Promise<AdminCreatorRow[]> {
  await connectDB();
  const students = await AcademyStudent.find({
    $or: [
      { "creatorProfile.application.status": { $exists: true } },
      { "creatorProfile.listingFee.status": "paid" },
      { "creatorProfile.payoutStatus": "active" },
    ],
  })
    .select("firebaseUid name email creatorProfile")
    .sort({ "creatorProfile.application.submittedAt": -1, updatedAt: -1 })
    .limit(500)
    .lean();

  const uids = students.map((student) => student.firebaseUid);
  const references = students
    .map((student) => student.creatorProfile?.listingFee?.paymentReference ?? student.creatorProfile?.application?.refund?.paymentReference)
    .filter((value): value is string => Boolean(value));

  const [courseCounts, payments] = await Promise.all([
    CreatorCourse.aggregate<{ _id: string; total: number; published: number }>([
      { $match: { creatorUid: { $in: uids } } },
      {
        $group: {
          _id: "$creatorUid",
          total: { $sum: 1 },
          published: { $sum: { $cond: [{ $eq: ["$status", "published"] }, 1, 0] } },
        },
      },
    ]),
    MarketplacePayment.find({ reference: { $in: references } }).select("reference amount currency paidAt").lean(),
  ]);
  const countsByUid = new Map(courseCounts.map((row) => [row._id, row]));
  const paymentByRef = new Map(payments.map((payment) => [payment.reference, payment]));

  return students.map((student) => {
    const profile = student.creatorProfile;
    const reference = profile?.listingFee?.paymentReference ?? profile?.application?.refund?.paymentReference ?? null;
    const payment = reference ? paymentByRef.get(reference) : undefined;
    const counts = countsByUid.get(student.firebaseUid);
    const accountNumber = profile?.bankDetails?.accountNumber ? decryptField(profile.bankDetails.accountNumber) : "";
    return {
      uid: student.firebaseUid,
      name: student.name ?? "",
      email: student.email,
      status: getCreatorStatus(profile),
      payoutStatus: profile?.payoutStatus ?? "unpaid",
      submittedAt: iso(profile?.application?.submittedAt ?? profile?.listingFee?.paidAt),
      decidedAt: iso(profile?.application?.decidedAt),
      rejectionReason: profile?.application?.rejectionReason ?? null,
      refund: profile?.application?.refund?.status
        ? {
            status: profile.application.refund.status,
            amountCents: profile.application.refund.amountCents,
            currency: profile.application.refund.currency,
            refundedAt: iso(profile.application.refund.refundedAt) ?? undefined,
          }
        : null,
      identity: profile?.identity
        ? {
            legalName: decryptField(profile.identity.legalName),
            idType: profile.identity.idType,
            idNumber: decryptField(profile.identity.idNumber),
          }
        : null,
      bank: profile?.bankDetails
        ? {
            businessName: profile.bankDetails.businessName ?? "",
            bankCode: profile.bankDetails.bankCode ?? "",
            accountLast4: accountNumber.slice(-4),
          }
        : null,
      guidelinesAcceptedAt: iso(profile?.guidelinesAcceptedAt),
      listingFee: {
        paidAt: iso(payment?.paidAt ?? profile?.listingFee?.paidAt),
        amountCents: payment?.amount ?? profile?.application?.refund?.amountCents ?? null,
        currency: payment?.currency ?? profile?.application?.refund?.currency ?? null,
        reference,
      },
      courseCount: counts?.total ?? 0,
      publishedCount: counts?.published ?? 0,
    };
  });
}

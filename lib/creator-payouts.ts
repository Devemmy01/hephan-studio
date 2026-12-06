import { decryptField } from "@/lib/crypto";
import { createPaystackSplit, createPaystackSubaccount, isPaystackConfigured } from "@/lib/paystack";
import type { IAcademyStudentDocument } from "@/models/AcademyStudent";

export class CreatorPayoutSetupError extends Error {
  constructor(message: string, public readonly httpStatus: number) {
    super(message);
    this.name = "CreatorPayoutSetupError";
  }
}

/**
 * Creates the creator's Paystack subaccount and split so course sales pay
 * them automatically. Safe to call again: it does nothing once payouts are
 * active. Saves the student document.
 */
export async function activateCreatorPayouts(creator: IAcademyStudentDocument) {
  if (creator.creatorProfile?.payoutStatus === "active") return;
  if (!isPaystackConfigured()) {
    throw new CreatorPayoutSetupError("Payments are temporarily unavailable.", 503);
  }
  const bankDetails = creator.creatorProfile?.bankDetails;
  if (!bankDetails?.accountNumber || !bankDetails?.bankCode) {
    throw new CreatorPayoutSetupError("This creator hasn't submitted payout bank details yet.", 400);
  }
  const subaccountCode = await createPaystackSubaccount({
    businessName: bankDetails.businessName || creator.name || creator.email,
    bankCode: bankDetails.bankCode,
    accountNumber: decryptField(bankDetails.accountNumber),
  });
  const splitCode = await createPaystackSplit({
    name: `Hephan Marketplace — ${creator.email}`,
    creatorSubaccountCode: subaccountCode,
  });
  creator.set("creatorProfile.payoutStatus", "active");
  creator.set("creatorProfile.paystackSubaccountCode", subaccountCode);
  creator.set("creatorProfile.paystackSplitCode", splitCode);
  await creator.save();
}

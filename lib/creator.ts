import type { IAcademyStudentDocument } from "@/models/AcademyStudent";

export type CreatorStatus = "none" | "pending" | "approved" | "rejected";

type CreatorProfile = IAcademyStudentDocument["creatorProfile"];

/**
 * Where a learner stands as a creator. Accounts from before the approval
 * step have no application record, so they are read from the older
 * fields: active payouts mean an approved creator, and a paid listing fee
 * without active payouts means an application waiting for review.
 */
export function getCreatorStatus(profile: CreatorProfile | undefined | null): CreatorStatus {
  if (!profile) return "none";
  if (profile.application?.status) return profile.application.status;
  if (profile.payoutStatus === "active") return "approved";
  if (profile.listingFee?.status === "paid") return "pending";
  return "none";
}

export class CreatorNotApprovedError extends Error {
  constructor(public readonly status: CreatorStatus) {
    super(
      status === "pending"
        ? "Your creator account is waiting for approval. You can upload courses once it's approved."
        : "Only approved creators can create and upload courses.",
    );
    this.name = "CreatorNotApprovedError";
  }
}

/** Throws unless the learner is an approved creator. */
export function assertApprovedCreator(profile: CreatorProfile | undefined | null) {
  const status = getCreatorStatus(profile);
  if (status !== "approved") throw new CreatorNotApprovedError(status);
}

export const CREATOR_APPROVAL_MESSAGE =
  "Thank you for your payment. Your account will be approved within 24 hours, and you can start uploading your courses.";

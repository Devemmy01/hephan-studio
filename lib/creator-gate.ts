import { NextResponse } from "next/server";
import { getCreatorStatus } from "@/lib/creator";
import type { IAcademyStudentDocument } from "@/models/AcademyStudent";

/**
 * Returns a 403 response unless the learner is an approved creator, or null
 * when they may continue. MARKETPLACE_SKIP_LISTING_FEE=true (local testing)
 * skips the check, the same way it skips the listing fee.
 */
export function creatorApprovalGate(student: IAcademyStudentDocument) {
  if (process.env.MARKETPLACE_SKIP_LISTING_FEE === "true" && process.env.NODE_ENV !== "production") return null;
  const creatorStatus = getCreatorStatus(student.creatorProfile);
  if (creatorStatus === "approved") return null;
  const error =
    creatorStatus === "pending"
      ? "Your creator account is waiting for approval. You can create and upload courses once it's approved."
      : creatorStatus === "rejected"
        ? "Your creator application wasn't approved. You can apply again from Creator Studio."
        : "Apply to become a creator before creating courses.";
  return NextResponse.json({ error, creatorStatus }, { status: 403 });
}

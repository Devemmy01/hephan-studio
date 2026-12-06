import { NextRequest, NextResponse } from "next/server";
import { AcademyDatabaseUnavailableError, getVerifiedAcademyStudent } from "@/lib/academy-access";
import AcademyStudent from "@/models/AcademyStudent";

const MAX_BUDDIES = 25;

function fail(error: unknown, label: string) {
  if (error instanceof AcademyDatabaseUnavailableError) {
    return NextResponse.json({ success: false, error: error.message }, { status: 503 });
  }
  console.error(label, error);
  return NextResponse.json({ success: false, error: "Could not update your study buddies." }, { status: 500 });
}

/** Add a study buddy by their invite (referral) code. Follows are one-way; buddies see nothing private. */
export async function POST(request: NextRequest) {
  try {
    const { student, decoded } = await getVerifiedAcademyStudent(request);
    const body = (await request.json().catch(() => null)) as { code?: string } | null;
    const code = body?.code?.trim().toUpperCase();
    if (!code || code.length > 32) {
      return NextResponse.json({ success: false, error: "Enter your friend's invite code." }, { status: 400 });
    }
    const buddy = await AcademyStudent.findOne({ referralCode: code }).select("firebaseUid name");
    if (!buddy) {
      return NextResponse.json({ success: false, error: "No learner has that invite code." }, { status: 404 });
    }
    if (buddy.firebaseUid === decoded.uid) {
      return NextResponse.json({ success: false, error: "That's your own code. Share it with a friend." }, { status: 400 });
    }
    const current = student.gamification?.buddyUids ?? [];
    if (current.includes(buddy.firebaseUid)) {
      return NextResponse.json({ success: false, error: "They're already your study buddy." }, { status: 409 });
    }
    if (current.length >= MAX_BUDDIES) {
      return NextResponse.json({ success: false, error: `You can follow up to ${MAX_BUDDIES} buddies.` }, { status: 400 });
    }
    await AcademyStudent.updateOne(
      { firebaseUid: decoded.uid },
      { $addToSet: { "gamification.buddyUids": buddy.firebaseUid } },
    );
    return NextResponse.json({ success: true, name: buddy.name?.trim().split(/\s+/)[0] ?? "Your friend" });
  } catch (error) {
    return fail(error, "[POST /api/academy/buddies]");
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { decoded } = await getVerifiedAcademyStudent(request);
    const body = (await request.json().catch(() => null)) as { uid?: string } | null;
    if (!body?.uid) {
      return NextResponse.json({ success: false, error: "Choose a buddy to remove." }, { status: 400 });
    }
    await AcademyStudent.updateOne(
      { firebaseUid: decoded.uid },
      { $pull: { "gamification.buddyUids": body.uid } },
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    return fail(error, "[DELETE /api/academy/buddies]");
  }
}

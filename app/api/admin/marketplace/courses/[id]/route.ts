import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { activateCreatorPayouts, CreatorPayoutSetupError } from "@/lib/creator-payouts";
import { logActivity } from "@/lib/activity";
import { sendCourseDecision } from "@/lib/creator-emails";
import connectDB from "@/lib/mongodb";
import CreatorCourse from "@/models/CreatorCourse";
import AcademyStudent from "@/models/AcademyStudent";

type RouteContext = { params: Promise<{ id: string }> };

const ALLOWED_STATUSES = ["published", "rejected", "archived"] as const;

export async function GET(request: NextRequest, { params }: RouteContext) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();
    const course = await CreatorCourse.findById(id).lean();
    if (!course) {
      return NextResponse.json({ error: "Course was not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true, course });
  } catch (error) {
    console.error("[GET /api/admin/marketplace/courses/:id]", error);
    return NextResponse.json({ error: "Could not load this course." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    const body = (await request.json().catch(() => null)) as {
      status?: (typeof ALLOWED_STATUSES)[number];
      rejectionReason?: string;
    } | null;
    if (!body?.status || !ALLOWED_STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "A valid status is required." }, { status: 400 });
    }
    if (body.status === "rejected" && !body.rejectionReason?.trim()) {
      return NextResponse.json({ error: "A rejection reason is required." }, { status: 400 });
    }

    await connectDB();
    const course = await CreatorCourse.findById(id);
    if (!course) {
      return NextResponse.json({ error: "Course was not found." }, { status: 404 });
    }

    const creator = await AcademyStudent.findOne({ firebaseUid: course.creatorUid });
    if (body.status === "published" && creator) {
      // Creators normally get payouts at approval time; this covers anyone
      // approved before that step existed. It runs BEFORE the status change
      // so a Paystack failure aborts the publish: a course must never go
      // live with no way to pay its creator.
      try {
        await activateCreatorPayouts(creator);
      } catch (error) {
        if (error instanceof CreatorPayoutSetupError) {
          return NextResponse.json({ error: error.message }, { status: error.httpStatus });
        }
        throw error;
      }
    }

    course.status = body.status;
    course.reviewedAt = new Date();
    if (body.status === "published") {
      course.publishedAt = new Date();
      course.rejectionReason = undefined;
    } else if (body.status === "rejected") {
      course.rejectionReason = body.rejectionReason?.trim();
    }

    await course.save();

    await logActivity({
      type: body.status === "published" ? "course.published" : body.status === "rejected" ? "course.rejected" : "course.archived",
      summary: `“${course.title}” was ${body.status === "published" ? "approved and published" : body.status}`,
      actorId: "admin",
      actorEmail: session.user?.email ?? undefined,
      subjectId: course._id.toString(),
      metadata: { creatorUid: course.creatorUid, reason: course.rejectionReason },
    });
    if (creator?.email && (body.status === "published" || body.status === "rejected")) {
      await sendCourseDecision(creator.email, course.title, body.status, course.rejectionReason);
    }

    return NextResponse.json({ success: true, course });
  } catch (error) {
    console.error("[PATCH /api/admin/marketplace/courses/:id]", error);
    return NextResponse.json({ error: "Could not update this course." }, { status: 500 });
  }
}

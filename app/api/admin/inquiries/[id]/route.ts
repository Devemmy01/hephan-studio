import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import { INQUIRY_STATUS_IDS, type InquiryStatus } from "@/lib/studio-constants";
import Contact from "@/models/Contact";

/** Moves an inquiry through triage: new → replied / archived (or back to new). */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid inquiry ID." }, { status: 400 });
    }

    const body = (await request.json().catch(() => null)) as { status?: string } | null;
    const status = body?.status as InquiryStatus | undefined;
    // "converted" is set only by creating a project from the inquiry.
    if (!status || !INQUIRY_STATUS_IDS.includes(status) || status === "converted") {
      return NextResponse.json({ error: "Choose new, replied or archived." }, { status: 400 });
    }

    await connectDB();
    const inquiry = await Contact.findByIdAndUpdate(
      id,
      status === "new"
        ? { $set: { status }, $unset: { handledAt: 1 } }
        : { $set: { status, handledAt: new Date() } },
      { new: true },
    ).lean();

    if (!inquiry) {
      return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, status: inquiry.status });
  } catch (error) {
    console.error("[PATCH /api/admin/inquiries/:id]", error);
    return NextResponse.json({ error: "The inquiry couldn't be updated." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid inquiry ID." }, { status: 400 });
    }

    await connectDB();
    const inquiry = await Contact.findByIdAndDelete(id).lean();

    if (!inquiry) {
      return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/admin/inquiries/:id]", error);
    return NextResponse.json(
      { error: "The inquiry could not be deleted." },
      { status: 500 },
    );
  }
}

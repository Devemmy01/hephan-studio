import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { logActivity } from "@/lib/activity";
import connectDB from "@/lib/mongodb";
import { getAdminSession, parseProjectInput, serializeProject } from "@/lib/studio";
import { stageLabel } from "@/lib/studio-constants";
import Contact from "@/models/Contact";
import Project from "@/models/Project";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    await connectDB();
    const projects = await Project.find().sort({ updatedAt: -1 }).limit(500).lean();
    return NextResponse.json({ success: true, projects: projects.map(serializeProject) });
  } catch (error) {
    console.error("[GET /api/admin/projects]", error);
    return NextResponse.json({ error: "Projects couldn't load." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Send the project details as JSON." }, { status: 400 });

  const { fields, errors } = parseProjectInput({ title: body.title ?? "", ...body });
  if (errors.length) return NextResponse.json({ error: errors[0] }, { status: 400 });

  const inquiryId = typeof body.inquiryId === "string" && isValidObjectId(body.inquiryId) ? body.inquiryId : null;
  const author = session.user?.name || "Admin";

  try {
    await connectDB();
    const inquiry = inquiryId ? await Contact.findById(inquiryId) : null;
    if (inquiryId && !inquiry) {
      return NextResponse.json({ error: "That inquiry no longer exists." }, { status: 404 });
    }
    if (inquiry?.projectId) {
      const existing = await Project.exists({ _id: inquiry.projectId });
      if (existing) {
        return NextResponse.json(
          { error: "This inquiry is already a project.", projectId: inquiry.projectId.toString() },
          { status: 409 },
        );
      }
    }

    const stage = (fields.stage as string) ?? "lead";
    const project = await Project.create({
      ...fields,
      sourceInquiryId: inquiry?._id,
      stageChangedAt: new Date(),
      closedAt: stage === "delivered" || stage === "lost" ? new Date() : undefined,
      notes: [
        {
          kind: "system",
          author,
          body: inquiry
            ? `Created from ${inquiry.name}'s inquiry, at ${stageLabel(stage)}.`
            : `Created at ${stageLabel(stage)}.`,
        },
      ],
    });

    if (inquiry) {
      inquiry.status = "converted";
      inquiry.projectId = project._id;
      inquiry.handledAt = new Date();
      await inquiry.save();
      await logActivity({
        type: "studio.inquiry_converted",
        actorId: "admin",
        subjectId: inquiry._id.toString(),
        summary: `Inquiry from ${inquiry.name} became "${project.title}"`,
      });
    }
    await logActivity({
      type: "studio.project_created",
      actorId: "admin",
      subjectId: project._id.toString(),
      summary: `New project: ${project.title}${project.client?.company ? ` for ${project.client.company}` : ""}`,
      amountCents: project.valueCents ?? undefined,
      currency: project.valueCents ? project.currency : undefined,
    });

    return NextResponse.json({ success: true, project: serializeProject(project.toObject()) }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/admin/projects]", error);
    return NextResponse.json({ error: "The project couldn't be saved." }, { status: 500 });
  }
}

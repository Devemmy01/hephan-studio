import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { logActivity } from "@/lib/activity";
import connectDB from "@/lib/mongodb";
import { getAdminSession, parseProjectInput, serializeProject } from "@/lib/studio";
import { stageLabel, type ProjectStage } from "@/lib/studio-constants";
import Contact from "@/models/Contact";
import Project from "@/models/Project";
import StackItem from "@/models/StackItem";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });
  try {
    await connectDB();
    const project = await Project.findById(id).lean();
    if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });
    return NextResponse.json({ success: true, project: serializeProject(project) });
  } catch (error) {
    console.error("[GET /api/admin/projects/:id]", error);
    return NextResponse.json({ error: "The project couldn't load." }, { status: 500 });
  }
}

/**
 * Partial update. Besides project fields, accepts `note` (adds a timeline
 * entry) and `removeNoteId` (removes one the team wrote).
 */
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Send the changes as JSON." }, { status: 400 });

  const { fields, errors } = parseProjectInput(body);
  if (errors.length) return NextResponse.json({ error: errors[0] }, { status: 400 });
  const note = typeof body.note === "string" ? body.note.trim().slice(0, 4000) : "";
  const removeNoteId = typeof body.removeNoteId === "string" ? body.removeNoteId : "";
  const author = session.user?.name || "Admin";

  try {
    await connectDB();
    const project = await Project.findById(id);
    if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });

    const previousStage = project.stage;
    const previousPaid = project.paidCents ?? 0;
    project.set(fields);

    if (fields.stage && fields.stage !== previousStage) {
      const stage = fields.stage as ProjectStage;
      project.stageChangedAt = new Date();
      project.closedAt = stage === "delivered" || stage === "lost" ? new Date() : undefined;
      project.notes.push({ kind: "system", author, body: `Moved from ${stageLabel(previousStage)} to ${stageLabel(stage)}.` } as never);
    }
    const paidNow = project.paidCents ?? 0;
    if (paidNow > previousPaid) {
      project.notes.push({
        kind: "system",
        author,
        body: `Recorded a payment. Received so far: ${(paidNow / 100).toLocaleString("en-GB")} ${project.currency}.`,
      } as never);
    }
    if (note) project.notes.push({ kind: "note", author, body: note } as never);
    if (removeNoteId) {
      const target = project.notes.find((item) => item._id.toString() === removeNoteId);
      if (target && target.kind === "note") {
        project.notes = project.notes.filter((item) => item._id.toString() !== removeNoteId);
      }
    }

    await project.save();

    if (fields.stage && fields.stage !== previousStage) {
      await logActivity({
        type: "studio.stage_changed",
        actorId: "admin",
        subjectId: project._id.toString(),
        summary: `${project.title}: ${stageLabel(previousStage)} → ${stageLabel(project.stage)}`,
      });
    }
    if (paidNow > previousPaid) {
      await logActivity({
        type: "studio.payment_recorded",
        actorId: "admin",
        subjectId: project._id.toString(),
        summary: `Payment recorded on ${project.title}`,
        amountCents: paidNow - previousPaid,
        currency: project.currency,
      });
    }

    return NextResponse.json({ success: true, project: serializeProject(project.toObject()) });
  } catch (error) {
    console.error("[PATCH /api/admin/projects/:id]", error);
    const message = error instanceof Error && error.name === "ValidationError" ? error.message : "The project couldn't be saved.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });
  try {
    await connectDB();
    const project = await Project.findByIdAndDelete(id).lean();
    if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });
    // The inquiry it came from goes back to the triage list.
    if (project.sourceInquiryId) {
      await Contact.updateOne(
        { _id: project.sourceInquiryId, projectId: project._id },
        { $set: { status: "replied" }, $unset: { projectId: 1 } },
      );
    }
    // Stack entries stay (they may serve other work) but lose the link.
    await StackItem.updateMany({ projectIds: project._id }, { $pull: { projectIds: project._id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/admin/projects/:id]", error);
    return NextResponse.json({ error: "The project couldn't be deleted." }, { status: 500 });
  }
}

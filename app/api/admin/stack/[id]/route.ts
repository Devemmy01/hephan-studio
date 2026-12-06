import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { logActivity } from "@/lib/activity";
import connectDB from "@/lib/mongodb";
import { parseStackInput, serializeStackItem, toUpdate } from "@/lib/stack";
import { getAdminSession } from "@/lib/studio";
import StackItem from "@/models/StackItem";

type RouteContext = { params: Promise<{ id: string }> };

/* Linking is its own operation ($addToSet / $pull), so two people linking
   different projects at once don't overwrite each other. */
const LINK_OPS = {
  linkProject: ["$addToSet", "projectIds"],
  unlinkProject: ["$pull", "projectIds"],
  linkProduct: ["$addToSet", "productIds"],
  unlinkProduct: ["$pull", "productIds"],
} as const;

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid ID." }, { status: 400 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Send the changes as JSON." }, { status: 400 });

  const update: Record<string, Record<string, unknown>> = {};
  for (const [key, [operator, field]] of Object.entries(LINK_OPS)) {
    if (!(key in body)) continue;
    const target = String(body[key]);
    if (!isValidObjectId(target)) return NextResponse.json({ error: "Invalid link target." }, { status: 400 });
    update[operator] = { ...update[operator], [field]: target };
  }

  const { fields, errors } = parseStackInput(body);
  if (errors.length) return NextResponse.json({ error: errors[0] }, { status: 400 });
  Object.assign(update, toUpdate(fields));
  if (!Object.keys(update).length) return NextResponse.json({ error: "Nothing to change." }, { status: 400 });

  try {
    await connectDB();
    const item = await StackItem.findByIdAndUpdate(id, update, { new: true, runValidators: true }).lean();
    if (!item) return NextResponse.json({ error: "Not found." }, { status: 404 });
    return NextResponse.json({ success: true, item: serializeStackItem(item) });
  } catch (error) {
    console.error("[PATCH /api/admin/stack/:id]", error);
    return NextResponse.json({ error: "That change couldn't be saved." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid ID." }, { status: 400 });
  try {
    await connectDB();
    const item = await StackItem.findByIdAndDelete(id).lean();
    if (!item) return NextResponse.json({ error: "Not found." }, { status: 404 });
    await logActivity({
      type: "stack.removed",
      actorId: "admin",
      actorEmail: session.user?.email ?? undefined,
      subjectId: id,
      summary: `Removed ${item.name} from the stack`,
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/admin/stack/:id]", error);
    return NextResponse.json({ error: "It couldn't be removed." }, { status: 500 });
  }
}

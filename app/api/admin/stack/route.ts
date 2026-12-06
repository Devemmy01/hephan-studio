import { NextRequest, NextResponse } from "next/server";
import { logActivity } from "@/lib/activity";
import connectDB from "@/lib/mongodb";
import { listStack, newItemDefaults, parseStackInput, serializeStackItem } from "@/lib/stack";
import { categoryLabel } from "@/lib/stack-constants";
import { getAdminSession } from "@/lib/studio";
import StackItem from "@/models/StackItem";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    return NextResponse.json({ success: true, items: await listStack() });
  } catch (error) {
    console.error("[GET /api/admin/stack]", error);
    return NextResponse.json({ error: "The stack couldn't load." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Send the details as JSON." }, { status: 400 });
  const { fields, errors } = parseStackInput({ name: body.name ?? "", ...body });
  if (errors.length) return NextResponse.json({ error: errors[0] }, { status: 400 });

  try {
    await connectDB();
    const values = Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== null));
    const item = await StackItem.create({ ...newItemDefaults(fields.kind), ...values });
    await logActivity({
      type: "stack.added",
      actorId: "admin",
      actorEmail: session.user?.email ?? undefined,
      subjectId: item._id.toString(),
      summary: `Added ${item.name} to the stack (${categoryLabel(item.category).toLowerCase()}${item.ownership === "client" ? ", client account" : ""})`,
    });
    return NextResponse.json({ success: true, item: serializeStackItem(item.toObject()) }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/admin/stack]", error);
    return NextResponse.json({ error: "It couldn't be saved." }, { status: 500 });
  }
}

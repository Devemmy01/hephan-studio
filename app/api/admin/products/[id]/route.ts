import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import connectDB from "@/lib/mongodb";
import { parseProductInput, serializeProduct } from "@/lib/products";
import { getAdminSession } from "@/lib/studio";
import Product from "@/models/Product";
import StackItem from "@/models/StackItem";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Send the changes as JSON." }, { status: 400 });
  const { fields, errors } = parseProductInput(body);
  if (errors.length) return NextResponse.json({ error: errors[0] }, { status: 400 });

  try {
    await connectDB();
    // A changed address makes the last check meaningless.
    const reset = "url" in fields || "healthUrl" in fields ? { $unset: { lastCheck: 1 } } : {};
    const product = await Product.findByIdAndUpdate(id, { $set: fields, ...reset }, { new: true }).lean();
    if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    return NextResponse.json({ success: true, product: serializeProduct(product) });
  } catch (error) {
    console.error("[PATCH /api/admin/products/:id]", error);
    return NextResponse.json({ error: "The product couldn't be saved." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  try {
    await connectDB();
    const product = await Product.findById(id);
    if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    if (product.internal) {
      return NextResponse.json(
        { error: "The website and Academy run from this codebase, so they stay. Set them to Paused instead." },
        { status: 400 },
      );
    }
    await product.deleteOne();
    await StackItem.updateMany({ productIds: product._id }, { $pull: { productIds: product._id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/admin/products/:id]", error);
    return NextResponse.json({ error: "The product couldn't be deleted." }, { status: 500 });
  }
}

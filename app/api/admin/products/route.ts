import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { listProducts, parseProductInput, productKeyFrom, serializeProduct } from "@/lib/products";
import { getAdminSession } from "@/lib/studio";
import Product from "@/models/Product";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    return NextResponse.json({ success: true, products: await listProducts() });
  } catch (error) {
    console.error("[GET /api/admin/products]", error);
    return NextResponse.json({ error: "Products couldn't load." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Send the product details as JSON." }, { status: 400 });
  const { fields, errors } = parseProductInput({ name: body.name ?? "", ...body });
  if (errors.length) return NextResponse.json({ error: errors[0] }, { status: 400 });

  try {
    await connectDB();
    const base = productKeyFrom(String(fields.name));
    let key = base;
    for (let n = 2; await Product.exists({ key }); n += 1) key = `${base}-${n}`;
    const product = await Product.create({ ...fields, key, internal: false });
    return NextResponse.json({ success: true, product: serializeProduct(product.toObject()) }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/admin/products]", error);
    return NextResponse.json({ error: "The product couldn't be saved." }, { status: 500 });
  }
}

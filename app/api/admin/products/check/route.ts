import { NextResponse } from "next/server";
import { listProducts, runProductChecks } from "@/lib/products";
import { getAdminSession } from "@/lib/studio";

export const maxDuration = 30;

/** Runs an uptime check on every product now and returns the fresh list. */
export async function POST() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const checked = await runProductChecks();
    return NextResponse.json({ success: true, checked, products: await listProducts() });
  } catch (error) {
    console.error("[POST /api/admin/products/check]", error);
    return NextResponse.json({ error: "Checks couldn't run." }, { status: 500 });
  }
}

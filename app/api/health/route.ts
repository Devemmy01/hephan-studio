import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";

export const dynamic = "force-dynamic";

/**
 * Public liveness check for uptime monitors (UptimeRobot, Better Stack…).
 * Says whether the app and its database answer; reveals nothing else.
 */
export async function GET() {
  const started = Date.now();
  let database: "up" | "down" = "down";
  try {
    await connectDB();
    await mongoose.connection.db?.admin().ping();
    database = "up";
  } catch {
    database = "down";
  }
  return NextResponse.json(
    { ok: database === "up", database, ms: Date.now() - started, time: new Date().toISOString() },
    { status: database === "up" ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}

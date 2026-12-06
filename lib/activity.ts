import connectDB from "@/lib/mongodb";
import ActivityEvent, { type ActivityType } from "@/models/ActivityEvent";

type ActivityInput = {
  type: ActivityType;
  summary: string;
  actorId?: string;
  actorEmail?: string;
  subjectId?: string;
  amountCents?: number;
  currency?: string;
  metadata?: Record<string, unknown>;
};

/**
 * Records one event for the admin activity feed and analytics.
 * Never throws: tracking must not break the action it describes, so a
 * failure is logged and swallowed. Await it where the caller already
 * awaits database work; it resolves quickly either way.
 */
export async function logActivity(input: ActivityInput) {
  try {
    await connectDB();
    await ActivityEvent.create(input);
  } catch (error) {
    console.warn("[activity] could not record event", input.type, error);
  }
}

import mongoose, { Document, Model, Schema } from "mongoose";

/** Every event the admin can chart or filter on. Add new types here first. */
export const ACTIVITY_TYPES = [
  "student.signed_up",
  "student.enrolled",
  "student.lesson_completed",
  "student.certificate_unlocked",
  "payment.subscription",
  "payment.certificate",
  "payment.listing_fee",
  "payment.course_purchase",
  "creator.applied",
  "creator.approved",
  "creator.rejected",
  "creator.refunded",
  "course.created",
  "course.submitted",
  "course.published",
  "course.rejected",
  "course.archived",
  "site.inquiry",
  "site.subscribed",
  "journal.published",
  "studio.project_created",
  "studio.stage_changed",
  "studio.payment_recorded",
  "studio.inquiry_converted",
  "stack.added",
  "stack.removed",
] as const;

export type ActivityType = (typeof ACTIVITY_TYPES)[number];

/** Which part of the business an event belongs to, for filtering. */
export function activityArea(type: ActivityType) {
  return type.split(".")[0] as "student" | "payment" | "creator" | "course" | "site" | "journal" | "studio" | "stack";
}

export interface IActivityEvent {
  _id: mongoose.Types.ObjectId;
  type: ActivityType;
  /** Who did it: a Firebase uid, "admin", or "system". */
  actorId?: string;
  actorEmail?: string;
  /** What it was about, e.g. a course id or payment reference. */
  subjectId?: string;
  /** Short human-readable line for the feed. */
  summary: string;
  /** Minor currency units (kobo/cents), when the event moved money. */
  amountCents?: number;
  currency?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export interface IActivityEventDocument extends IActivityEvent, Document {}

const ActivityEventSchema = new Schema<IActivityEventDocument>(
  {
    type: { type: String, enum: ACTIVITY_TYPES, required: true },
    actorId: { type: String, trim: true },
    actorEmail: { type: String, trim: true, lowercase: true },
    subjectId: { type: String, trim: true },
    summary: { type: String, required: true, trim: true, maxlength: 300 },
    amountCents: { type: Number, min: 0 },
    currency: { type: String, trim: true, uppercase: true },
    metadata: { type: Schema.Types.Mixed },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

ActivityEventSchema.index({ createdAt: -1 });
ActivityEventSchema.index({ type: 1, createdAt: -1 });
ActivityEventSchema.index({ actorId: 1, createdAt: -1 });

const ActivityEvent: Model<IActivityEventDocument> =
  mongoose.models.ActivityEvent ||
  mongoose.model<IActivityEventDocument>("ActivityEvent", ActivityEventSchema);

export default ActivityEvent;

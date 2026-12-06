import connectDB from "@/lib/mongodb";
import AcademyEnrollment from "@/models/AcademyEnrollment";
import AcademyPayment from "@/models/AcademyPayment";
import AcademyStudent from "@/models/AcademyStudent";
import ActivityEvent from "@/models/ActivityEvent";
import Contact from "@/models/Contact";
import CreatorCourse from "@/models/CreatorCourse";
import MarketplacePayment from "@/models/MarketplacePayment";
import Project from "@/models/Project";
import { countRenewalsDue } from "@/lib/stack";
import { OPEN_STAGES } from "@/lib/studio-constants";
import Subscriber from "@/models/Subscriber";

export type DailyPoint = { date: string; value: number };
export type RevenueRow = { stream: string; amountCents: number; count: number };
export type RevenueByCurrency = { currency: string; totalCents: number; rows: RevenueRow[] };

export type AdminAnalytics = {
  rangeDays: number;
  learners: { total: number; newInRange: number; activeLast7: number };
  enrollments: { total: number; newInRange: number };
  lessonCompletionsInRange: number;
  signupsByDay: DailyPoint[];
  completionsByDay: DailyPoint[];
  revenue: RevenueByCurrency[];
  queues: { pendingCreators: number; refundsDue: number; coursesInReview: number };
  marketplace: { publishedCourses: number; salesInRange: number };
  site: { subscribers: number; inquiriesInRange: number };
};

/** Creators waiting on an admin decision (new applications, and older paid listings never reviewed). */
const PENDING_CREATOR_FILTER = {
  $or: [
    { "creatorProfile.application.status": "pending" },
    {
      "creatorProfile.application.status": { $exists: false },
      "creatorProfile.listingFee.status": "paid",
      "creatorProfile.payoutStatus": { $ne: "active" },
    },
  ],
};

const STREAM_LABELS: Record<string, string> = {
  subscription: "Astra subscriptions",
  certificate_unlock: "Certificate unlocks",
  course_purchase: "Marketplace sales",
  listing_fee: "Creator listing fees",
};

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

/** One entry per calendar day (UTC) in the range, oldest first, zero-filled. */
function fillDays(rangeDays: number, counts: Map<string, number>): DailyPoint[] {
  const points: DailyPoint[] = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  for (let offset = rangeDays - 1; offset >= 0; offset -= 1) {
    const day = new Date(today.getTime() - offset * 86_400_000);
    const key = dayKey(day);
    points.push({ date: key, value: counts.get(key) ?? 0 });
  }
  return points;
}

/**
 * Admin overview numbers. Sign-ups, completions and revenue come from the
 * source collections (so history before the activity log is included);
 * the activity log powers the feed.
 */
export async function getAdminAnalytics(rangeDays = 30): Promise<AdminAnalytics> {
  await connectDB();
  const since = new Date(Date.now() - rangeDays * 86_400_000);
  since.setUTCHours(0, 0, 0, 0);
  const sinceIso = since.toISOString();
  const weekAgoIso = new Date(Date.now() - 7 * 86_400_000).toISOString();

  const [
    learnersTotal,
    learnersNew,
    signups,
    enrollmentsTotal,
    enrollmentsNew,
    completions,
    activeLast7,
    academyRevenue,
    marketplaceRevenue,
    pendingCreators,
    refundsDue,
    coursesInReview,
    publishedCourses,
    subscribers,
    inquiries,
  ] = await Promise.all([
    AcademyStudent.countDocuments(),
    AcademyStudent.countDocuments({ createdAt: { $gte: since } }),
    AcademyStudent.aggregate<{ _id: string; count: number }>([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
    ]),
    AcademyEnrollment.countDocuments(),
    AcademyEnrollment.countDocuments({ createdAt: { $gte: since } }),
    // completedAt is stored as an ISO string, so string comparison orders it correctly.
    AcademyEnrollment.aggregate<{ _id: string; count: number }>([
      { $unwind: "$lessonCompletions" },
      { $match: { "lessonCompletions.completedAt": { $gte: sinceIso } } },
      { $group: { _id: { $substrBytes: ["$lessonCompletions.completedAt", 0, 10] }, count: { $sum: 1 } } },
    ]),
    AcademyEnrollment.aggregate<{ count: number }>([
      { $unwind: "$lessonCompletions" },
      { $match: { "lessonCompletions.completedAt": { $gte: weekAgoIso } } },
      { $group: { _id: "$studentUid" } },
      { $count: "count" },
    ]),
    AcademyPayment.aggregate<{ _id: { kind: string; currency: string }; amount: number; count: number }>([
      { $match: { status: "success", paidAt: { $gte: since } } },
      { $group: { _id: { kind: "$kind", currency: "$currency" }, amount: { $sum: "$amount" }, count: { $sum: 1 } } },
    ]),
    MarketplacePayment.aggregate<{ _id: { kind: string; currency: string }; amount: number; count: number }>([
      { $match: { status: "success", paidAt: { $gte: since } } },
      { $group: { _id: { kind: "$kind", currency: "$currency" }, amount: { $sum: "$amount" }, count: { $sum: 1 } } },
    ]),
    AcademyStudent.countDocuments(PENDING_CREATOR_FILTER),
    AcademyStudent.countDocuments({ "creatorProfile.application.refund.status": "due" }),
    CreatorCourse.countDocuments({ status: "pending_review" }),
    CreatorCourse.countDocuments({ status: "published" }),
    Subscriber.countDocuments(),
    Contact.countDocuments({ createdAt: { $gte: since } }),
  ]);

  // Both payment collections store amounts in minor units (cents / kobo).
  const byCurrency = new Map<string, RevenueRow[]>();
  for (const row of [...academyRevenue, ...marketplaceRevenue]) {
    const currency = row._id.currency || "—";
    const rows = byCurrency.get(currency) ?? [];
    rows.push({ stream: STREAM_LABELS[row._id.kind] ?? row._id.kind, amountCents: row.amount, count: row.count });
    byCurrency.set(currency, rows);
  }
  const revenue = [...byCurrency.entries()]
    .map(([currency, rows]) => ({
      currency,
      rows: rows.sort((a, b) => b.amountCents - a.amountCents),
      totalCents: rows.reduce((sum, row) => sum + row.amountCents, 0),
    }))
    .sort((a, b) => b.totalCents - a.totalCents);

  const marketplaceSales = marketplaceRevenue
    .filter((row) => row._id.kind === "course_purchase")
    .reduce((sum, row) => sum + row.count, 0);

  return {
    rangeDays,
    learners: { total: learnersTotal, newInRange: learnersNew, activeLast7: activeLast7[0]?.count ?? 0 },
    enrollments: { total: enrollmentsTotal, newInRange: enrollmentsNew },
    lessonCompletionsInRange: completions.reduce((sum, row) => sum + row.count, 0),
    signupsByDay: fillDays(rangeDays, new Map(signups.map((row) => [row._id, row.count]))),
    completionsByDay: fillDays(rangeDays, new Map(completions.map((row) => [row._id, row.count]))),
    revenue,
    queues: { pendingCreators, refundsDue, coursesInReview },
    marketplace: { publishedCourses, salesInRange: marketplaceSales },
    site: { subscribers, inquiriesInRange: inquiries },
  };
}

export type FeedFilters = { area?: string; type?: string; q?: string; page?: number };

/** A page of the activity feed, newest first. */
export async function getActivityFeed({ area, type, q, page = 1 }: FeedFilters, pageSize = 40) {
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (type) filter.type = type;
  else if (area) filter.type = { $regex: `^${area.replace(/[^a-z]/g, "")}\\.` };
  if (q) {
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [{ actorEmail: { $regex: escaped, $options: "i" } }, { summary: { $regex: escaped, $options: "i" } }];
  }
  const [events, total] = await Promise.all([
    ActivityEvent.find(filter)
      .sort({ createdAt: -1 })
      .skip((Math.max(1, page) - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    ActivityEvent.countDocuments(filter),
  ]);
  return {
    total,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
    events: events.map((event) => ({
      id: event._id.toString(),
      type: event.type,
      summary: event.summary,
      actorEmail: event.actorEmail ?? null,
      amountCents: event.amountCents ?? null,
      currency: event.currency ?? null,
      createdAt: new Date(event.createdAt).toISOString(),
    })),
  };
}

/** Small counts for the admin sidebar: things waiting on someone. */
export async function getNavBadges(): Promise<Record<string, number>> {
  await connectDB();
  const [inquiries, creators, courses, overdue, renewals] = await Promise.all([
    Contact.countDocuments({ $or: [{ status: "new" }, { status: { $exists: false } }] }),
    AcademyStudent.countDocuments(PENDING_CREATOR_FILTER),
    CreatorCourse.countDocuments({ status: "pending_review" }),
    Project.countDocuments({ dueDate: { $lt: new Date() }, stage: { $in: OPEN_STAGES } }),
    countRenewalsDue(),
  ]);
  return {
    "/admin/inquiries": inquiries,
    "/admin/creators": creators,
    "/admin/marketplace": courses,
    "/admin/projects": overdue,
    "/admin/stack": renewals,
  };
}

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Contact from "@/models/Contact";
import Project, { type IProject } from "@/models/Project";
import {
  CURRENCIES,
  OPEN_STAGES,
  PROJECT_KIND_IDS,
  PROJECT_PRIORITIES,
  PROJECT_STAGE_IDS,
  WON_STAGES,
  WORKING_STAGES,
  toCents,
  type ProjectStage,
} from "@/lib/studio-constants";

/** The signed-in admin, or null. API routes return 401 on null. */
export async function getAdminSession() {
  return getServerSession(authOptions);
}

const iso = (date?: Date | null) => (date ? new Date(date).toISOString() : null);

/** Plain JSON for client components and API responses. */
export function serializeProject(project: IProject) {
  return {
    id: project._id.toString(),
    title: project.title,
    kind: project.kind,
    stage: project.stage,
    priority: project.priority ?? "normal",
    client: {
      name: project.client?.name ?? "",
      email: project.client?.email ?? "",
      company: project.client?.company ?? "",
      phone: project.client?.phone ?? "",
    },
    summary: project.summary ?? "",
    valueCents: project.valueCents ?? null,
    paidCents: project.paidCents ?? null,
    currency: project.currency ?? "NGN",
    startDate: iso(project.startDate),
    dueDate: iso(project.dueDate),
    owner: project.owner ?? "",
    tags: project.tags ?? [],
    links: (project.links ?? []).map((link) => ({ id: link._id.toString(), label: link.label, url: link.url })),
    milestones: (project.milestones ?? []).map((milestone) => ({
      id: milestone._id.toString(),
      title: milestone.title,
      dueDate: iso(milestone.dueDate),
      done: Boolean(milestone.done),
      doneAt: iso(milestone.doneAt),
    })),
    notes: (project.notes ?? [])
      .map((note) => ({
        id: note._id.toString(),
        body: note.body,
        kind: note.kind ?? "note",
        author: note.author ?? "",
        createdAt: iso(note.createdAt) ?? "",
      }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    sourceInquiryId: project.sourceInquiryId ? project.sourceInquiryId.toString() : null,
    stageChangedAt: iso(project.stageChangedAt),
    closedAt: iso(project.closedAt),
    createdAt: iso(project.createdAt) ?? "",
    updatedAt: iso(project.updatedAt) ?? "",
  };
}

export type ProjectView = ReturnType<typeof serializeProject>;

/** A project is overdue when it has a due date in the past and work isn't finished. */
export function isOverdue(project: Pick<ProjectView, "dueDate" | "stage">, now = Date.now()) {
  return Boolean(
    project.dueDate &&
      new Date(project.dueDate).getTime() < now &&
      (OPEN_STAGES as string[]).includes(project.stage),
  );
}

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : undefined;

function dateOrNull(value: unknown) {
  if (value === null || value === "") return null;
  if (typeof value !== "string") return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function safeUrl(value: unknown) {
  const raw = text(value, 500);
  if (!raw) return undefined;
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(withScheme);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

export type ProjectInput = Record<string, unknown>;

/**
 * Turns a request body into the fields a project may hold. Only keys that are
 * present are returned, so the same parser serves create and partial update.
 */
export function parseProjectInput(body: ProjectInput) {
  const fields: Record<string, unknown> = {};
  const errors: string[] = [];

  if ("title" in body) {
    const title = text(body.title, 140);
    if (!title) errors.push("A title is required.");
    else fields.title = title;
  }
  if ("kind" in body) {
    if ((PROJECT_KIND_IDS as string[]).includes(String(body.kind))) fields.kind = body.kind;
    else errors.push("Choose a valid project type.");
  }
  if ("stage" in body) {
    if ((PROJECT_STAGE_IDS as string[]).includes(String(body.stage))) fields.stage = body.stage;
    else errors.push("Choose a valid stage.");
  }
  if ("priority" in body) {
    if ((PROJECT_PRIORITIES as readonly string[]).includes(String(body.priority))) fields.priority = body.priority;
    else errors.push("Choose a valid priority.");
  }
  if ("currency" in body) {
    if ((CURRENCIES as readonly string[]).includes(String(body.currency))) fields.currency = body.currency;
    else errors.push("Choose a supported currency.");
  }
  if ("client" in body && body.client && typeof body.client === "object") {
    const client = body.client as Record<string, unknown>;
    const email = text(client.email, 200);
    if (email && !/^\S+@\S+\.\S+$/.test(email)) errors.push("The client email doesn't look right.");
    fields.client = {
      name: text(client.name, 120) ?? "",
      email: email ?? "",
      company: text(client.company, 140) ?? "",
      phone: text(client.phone, 40) ?? "",
    };
  }
  if ("summary" in body) fields.summary = text(body.summary, 4000) ?? "";
  if ("owner" in body) fields.owner = text(body.owner, 80) ?? "";
  for (const [key, target] of [["value", "valueCents"], ["paid", "paidCents"]] as const) {
    if (key in body) {
      if (body[key] === "" || body[key] === null) fields[target] = null;
      else {
        const cents = toCents(body[key]);
        if (cents === undefined) errors.push(`Enter the ${key === "value" ? "project value" : "amount paid"} as a number.`);
        else fields[target] = cents;
      }
    }
  }
  for (const key of ["startDate", "dueDate"] as const) {
    if (key in body) {
      const date = dateOrNull(body[key]);
      if (date === undefined) errors.push("A date couldn't be read.");
      else fields[key] = date;
    }
  }
  if ("tags" in body) {
    const raw = Array.isArray(body.tags) ? body.tags : String(body.tags ?? "").split(",");
    fields.tags = [...new Set(raw.map((tag) => String(tag).trim().toLowerCase()).filter(Boolean))].slice(0, 12);
  }
  if ("links" in body && Array.isArray(body.links)) {
    fields.links = body.links
      .map((link) => {
        const item = link as Record<string, unknown>;
        const url = safeUrl(item.url);
        return url ? { label: text(item.label, 60) || new URL(url).hostname, url } : null;
      })
      .filter(Boolean)
      .slice(0, 20);
  }
  if ("milestones" in body && Array.isArray(body.milestones)) {
    fields.milestones = body.milestones
      .map((entry) => {
        const item = entry as Record<string, unknown>;
        const title = text(item.title, 200);
        if (!title) return null;
        const done = Boolean(item.done);
        const due = dateOrNull(item.dueDate);
        return {
          ...(typeof item.id === "string" && /^[a-f0-9]{24}$/.test(item.id) ? { _id: item.id } : {}),
          title,
          dueDate: due ?? undefined,
          done,
          doneAt: done ? (dateOrNull(item.doneAt) ?? new Date()) : undefined,
        };
      })
      .filter(Boolean)
      .slice(0, 50);
  }

  return { fields, errors };
}

type Money = { currency: string; cents: number };

function addMoney(list: Money[], currency: string, cents: number) {
  if (!cents) return;
  const row = list.find((item) => item.currency === currency);
  if (row) row.cents += cents;
  else list.push({ currency, cents });
}

export type StudioSummary = Awaited<ReturnType<typeof getStudioSummary>>;

/** Pipeline numbers for the overview and the projects board. */
export async function getStudioSummary() {
  await connectDB();
  const [projects, newInquiries] = await Promise.all([
    Project.find()
      .select("title stage valueCents paidCents currency dueDate closedAt createdAt milestones")
      .lean<Pick<IProject, "_id" | "title" | "stage" | "valueCents" | "paidCents" | "currency" | "dueDate" | "closedAt" | "createdAt" | "milestones">[]>(),
    Contact.countDocuments({ $or: [{ status: "new" }, { status: { $exists: false } }] }),
  ]);

  const now = Date.now();
  const weekAhead = now + 7 * 86_400_000;
  const yearStart = new Date(new Date().getFullYear(), 0, 1).getTime();
  const stageCounts = Object.fromEntries(PROJECT_STAGE_IDS.map((id) => [id, 0])) as Record<ProjectStage, number>;
  const pipeline: Money[] = [];
  const contracted: Money[] = [];
  const received: Money[] = [];
  const overdue: { id: string; title: string; dueDate: string }[] = [];
  let dueSoon = 0;
  let wonThisYear = 0;
  let openMilestones = 0;

  for (const project of projects) {
    stageCounts[project.stage] = (stageCounts[project.stage] ?? 0) + 1;
    const currency = project.currency ?? "NGN";
    if (project.stage === "lead" || project.stage === "proposal") addMoney(pipeline, currency, project.valueCents ?? 0);
    if (WON_STAGES.includes(project.stage)) {
      addMoney(contracted, currency, project.valueCents ?? 0);
      addMoney(received, currency, project.paidCents ?? 0);
      if (new Date(project.createdAt).getTime() >= yearStart || (project.closedAt && new Date(project.closedAt).getTime() >= yearStart)) {
        wonThisYear += 1;
      }
    }
    const due = project.dueDate ? new Date(project.dueDate).getTime() : null;
    if (due !== null && OPEN_STAGES.includes(project.stage)) {
      if (due < now) overdue.push({ id: project._id.toString(), title: project.title, dueDate: new Date(due).toISOString() });
      else if (due <= weekAhead) dueSoon += 1;
    }
    if (WORKING_STAGES.includes(project.stage)) {
      openMilestones += (project.milestones ?? []).filter((milestone) => !milestone.done).length;
    }
  }

  const outstanding = contracted.map((row) => ({
    currency: row.currency,
    cents: Math.max(0, row.cents - (received.find((item) => item.currency === row.currency)?.cents ?? 0)),
  }));

  return {
    total: projects.length,
    stageCounts,
    leads: stageCounts.lead + stageCounts.proposal,
    working: WORKING_STAGES.reduce((sum, stage) => sum + stageCounts[stage], 0),
    pipeline,
    contracted,
    received,
    outstanding: outstanding.filter((row) => row.cents > 0),
    overdue,
    dueSoon,
    wonThisYear,
    openMilestones,
    newInquiries,
  };
}

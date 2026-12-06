/* Client-safe vocabulary for the studio side of the admin: projects (client
   gigs, collaborations, partnerships) and the product registry. No server
   imports here, so client components can use it. */

export const PROJECT_STAGES = [
  { id: "lead", label: "Lead", hint: "A conversation, not yet scoped", open: true },
  { id: "proposal", label: "Proposal", hint: "Scoped and quoted, waiting on a yes", open: true },
  { id: "active", label: "In progress", hint: "Signed and being built", open: true },
  { id: "review", label: "Client review", hint: "Built, waiting on feedback or sign-off", open: true },
  { id: "delivered", label: "Delivered", hint: "Launched and handed over", open: false },
  { id: "maintenance", label: "Maintenance", hint: "Live, on a support or retainer plan", open: false },
  { id: "paused", label: "Paused", hint: "On hold by either side", open: false },
  { id: "lost", label: "Lost", hint: "Declined or went elsewhere", open: false },
] as const;

export type ProjectStage = (typeof PROJECT_STAGES)[number]["id"];
export const PROJECT_STAGE_IDS = PROJECT_STAGES.map((stage) => stage.id) as ProjectStage[];
/** Stages still moving through the pipeline. */
export const OPEN_STAGES: ProjectStage[] = PROJECT_STAGES.filter((stage) => stage.open).map((stage) => stage.id);
/** Stages where work is being done or supported right now. */
export const WORKING_STAGES: ProjectStage[] = ["active", "review", "maintenance"];
/** Stages that count as won business. */
export const WON_STAGES: ProjectStage[] = ["active", "review", "delivered", "maintenance"];

export const PROJECT_KINDS = [
  { id: "website", label: "Website" },
  { id: "webapp", label: "Web app" },
  { id: "mobile", label: "Mobile app" },
  { id: "product", label: "New product" },
  { id: "collaboration", label: "Collaboration" },
  { id: "partnership", label: "Partnership" },
  { id: "investment", label: "Investment" },
  { id: "other", label: "Other" },
] as const;

export type ProjectKind = (typeof PROJECT_KINDS)[number]["id"];
export const PROJECT_KIND_IDS = PROJECT_KINDS.map((kind) => kind.id) as ProjectKind[];

export const PROJECT_PRIORITIES = ["low", "normal", "high"] as const;
export type ProjectPriority = (typeof PROJECT_PRIORITIES)[number];

export const CURRENCIES = ["NGN", "USD", "GBP", "EUR"] as const;

export const INQUIRY_STATUSES = [
  { id: "new", label: "New" },
  { id: "replied", label: "Replied" },
  { id: "converted", label: "Converted" },
  { id: "archived", label: "Archived" },
] as const;

export type InquiryStatus = (typeof INQUIRY_STATUSES)[number]["id"];
export const INQUIRY_STATUS_IDS = INQUIRY_STATUSES.map((status) => status.id) as InquiryStatus[];

export const PRODUCT_STATUSES = [
  { id: "live", label: "Live" },
  { id: "beta", label: "Beta" },
  { id: "building", label: "Building" },
  { id: "paused", label: "Paused" },
  { id: "retired", label: "Retired" },
] as const;

export type ProductStatus = (typeof PRODUCT_STATUSES)[number]["id"];
export const PRODUCT_STATUS_IDS = PRODUCT_STATUSES.map((status) => status.id) as ProductStatus[];

export function stageLabel(id: string) {
  return PROJECT_STAGES.find((stage) => stage.id === id)?.label ?? id;
}

export function kindLabel(id: string) {
  return PROJECT_KINDS.find((kind) => kind.id === id)?.label ?? id;
}

/** Maps a contact-form topic label ("Web app") to a project kind. */
export function kindFromTopic(topic: string | undefined): ProjectKind {
  const value = (topic ?? "").toLowerCase();
  if (value.includes("web app")) return "webapp";
  if (value.includes("website")) return "website";
  if (value.includes("mobile")) return "mobile";
  if (value.includes("partner")) return "partnership";
  if (value.includes("invest")) return "investment";
  if (value.includes("product")) return "product";
  return "other";
}

/**
 * The contact form sends "Topic: …" and "Company: …" lines ahead of the
 * message. Split them out so the admin can show them as fields.
 */
export function parseInquiryMessage(message: string) {
  const lines = message.split("\n");
  let topic: string | undefined;
  let company: string | undefined;
  let index = 0;
  for (; index < Math.min(lines.length, 3); index += 1) {
    const line = lines[index].trim();
    const topicMatch = /^Topic:\s*(.+)$/i.exec(line);
    const companyMatch = /^Company:\s*(.+)$/i.exec(line);
    if (topicMatch) topic = topicMatch[1].trim();
    else if (companyMatch) company = companyMatch[1].trim();
    else break;
  }
  const body = lines.slice(index).join("\n").trim();
  return { topic, company, body: body || message };
}

/** Whole currency units typed in a form → minor units, or undefined. */
export function toCents(value: unknown) {
  if (value === "" || value === null || value === undefined) return undefined;
  const amount = Number(String(value).replace(/,/g, ""));
  if (!Number.isFinite(amount) || amount < 0) return undefined;
  return Math.round(amount * 100);
}

/* The project form's shape and blank state. Kept here, not in the form's
   client module, because server pages spread it to prefill the form. */
export type ProjectFormValues = {
  title: string;
  kind: string;
  stage: string;
  priority: string;
  client: { name: string; email: string; company: string; phone: string };
  summary: string;
  value: string;
  paid: string;
  currency: string;
  startDate: string;
  dueDate: string;
  owner: string;
  tags: string;
};


export const EMPTY_PROJECT: ProjectFormValues = {
  title: "",
  kind: "website",
  stage: "lead",
  priority: "normal",
  client: { name: "", email: "", company: "", phone: "" },
  summary: "",
  value: "",
  paid: "",
  currency: "NGN",
  startDate: "",
  dueDate: "",
  owner: "",
  tags: "",
};

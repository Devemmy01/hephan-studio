/* Client-safe vocabulary and pure helpers for the stack registry: the
   technologies Hephan builds with and the third-party services it pays for or
   manages, for its own products and for clients. No server imports here. */

export const STACK_KINDS = [
  { id: "service", label: "Service", hint: "An account with a provider: hosting, payments, email" },
  { id: "technology", label: "Technology", hint: "A framework, language or library we build with" },
] as const;
export type StackKind = (typeof STACK_KINDS)[number]["id"];
export const STACK_KIND_IDS = STACK_KINDS.map((kind) => kind.id) as StackKind[];

export const STACK_CATEGORIES = [
  { id: "framework", label: "Frameworks" },
  { id: "language", label: "Languages" },
  { id: "ui", label: "UI & styling" },
  { id: "hosting", label: "Hosting & deploys" },
  { id: "database", label: "Databases & caches" },
  { id: "auth", label: "Sign-in & auth" },
  { id: "payments", label: "Payments" },
  { id: "email", label: "Email & messaging" },
  { id: "media", label: "Storage & media" },
  { id: "ai", label: "AI" },
  { id: "analytics", label: "Analytics & SEO" },
  { id: "monitoring", label: "Monitoring" },
  { id: "domain", label: "Domains & DNS" },
  { id: "devtools", label: "Code & tooling" },
  { id: "design", label: "Design" },
  { id: "other", label: "Other" },
] as const;
export type StackCategory = (typeof STACK_CATEGORIES)[number]["id"];
export const STACK_CATEGORY_IDS = STACK_CATEGORIES.map((category) => category.id) as StackCategory[];

export const STACK_STATUSES = [
  { id: "active", label: "In use" },
  { id: "trial", label: "On trial" },
  { id: "evaluating", label: "Evaluating" },
  { id: "retired", label: "Retired" },
] as const;
export type StackStatus = (typeof STACK_STATUSES)[number]["id"];
export const STACK_STATUS_IDS = STACK_STATUSES.map((status) => status.id) as StackStatus[];

export const BILLING_CYCLES = [
  { id: "free", label: "Free" },
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
  { id: "usage", label: "Pay as you go" },
  { id: "one_off", label: "One-off" },
] as const;
export type BillingCycle = (typeof BILLING_CYCLES)[number]["id"];
export const BILLING_CYCLE_IDS = BILLING_CYCLES.map((cycle) => cycle.id) as BillingCycle[];

/** Who holds and pays for the account. */
export const STACK_OWNERSHIP = [
  { id: "hephan", label: "Hephan" },
  { id: "client", label: "Client" },
] as const;
export type StackOwnership = (typeof STACK_OWNERSHIP)[number]["id"];

export const categoryLabel = (id: string) => STACK_CATEGORIES.find((category) => category.id === id)?.label ?? id;
export const billingLabel = (id: string) => BILLING_CYCLES.find((cycle) => cycle.id === id)?.label ?? id;
export const stackStatusLabel = (id: string) => STACK_STATUSES.find((status) => status.id === id)?.label ?? id;

/* ------------------------------------------------------------------ */
/* Keys and passwords never belong in the registry.                    */
/* ------------------------------------------------------------------ */

const SECRET_PATTERNS = [
  /\bsk_(live|test)_[A-Za-z0-9]{8,}/, // Paystack, Stripe secret keys
  /\b(pk|rk)_(live|test)_[A-Za-z0-9]{8,}/,
  /FLW(SECK|PUBK)(_TEST)?-[A-Za-z0-9]{8,}/, // Flutterwave
  /\bre_[A-Za-z0-9_]{16,}/, // Resend
  /\bAIza[0-9A-Za-z_-]{30,}/, // Google API keys
  /\b(ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{20,}/, // GitHub tokens
  /\bxox[abpr]-[A-Za-z0-9-]{10,}/, // Slack tokens
  /\bAKIA[0-9A-Z]{16}\b/, // AWS access key ids
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\b[a-z+]+:\/\/[^\s:/@]+:[^\s@]+@/i, // URLs with a password, e.g. mongodb+srv://user:pass@
  /\b(password|passwd|pwd|secret|api[_ -]?key|token)\s*[:=]\s*\S{6,}/i,
];

/**
 * True when text looks like it contains a credential. Long random strings
 * (32+ characters mixing letters and digits, no spaces) count too, since
 * that is what most API keys look like.
 */
export function looksLikeSecret(text: string) {
  if (!text) return false;
  if (SECRET_PATTERNS.some((pattern) => pattern.test(text))) return true;
  return text.split(/\s+/).some((word) => {
    const token = word.replace(/^[("'`]+|[)"'`.,;]+$/g, "");
    if (token.length < 32 || /^https?:\/\//i.test(token) || token.includes("/")) return false;
    return /^[A-Za-z0-9_\-+=]+$/.test(token) && /[A-Za-z]/.test(token) && /\d/.test(token);
  });
}

export const SECRET_WARNING =
  "That looks like a key or password. Keep secrets in Vercel's environment settings or a password manager, and note here only where they live.";

/* ------------------------------------------------------------------ */
/* Renewals                                                            */
/* ------------------------------------------------------------------ */

export type RenewalInput = {
  status: string;
  billing: string;
  renewsAt: string | null;
  autoRenews: boolean;
};

export type RenewalState = "none" | "ok" | "upcoming" | "due" | "lapsed";

const DAY = 86_400_000;
/** How far ahead a manual renewal or trial end starts asking for action. */
export const RENEWAL_WARNING_DAYS = 30;
/** How far ahead an automatic charge is mentioned (informational only). */
export const CHARGE_NOTICE_DAYS = 7;

function addMonths(date: Date, months: number) {
  const next = new Date(date);
  const day = next.getUTCDate();
  next.setUTCDate(1);
  next.setUTCMonth(next.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
  next.setUTCDate(Math.min(day, lastDay));
  return next;
}

/**
 * The next date that matters. Automatic monthly and yearly renewals roll
 * forward past today, so a plan that renewed last month shows next month's
 * date instead of looking overdue.
 */
export function nextRenewal(item: RenewalInput, now = new Date()): Date | null {
  if (!item.renewsAt) return null;
  const anchor = new Date(item.renewsAt);
  if (Number.isNaN(anchor.getTime())) return null;
  const step = item.billing === "monthly" ? 1 : item.billing === "yearly" ? 12 : 0;
  if (!item.autoRenews || !step) return anchor;
  // Count whole periods from the original date, so a plan billed on the
  // 31st stays on month-ends instead of drifting to the 28th after February.
  // Compared by day, so a renewal due today still shows as today.
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  let date = anchor;
  for (let periods = 1; date.getTime() < today && periods <= 1200; periods += 1) date = addMonths(anchor, step * periods);
  return date;
}

export function renewalState(item: RenewalInput, now = new Date()): RenewalState {
  if (item.status === "retired") return "none";
  const date = nextRenewal(item, now);
  if (!date) return "none";
  const days = (date.getTime() - now.getTime()) / DAY;
  if (item.autoRenews && (item.billing === "monthly" || item.billing === "yearly")) {
    return days <= CHARGE_NOTICE_DAYS ? "upcoming" : "ok";
  }
  // Manual renewals, trials and one-off expiries need someone to act.
  if (days < -1) return "lapsed";
  if (days <= RENEWAL_WARNING_DAYS) return "due";
  return "ok";
}

/** Whether a person needs to do something about this renewal. */
export const needsRenewalAction = (state: RenewalState) => state === "due" || state === "lapsed";

/* ------------------------------------------------------------------ */
/* Spend                                                               */
/* ------------------------------------------------------------------ */

export type SpendInput = { status: string; billing: string; costCents: number | null; currency: string };

/** What an item costs per month: yearly plans spread over twelve months. */
export function monthlyCents(item: SpendInput) {
  if (item.status === "retired" || !item.costCents) return 0;
  if (item.billing === "monthly") return item.costCents;
  if (item.billing === "yearly") return Math.round(item.costCents / 12);
  return 0;
}

/** Monthly run-rate per currency, largest first. */
export function monthlyRunRate(items: SpendInput[]) {
  const totals = new Map<string, number>();
  for (const item of items) {
    const cents = monthlyCents(item);
    if (cents) totals.set(item.currency, (totals.get(item.currency) ?? 0) + cents);
  }
  return [...totals.entries()].map(([currency, cents]) => ({ currency, cents })).sort((a, b) => b.cents - a.cents);
}

/* ------------------------------------------------------------------ */
/* Environment variables                                               */
/* ------------------------------------------------------------------ */

/**
 * Env variable names, one per entry. "A|B" means either one will do.
 * Only names are ever stored; values stay in the environment.
 */
export function parseEnvKeys(value: unknown): string[] {
  const list = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[,\n]/) : [];
  return [
    ...new Set(
      list
        .map((entry) => String(entry).trim().toUpperCase().replace(/\s*\|\s*/g, "|"))
        .filter((entry) => /^[A-Z][A-Z0-9_]{1,80}(\|[A-Z][A-Z0-9_]{1,80})*$/.test(entry)),
    ),
  ].slice(0, 20);
}

export const envKeyLabel = (key: string) => key.split("|").join(" or ");

/* ------------------------------------------------------------------ */
/* The add/edit form. Kept here, not in the client form module, so     */
/* server pages can build prefilled values.                            */
/* ------------------------------------------------------------------ */

export type StackFormValues = {
  name: string;
  kind: StackKind;
  category: StackCategory;
  status: StackStatus;
  purpose: string;
  version: string;
  plan: string;
  billing: BillingCycle;
  cost: string;
  currency: string;
  renewsAt: string;
  autoRenews: boolean;
  ownership: StackOwnership;
  accountEmail: string;
  credentialsLocation: string;
  dashboardUrl: string;
  website: string;
  envKeys: string;
  productIds: string[];
  projectIds: string[];
  notes: string;
};

export const EMPTY_STACK_FORM: StackFormValues = {
  name: "",
  kind: "service",
  category: "hosting",
  status: "active",
  purpose: "",
  version: "",
  plan: "",
  billing: "free",
  cost: "",
  currency: "USD",
  renewsAt: "",
  autoRenews: true,
  ownership: "hephan",
  accountEmail: "",
  credentialsLocation: "",
  dashboardUrl: "",
  website: "",
  envKeys: "",
  productIds: [],
  projectIds: [],
  notes: "",
};

/** Service details worth filling in; technologies need none of these. */
export function missingDetails(item: {
  kind: string;
  category: string;
  status: string;
  accountEmail: string;
  dashboardUrl: string;
  renewsAt: string | null;
  billing: string;
}) {
  if (item.kind !== "service" || item.status === "retired") return [];
  const gaps: string[] = [];
  if (!item.accountEmail) gaps.push("account email");
  if (!item.dashboardUrl) gaps.push("dashboard link");
  if (!item.renewsAt && (item.category === "domain" || item.billing === "yearly" || item.status === "trial")) gaps.push("renewal date");
  return gaps;
}

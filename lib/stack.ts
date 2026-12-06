import { isValidObjectId } from "mongoose";
import connectDB from "@/lib/mongodb";
import { ensureProducts } from "@/lib/products";
import {
  BILLING_CYCLE_IDS,
  SECRET_WARNING,
  STACK_CATEGORY_IDS,
  STACK_KIND_IDS,
  STACK_STATUS_IDS,
  looksLikeSecret,
  monthlyRunRate,
  needsRenewalAction,
  nextRenewal,
  parseEnvKeys,
  renewalState,
  type StackCategory,
  type StackKind,
} from "@/lib/stack-constants";
import { CURRENCIES, toCents } from "@/lib/studio-constants";
import Product from "@/models/Product";
import StackItem, { type IStackItem } from "@/models/StackItem";

/* ------------------------------------------------------------------ */
/* What the registry starts with: this codebase and the sibling        */
/* products, as their package.json and env files show them.            */
/* ------------------------------------------------------------------ */

type Seed = Partial<Omit<IStackItem, "productIds" | "projectIds">> & {
  name: string;
  kind: StackKind;
  category: StackCategory;
  products: string[];
};

const HERE = ["website", "academy"];
const ALL = ["website", "academy", "mindfuel", "chapread"];

const SEEDS: Seed[] = [
  // Technologies
  { name: "Next.js", kind: "technology", category: "framework", version: "15.5", purpose: "App framework: pages, server rendering and API routes.", website: "https://nextjs.org", products: ALL, notes: "Chapread runs Next.js 16." },
  { name: "React", kind: "technology", category: "framework", version: "19", purpose: "UI library under every product.", website: "https://react.dev", products: ALL },
  { name: "TypeScript", kind: "technology", category: "language", version: "5", purpose: "Typed JavaScript across the codebases.", website: "https://www.typescriptlang.org", products: ALL },
  { name: "Tailwind CSS", kind: "technology", category: "ui", version: "3", purpose: "Styling.", website: "https://tailwindcss.com", products: [...HERE, "mindfuel"] },
  { name: "Framer Motion", kind: "technology", category: "ui", version: "12", purpose: "Animation and page transitions.", website: "https://motion.dev", products: [...HERE, "mindfuel"] },
  { name: "Tiptap", kind: "technology", category: "ui", version: "3", purpose: "Rich-text editor for the journal and Chapread chapters.", website: "https://tiptap.dev", products: ["website", "chapread"] },
  { name: "Mongoose", kind: "technology", category: "database", version: "8", purpose: "MongoDB models and queries.", website: "https://mongoosejs.com", products: ALL, notes: "Chapread runs Mongoose 9." },
  { name: "NextAuth", kind: "technology", category: "auth", version: "4", purpose: "Admin console sign-in.", website: "https://next-auth.js.org", products: HERE },
  { name: "pdf-lib", kind: "technology", category: "other", version: "1.17", purpose: "Academy certificates; Chapread exports.", website: "https://pdf-lib.js.org", products: ["academy", "chapread"] },

  // Services
  { name: "Vercel", kind: "service", category: "hosting", purpose: "Hosting, deploys from GitHub, and Web Analytics.", dashboardUrl: "https://vercel.com/dashboard", website: "https://vercel.com", products: ALL },
  { name: "GitHub", kind: "service", category: "devtools", purpose: "Source code; pushes to main deploy to Vercel.", dashboardUrl: "https://github.com", website: "https://github.com", products: ALL },
  { name: "MongoDB Atlas", kind: "service", category: "database", purpose: "Main database. Hephan's data lives in the \"hephan\" database.", plan: "Free (M0)", billing: "free", dashboardUrl: "https://cloud.mongodb.com", website: "https://www.mongodb.com/atlas", envKeys: ["MONGODB_URI"], products: ALL, notes: "Each product has its own cluster. Free clusters pause after long inactivity and can't be backed up on demand." },
  { name: "Firebase Authentication", kind: "service", category: "auth", purpose: "Learner and reader sign-in (Google and email).", dashboardUrl: "https://console.firebase.google.com", website: "https://firebase.google.com/products/auth", envKeys: ["NEXT_PUBLIC_FIREBASE_API_KEY", "NEXT_PUBLIC_FIREBASE_PROJECT_ID", "FIREBASE_PROJECT_ID", "FIREBASE_PRIVATE_KEY"], products: ["academy", "mindfuel", "chapread"] },
  { name: "Bunny Stream", kind: "service", category: "media", purpose: "Creator lesson videos with signed playback.", billing: "usage", dashboardUrl: "https://dash.bunny.net", website: "https://bunny.net/stream", envKeys: ["BUNNY_STREAM_LIBRARY_ID", "BUNNY_STREAM_API_KEY", "BUNNY_STREAM_TOKEN_AUTH_KEY"], products: ["academy"] },
  { name: "Flutterwave", kind: "service", category: "payments", purpose: "Academy subscriptions and certificate payments.", plan: "Per-transaction fees", billing: "usage", dashboardUrl: "https://app.flutterwave.com", website: "https://flutterwave.com", envKeys: ["FLUTTERWAVE_SECRET_KEY", "FLUTTERWAVE_WEBHOOK_SECRET_HASH"], products: ["academy"] },
  { name: "Paystack", kind: "service", category: "payments", purpose: "Marketplace course sales with creator split payouts; Chapread subscriptions.", plan: "Per-transaction fees", billing: "usage", dashboardUrl: "https://dashboard.paystack.com", website: "https://paystack.com", envKeys: ["PAYSTACK_SECRET_KEY"], products: ["academy", "chapread"] },
  { name: "Resend", kind: "service", category: "email", purpose: "Transactional email: receipts, reminders, contact replies.", dashboardUrl: "https://resend.com/overview", website: "https://resend.com", envKeys: ["RESEND_API_KEY"], products: ALL, notes: "hephanstudio.com must be a verified sending domain." },
  { name: "Google Gemini API", kind: "service", category: "ai", purpose: "The Academy's AI tutor and lesson help.", billing: "usage", dashboardUrl: "https://aistudio.google.com", website: "https://ai.google.dev", envKeys: ["GEMINI_API_KEY|GOOGLE_AI_API_KEY"], products: ["academy"] },
  { name: "YouTube Data API", kind: "service", category: "media", purpose: "Finds supporting videos for Academy lessons.", plan: "Free quota", billing: "free", dashboardUrl: "https://console.cloud.google.com/apis/api/youtube.googleapis.com", website: "https://developers.google.com/youtube/v3", envKeys: ["YOUTUBE_API_KEY"], products: ["academy"] },
  { name: "Google Search Console", kind: "service", category: "analytics", purpose: "Search performance and indexing for hephanstudio.com.", billing: "free", dashboardUrl: "https://search.google.com/search-console", website: "https://search.google.com/search-console", products: HERE, notes: "Verify the domain by DNS record, or set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION for the meta-tag method." },
  { name: "Upstash Redis", kind: "service", category: "database", purpose: "Caching and rate limits.", dashboardUrl: "https://console.upstash.com", website: "https://upstash.com", products: ["mindfuel", "chapread"] },
  { name: "Cloudinary", kind: "service", category: "media", purpose: "MindFuel image uploads and transforms.", dashboardUrl: "https://console.cloudinary.com", website: "https://cloudinary.com", products: ["mindfuel"] },
  { name: "Cloudflare R2", kind: "service", category: "media", purpose: "Chapread file storage and CDN.", billing: "usage", dashboardUrl: "https://dash.cloudflare.com", website: "https://www.cloudflare.com/developer-platform/r2/", products: ["chapread"] },

  // Domains
  { name: "hephanstudio.com", kind: "service", category: "domain", purpose: "Studio and Academy domain.", billing: "yearly", autoRenews: false, products: HERE, status: "evaluating", notes: "Not registered yet. Once bought, add the registrar, its dashboard and the renewal date so it never lapses." },
  { name: "mind-fuel.app", kind: "service", category: "domain", purpose: "MindFuel's domain.", billing: "yearly", autoRenews: false, products: ["mindfuel"], notes: "Add the registrar's dashboard and the renewal date so it never lapses." },
];

/** Seeds the registry once, when it is empty. */
export async function ensureStack() {
  await connectDB();
  if ((await StackItem.estimatedDocumentCount()) > 0) return;
  await ensureProducts();
  const products = await Product.find().select("key").lean();
  const idFor = new Map(products.map((product) => [product.key, product._id]));
  await StackItem.bulkWrite(
    SEEDS.map(({ products: keys, ...seed }) => ({
      updateOne: {
        filter: { name: seed.name },
        update: {
          $setOnInsert: {
            status: "active",
            billing: "free",
            currency: "USD",
            autoRenews: true,
            ownership: "hephan",
            envKeys: [],
            ...seed,
            productIds: keys.flatMap((key) => idFor.get(key) ?? []),
            projectIds: [],
          },
        },
        upsert: true,
      },
    })),
  );
}

/* ------------------------------------------------------------------ */
/* Reading                                                             */
/* ------------------------------------------------------------------ */

const env = (name: string) => (process.env[name] ?? "").trim().length > 0;

/** Env entries not set here. Names only: values are never read out. */
export function missingEnv(keys: string[]) {
  return keys.filter((key) => !key.split("|").some(env));
}

const iso = (date?: Date | null) => (date ? new Date(date).toISOString() : null);

export function serializeStackItem(item: IStackItem) {
  const envKeys = item.envKeys ?? [];
  return {
    id: item._id.toString(),
    name: item.name,
    kind: item.kind,
    category: item.category,
    status: item.status,
    purpose: item.purpose ?? "",
    version: item.version ?? "",
    plan: item.plan ?? "",
    billing: item.billing,
    costCents: item.costCents ?? null,
    currency: item.currency,
    renewsAt: iso(item.renewsAt),
    autoRenews: item.autoRenews !== false,
    ownership: item.ownership ?? "hephan",
    accountEmail: item.accountEmail ?? "",
    credentialsLocation: item.credentialsLocation ?? "",
    dashboardUrl: item.dashboardUrl ?? "",
    website: item.website ?? "",
    envKeys,
    envMissing: missingEnv(envKeys),
    productIds: (item.productIds ?? []).map(String),
    projectIds: (item.projectIds ?? []).map(String),
    notes: item.notes ?? "",
    updatedAt: iso(item.updatedAt) ?? "",
  };
}

export type StackItemView = ReturnType<typeof serializeStackItem>;

export async function listStack(filter: Record<string, unknown> = {}) {
  await ensureStack();
  const items = await StackItem.find(filter).sort({ category: 1, name: 1 }).lean();
  return items.map(serializeStackItem);
}

/** Renewals that need someone, and Hephan's own monthly spend. */
export async function getStackSummary() {
  await ensureStack();
  const items = (await StackItem.find({ status: { $ne: "retired" } }).lean()).map(serializeStackItem);
  const now = new Date();
  const renewals = items
    .map((item) => ({ item, state: renewalState(item, now), date: nextRenewal(item, now) }))
    .filter((row) => needsRenewalAction(row.state))
    .sort((a, b) => (a.date?.getTime() ?? 0) - (b.date?.getTime() ?? 0))
    .map(({ item, state, date }) => ({ id: item.id, name: item.name, state, date: iso(date) }));
  return {
    renewals,
    spend: monthlyRunRate(items.filter((item) => item.ownership === "hephan")),
    services: items.filter((item) => item.kind === "service").length,
    technologies: items.filter((item) => item.kind === "technology").length,
  };
}

export type StackSummary = Awaited<ReturnType<typeof getStackSummary>>;

/** Number of renewals needing action, for the sidebar. Cheap enough per page. */
export async function countRenewalsDue() {
  await connectDB();
  const items = await StackItem.find({ status: { $ne: "retired" }, renewsAt: { $exists: true, $ne: null } })
    .select("status billing renewsAt autoRenews")
    .lean();
  const now = new Date();
  return items.filter((item) =>
    needsRenewalAction(
      renewalState(
        { status: item.status, billing: item.billing, renewsAt: iso(item.renewsAt), autoRenews: item.autoRenews !== false },
        now,
      ),
    ),
  ).length;
}

/* ------------------------------------------------------------------ */
/* Writing                                                             */
/* ------------------------------------------------------------------ */

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

function cleanUrl(value: unknown): string | null | undefined {
  const raw = text(value, 400);
  if (!raw) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString().replace(/\/$/, "") : undefined;
  } catch {
    return undefined;
  }
}

const ids = (value: unknown) =>
  Array.isArray(value) ? [...new Set(value.map(String).filter((id) => isValidObjectId(id) && /^[a-f0-9]{24}$/i.test(id)))] : [];

const STRING_FIELDS = {
  name: 80,
  purpose: 300,
  version: 40,
  plan: 80,
  credentialsLocation: 160,
  notes: 2000,
} as const;

/**
 * Turns a request body into the fields a stack item may hold. Only keys that
 * are present come back; null means "clear this field".
 */
export function parseStackInput(body: Record<string, unknown>) {
  const fields: Record<string, unknown> = {};
  const errors: string[] = [];

  for (const [key, max] of Object.entries(STRING_FIELDS)) {
    if (!(key in body)) continue;
    const value = text(body[key], max);
    if (key === "name" && !value) {
      errors.push("Give it a name.");
      continue;
    }
    if (looksLikeSecret(value)) {
      errors.push(SECRET_WARNING);
      continue;
    }
    fields[key] = value || null;
  }

  const enums: [string, readonly string[]][] = [
    ["kind", STACK_KIND_IDS],
    ["category", STACK_CATEGORY_IDS],
    ["status", STACK_STATUS_IDS],
    ["billing", BILLING_CYCLE_IDS],
    ["currency", CURRENCIES],
  ];
  for (const [key, allowed] of enums) {
    if (!(key in body)) continue;
    if (allowed.includes(String(body[key]))) fields[key] = body[key];
    else errors.push(`Choose a valid ${key}.`);
  }

  if ("ownership" in body) fields.ownership = body.ownership === "client" ? "client" : "hephan";
  if ("autoRenews" in body) fields.autoRenews = Boolean(body.autoRenews);

  if ("cost" in body) {
    if (body.cost === "" || body.cost === null || body.cost === undefined) fields.costCents = null;
    else {
      const cents = toCents(body.cost);
      if (cents === undefined) errors.push("The cost should be a number, like 20 or 1500.");
      else fields.costCents = cents;
    }
  }

  if ("renewsAt" in body) {
    if (body.renewsAt === "" || body.renewsAt === null) fields.renewsAt = null;
    else {
      const date = new Date(String(body.renewsAt));
      if (Number.isNaN(date.getTime())) errors.push("The renewal date isn't a valid date.");
      else fields.renewsAt = date;
    }
  }

  if ("accountEmail" in body) {
    const email = text(body.accountEmail, 200).toLowerCase();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("The account email doesn't look right.");
    else fields.accountEmail = email || null;
  }

  for (const key of ["dashboardUrl", "website"] as const) {
    if (!(key in body)) continue;
    const url = cleanUrl(body[key]);
    if (url === undefined) errors.push(`The ${key === "website" ? "website" : "dashboard"} address isn't a valid web address.`);
    else if (url && looksLikeSecret(url)) errors.push(SECRET_WARNING);
    else fields[key] = url;
  }

  if ("envKeys" in body) fields.envKeys = parseEnvKeys(body.envKeys);
  if ("productIds" in body) fields.productIds = ids(body.productIds);
  if ("projectIds" in body) fields.projectIds = ids(body.projectIds);

  return { fields, errors: [...new Set(errors)] };
}

/** Splits parsed fields into a Mongo update: null clears the field. */
export function toUpdate(fields: Record<string, unknown>) {
  const $set: Record<string, unknown> = {};
  const $unset: Record<string, 1> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value === null) $unset[key] = 1;
    else $set[key] = value;
  }
  return { ...(Object.keys($set).length ? { $set } : {}), ...(Object.keys($unset).length ? { $unset } : {}) };
}

/** Defaults for a brand-new item, before the parsed fields go on top. */
export function newItemDefaults(kind: unknown): Record<string, unknown> {
  return {
    kind: kind === "technology" ? "technology" : "service",
    category: "other",
    status: "active",
    billing: "free",
    currency: "USD",
    autoRenews: true,
    ownership: "hephan",
    envKeys: [],
    productIds: [],
    projectIds: [],
  };
}

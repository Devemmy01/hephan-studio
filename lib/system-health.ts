import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import { SITE_URL } from "@/lib/seo";

/* What the admin's System page reports. Never returns a secret: only whether
   a variable is set, and values that are already public (project ids,
   addresses, the sender email). */

export type IntegrationState = "ready" | "warning" | "missing" | "off";

export type Integration = {
  id: string;
  name: string;
  purpose: string;
  required: boolean;
  state: IntegrationState;
  missing: string[];
  facts: { label: string; value: string }[];
  warnings: string[];
};

const env = (name: string) => (process.env[name] ?? "").trim();
const has = (name: string) => env(name).length > 0;

function hostOf(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return "";
  }
}

function build(
  base: Pick<Integration, "id" | "name" | "purpose" | "required">,
  needs: (string | string[])[],
  facts: Integration["facts"] = [],
  warnings: string[] = [],
): Integration {
  // A nested array means "any one of these".
  const missing = needs
    .filter((need) => (Array.isArray(need) ? !need.some(has) : !has(need)))
    .map((need) => (Array.isArray(need) ? need.join(" or ") : need));
  const state: IntegrationState = missing.length === needs.length && !base.required
    ? "off"
    : missing.length
      ? "missing"
      : warnings.length
        ? "warning"
        : "ready";
  return { ...base, state, missing, facts: facts.filter((fact) => fact.value), warnings };
}

function paymentMode(key: string, live: RegExp, test: RegExp) {
  if (!key) return "";
  if (live.test(key)) return "Live";
  if (test.test(key)) return "Test";
  return "Unknown";
}

export function getIntegrations(): Integration[] {
  const production = env("VERCEL_ENV") === "production" || (env("NODE_ENV") === "production" && !env("VERCEL_ENV"));

  let dbHost = "";
  let dbName = "";
  try {
    const uri = new URL(env("MONGODB_URI"));
    dbHost = uri.hostname;
    dbName = uri.pathname.replace(/^\//, "");
  } catch {
    /* not set or unparsable */
  }

  const siteHost = hostOf(env("NEXT_PUBLIC_SITE_URL"));
  const authHost = hostOf(env("NEXTAUTH_URL"));
  const flwMode = paymentMode(env("FLUTTERWAVE_SECRET_KEY"), /^FLWSECK-(?!TEST)/, /^FLWSECK_TEST/);
  const paystackMode = paymentMode(env("PAYSTACK_SECRET_KEY"), /^sk_live_/, /^sk_test_/);
  const publicFirebase = env("NEXT_PUBLIC_FIREBASE_PROJECT_ID");
  const serverFirebase = env("FIREBASE_PROJECT_ID");

  return [
    build(
      { id: "database", name: "MongoDB", purpose: "Everything: learners, courses, payments, projects, posts", required: true },
      ["MONGODB_URI"],
      [
        { label: "Cluster", value: dbHost },
        { label: "Database", value: dbName || (dbHost ? "(default: test)" : "") },
      ],
      dbHost && !dbName ? ["The address has no database name, so data goes to a database called “test”."] : [],
    ),
    build(
      { id: "site", name: "Site address", purpose: "Links in emails, payment callbacks, sitemaps, admin sign-in", required: true },
      ["NEXT_PUBLIC_SITE_URL", "NEXTAUTH_URL"],
      [
        { label: "Site", value: env("NEXT_PUBLIC_SITE_URL") },
        { label: "Admin auth", value: env("NEXTAUTH_URL") },
      ],
      [
        ...(siteHost && authHost && siteHost !== authHost ? ["The site and admin sign-in addresses point at different hosts."] : []),
        ...(production && siteHost && !siteHost.endsWith("hephanstudio.com") ? [`Production is using ${siteHost}, not hephanstudio.com.`] : []),
      ],
    ),
    build(
      { id: "admin", name: "Admin sign-in", purpose: "This console", required: true },
      ["NEXTAUTH_SECRET", "ADMIN_USERNAME", ["ADMIN_PASSWORD_HASH", "ADMIN_PASSWORD"]],
      [{ label: "Password", value: has("ADMIN_PASSWORD_HASH") ? "bcrypt hash" : has("ADMIN_PASSWORD") ? "plain text" : "" }],
      production && !has("ADMIN_PASSWORD_HASH") && has("ADMIN_PASSWORD")
        ? ["Production uses a plain-text admin password. Set ADMIN_PASSWORD_HASH instead."]
        : [],
    ),
    build(
      { id: "academy-session", name: "Academy sessions", purpose: "Keeps learners signed in to the dashboard", required: true },
      ["ACADEMY_SESSION_SECRET"],
    ),
    build(
      { id: "firebase", name: "Firebase Auth", purpose: "Learner and creator sign-in (Google and email)", required: true },
      [
        "NEXT_PUBLIC_FIREBASE_API_KEY",
        "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
        "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
        "NEXT_PUBLIC_FIREBASE_APP_ID",
        "FIREBASE_PROJECT_ID",
      ],
      [
        { label: "Project", value: publicFirebase },
        { label: "Sign-in domain", value: env("NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN") },
      ],
      publicFirebase && serverFirebase && publicFirebase !== serverFirebase
        ? ["The browser and server use different Firebase projects, so sign-ins will be rejected."]
        : [],
    ),
    build(
      { id: "bunny", name: "Bunny Stream", purpose: "Creator course videos", required: true },
      ["BUNNY_STREAM_LIBRARY_ID", "BUNNY_STREAM_API_KEY", "BUNNY_STREAM_TOKEN_AUTH_KEY"],
      [{ label: "Library", value: env("BUNNY_STREAM_LIBRARY_ID") }],
    ),
    build(
      { id: "flutterwave", name: "Flutterwave", purpose: "Academy subscriptions and certificate unlocks", required: true },
      ["FLUTTERWAVE_SECRET_KEY", "FLUTTERWAVE_WEBHOOK_SECRET_HASH"],
      [
        { label: "Mode", value: flwMode },
        { label: "Currency", value: env("ACADEMY_PAYMENT_CURRENCY") || "USD" },
      ],
      production && flwMode === "Test" ? ["Production is using a Flutterwave test key, so no real money is collected."] : [],
    ),
    build(
      { id: "paystack", name: "Paystack", purpose: "Marketplace sales, creator payouts and listing fees", required: true },
      ["PAYSTACK_SECRET_KEY"],
      [
        { label: "Mode", value: paystackMode },
        { label: "Currency", value: env("MARKETPLACE_PAYMENT_CURRENCY") || "USD" },
      ],
      production && paystackMode === "Test" ? ["Production is using a Paystack test key, so no real money is collected."] : [],
    ),
    build(
      { id: "encryption", name: "Field encryption", purpose: "Protects creators' payout bank details", required: true },
      ["FIELD_ENCRYPTION_KEY"],
    ),
    build(
      { id: "resend", name: "Resend email", purpose: "Receipts, creator decisions, contact alerts", required: true },
      ["RESEND_API_KEY"],
      [{ label: "Sends from", value: env("RESEND_FROM_EMAIL") || "Hephan <hello@hephanstudio.com> (default)" }],
      env("RESEND_FROM_EMAIL") && !/hephan\.com/i.test(env("RESEND_FROM_EMAIL"))
        ? ["Emails don't come from a hephanstudio.com address yet."]
        : [],
    ),
    build(
      { id: "resend-inbox", name: "Email inbox", purpose: "Receives replies into the admin inbox", required: false },
      ["RESEND_WEBHOOK_SECRET"],
    ),
    build(
      { id: "alerts", name: "Admin alerts", purpose: "Where new inquiries and applications are emailed", required: false },
      [["HEPHAN_ADMIN_EMAIL", "LUMYN_ADMIN_EMAIL"]],
      [],
      !has("HEPHAN_ADMIN_EMAIL") && has("LUMYN_ADMIN_EMAIL") ? ["Still set through the old LUMYN_ADMIN_EMAIL name."] : [],
    ),
    build(
      { id: "gemini", name: "Gemini AI", purpose: "The Academy tutor (Astra) and course generation", required: true },
      [["GEMINI_API_KEY", "GOOGLE_AI_API_KEY"]],
    ),
    build(
      { id: "youtube", name: "YouTube Data API", purpose: "Finds lesson videos for Academy courses", required: false },
      ["YOUTUBE_API_KEY"],
    ),
    build(
      { id: "ads", name: "Journal ads", purpose: "Optional ad slots on journal pages", required: false },
      ["NEXT_PUBLIC_ADS_ENABLED"],
      [{ label: "Enabled", value: env("NEXT_PUBLIC_ADS_ENABLED") === "true" ? "Yes" : has("NEXT_PUBLIC_ADS_ENABLED") ? "No" : "" }],
    ),
  ];
}

export function getDeployment() {
  const sha = env("VERCEL_GIT_COMMIT_SHA");
  return {
    environment: env("VERCEL_ENV") || (env("NODE_ENV") === "production" ? "production (self-hosted)" : "local development"),
    region: env("VERCEL_REGION"),
    branch: env("VERCEL_GIT_COMMIT_REF"),
    commit: sha ? sha.slice(0, 7) : "",
    commitMessage: env("VERCEL_GIT_COMMIT_MESSAGE").split("\n")[0].slice(0, 120),
    deploymentUrl: env("VERCEL_URL"),
    node: process.version,
  };
}

/** Database round trip, plus counts of the collections that matter. */
export async function getDatabaseHealth() {
  const started = Date.now();
  try {
    await connectDB();
    const connectMs = Date.now() - started;
    const pingStarted = Date.now();
    await mongoose.connection.db?.admin().ping();
    const pingMs = Date.now() - pingStarted;
    const db = mongoose.connection.db;
    const names = ["academystudents", "academyenrollments", "creatorcourses", "academypayments", "marketplacepayments", "projects", "contacts", "subscribers", "posts", "activityevents"];
    const counts = db
      ? await Promise.all(names.map(async (name) => [name, await db.collection(name).estimatedDocumentCount().catch(() => 0)] as const))
      : [];
    return { ok: true as const, connectMs, pingMs, database: db?.databaseName ?? "", counts: Object.fromEntries(counts) as Record<string, number> };
  } catch (error) {
    return { ok: false as const, error: error instanceof Error ? error.message.slice(0, 200) : "Unknown error" };
  }
}

export function getWebhooks() {
  return [
    { name: "Flutterwave", where: "Flutterwave dashboard → Settings → Webhooks", url: `${SITE_URL}/api/academy/payment/webhook` },
    { name: "Paystack", where: "Paystack dashboard → Settings → API Keys & Webhooks", url: `${SITE_URL}/api/marketplace/purchase/webhook` },
    { name: "Resend", where: "Resend dashboard → Webhooks (email events and inbound)", url: `${SITE_URL}/api/events` },
    { name: "Uptime monitor", where: "UptimeRobot or Better Stack, every 5 minutes", url: `${SITE_URL}/api/health` },
  ];
}

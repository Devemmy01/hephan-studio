import assert from "node:assert/strict";
import { test } from "node:test";
import {
  looksLikeSecret,
  missingDetails,
  monthlyRunRate,
  nextRenewal,
  parseEnvKeys,
  renewalState,
} from "@/lib/stack-constants";

const NOW = new Date("2026-12-05T10:00:00Z");
const base = { status: "active", billing: "yearly", autoRenews: false };

test("looksLikeSecret catches real key shapes", () => {
  for (const secret of [
    "sk_live_51HxAbCdEfGhIjKlMn",
    "FLWSECK_TEST-abcdef1234567890abcdef-X",
    "re_123abcDEF456ghiJKL789",
    "AIzaSyD-abcdefghijklmnopqrstuvwxyz12345",
    "mongodb+srv://hephan:hunter22@cluster0.abc.mongodb.net/hephan",
    "password: correcthorse",
    "token=abcdef123456",
    "-----BEGIN PRIVATE KEY-----",
    "key is 8f14e45fceea167a5a36dedd4bea2543c9d2f0e1",
  ]) {
    assert.equal(looksLikeSecret(secret), true, secret);
  }
});

test("looksLikeSecret leaves ordinary notes alone", () => {
  for (const text of [
    "Vercel env · 1Password: Hephan Ops vault",
    "Hosting, deploys from GitHub, and Web Analytics.",
    "https://console.cloud.google.com/apis/api/youtube.googleapis.com",
    "Free (M0)",
    "Renew before the client's launch on 12 March.",
    "",
  ]) {
    assert.equal(looksLikeSecret(text), false, text);
  }
});

test("manual renewals warn 30 days ahead and lapse after the date", () => {
  assert.equal(renewalState({ ...base, renewsAt: "2027-03-01" }, NOW), "ok");
  assert.equal(renewalState({ ...base, renewsAt: "2026-12-20" }, NOW), "due");
  assert.equal(renewalState({ ...base, renewsAt: "2026-11-20" }, NOW), "lapsed");
  assert.equal(renewalState({ ...base, renewsAt: null }, NOW), "none");
  assert.equal(renewalState({ ...base, status: "retired", renewsAt: "2026-11-20" }, NOW), "none");
});

test("automatic renewals roll forward instead of looking overdue", () => {
  const monthly = { status: "active", billing: "monthly", autoRenews: true, renewsAt: "2026-01-31T00:00:00Z" };
  const next = nextRenewal(monthly, NOW)!;
  assert.equal(next.toISOString().slice(0, 10), "2026-12-31");
  assert.equal(renewalState(monthly, NOW), "ok");
  // A charge within a week is mentioned, but never needs action.
  assert.equal(renewalState({ ...monthly, renewsAt: "2026-11-08T00:00:00Z" }, NOW), "upcoming");
});

test("trials with an end date ask for a decision", () => {
  assert.equal(renewalState({ status: "trial", billing: "monthly", autoRenews: false, renewsAt: "2026-12-12" }, NOW), "due");
});

test("monthly run-rate spreads yearly plans and skips retired and free items", () => {
  const rate = monthlyRunRate([
    { status: "active", billing: "monthly", costCents: 2000, currency: "USD" },
    { status: "active", billing: "yearly", costCents: 12000, currency: "USD" },
    { status: "retired", billing: "monthly", costCents: 9900, currency: "USD" },
    { status: "active", billing: "free", costCents: 500, currency: "USD" },
    { status: "active", billing: "monthly", costCents: 500000, currency: "NGN" },
  ]);
  assert.deepEqual(rate, [
    { currency: "NGN", cents: 500000 },
    { currency: "USD", cents: 3000 },
  ]);
});

test("parseEnvKeys keeps valid names only, upper-cased, with either-or pairs", () => {
  assert.deepEqual(parseEnvKeys("mongodb_uri, RESEND_API_KEY, GEMINI_API_KEY | GOOGLE_AI_API_KEY, not a key, MONGODB_URI"), [
    "MONGODB_URI",
    "RESEND_API_KEY",
    "GEMINI_API_KEY|GOOGLE_AI_API_KEY",
  ]);
});

test("missingDetails flags services without login, dashboard or a needed renewal date", () => {
  const service = { kind: "service", category: "domain", status: "active", accountEmail: "", dashboardUrl: "", renewsAt: null, billing: "yearly" };
  assert.deepEqual(missingDetails(service), ["account email", "dashboard link", "renewal date"]);
  assert.deepEqual(missingDetails({ ...service, kind: "technology" }), []);
  assert.deepEqual(
    missingDetails({ ...service, category: "hosting", billing: "monthly", accountEmail: "ops@hephanstudio.com", dashboardUrl: "https://vercel.com" }),
    [],
  );
});

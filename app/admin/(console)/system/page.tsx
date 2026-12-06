import type { Metadata } from "next";
import clsx from "clsx";
import Link from "next/link";
import { PageHeader, Panel, Pill, StatusDot, buttonClass, type PillTone } from "@/components/admin/ui";
import { getDatabaseHealth, getDeployment, getIntegrations, getWebhooks, type IntegrationState } from "@/lib/system-health";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "System health | Admin" };

const STATE: Record<IntegrationState, { label: string; tone: PillTone }> = {
  ready: { label: "Ready", tone: "signal" },
  warning: { label: "Check", tone: "molten" },
  missing: { label: "Missing", tone: "red" },
  off: { label: "Off", tone: "neutral" },
};

const COLLECTION_LABELS: Record<string, string> = {
  academystudents: "Learners",
  academyenrollments: "Enrollments",
  creatorcourses: "Creator courses",
  academypayments: "Academy payments",
  marketplacepayments: "Marketplace payments",
  projects: "Projects",
  contacts: "Inquiries",
  subscribers: "Subscribers",
  posts: "Journal posts",
  activityevents: "Activity events",
};

export default async function SystemPage() {
  const integrations = getIntegrations();
  const deployment = getDeployment();
  const webhooks = getWebhooks();
  const database = await getDatabaseHealth();

  const blocking = integrations.filter((item) => item.required && item.state === "missing");
  const warnings = integrations.filter((item) => item.state === "warning");
  const ready = integrations.filter((item) => item.state === "ready").length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={
          <>
            <StatusDot state={!database.ok || blocking.length ? "down" : "up"} />
            {!database.ok ? "Database unreachable" : blocking.length ? `${blocking.length} required service${blocking.length === 1 ? "" : "s"} not set up` : "Core services configured"}
          </>
        }
        title="System health"
        description="Which services this deployment is connected to, the database round trip, and the addresses each provider needs. Secret values are never shown, only whether they are set."
        actions={
          <Link href="/admin/stack" className={buttonClass.secondary}>
            Stack & services
          </Link>
        }
      />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className={clsx("rounded-2xl border p-5", database.ok ? "border-white/[0.07] bg-white/[0.02]" : "border-red-500/30 bg-red-500/[0.06]")}>
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/55">Database</p>
          <p className={clsx("mt-3 font-display text-3xl font-semibold tabular-nums", database.ok ? "text-white" : "text-red-300")}>
            {database.ok ? `${database.pingMs}ms` : "Down"}
          </p>
          <p className="mt-1.5 truncate text-xs text-white/55">{database.ok ? `ping · ${database.database}` : database.error}</p>
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/55">Services ready</p>
          <p className="mt-3 font-display text-3xl font-semibold tabular-nums text-white">
            {ready}
            <span className="text-white/35">/{integrations.length}</span>
          </p>
          <p className="mt-1.5 text-xs text-white/55">{warnings.length ? `${warnings.length} need a look` : "No warnings"}</p>
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/55">Environment</p>
          <p className="mt-3 font-display text-2xl font-semibold capitalize text-white">{deployment.environment}</p>
          <p className="mt-1.5 text-xs text-white/55">{[deployment.region, `Node ${deployment.node}`].filter(Boolean).join(" · ")}</p>
        </div>
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/55">Running commit</p>
          <p className="mt-3 font-mono text-2xl font-semibold text-white">{deployment.commit || "local"}</p>
          <p className="mt-1.5 truncate text-xs text-white/55" title={deployment.commitMessage}>
            {deployment.branch ? `${deployment.branch} · ${deployment.commitMessage}` : "Not deployed through Vercel"}
          </p>
        </div>
      </section>

      {(blocking.length > 0 || warnings.length > 0) && (
        <section aria-label="Needs attention" className="space-y-2">
          {blocking.map((item) => (
            <p key={item.id} className="rounded-xl border border-red-500/25 bg-red-500/[0.06] px-4 py-3 text-sm text-white/80">
              <span className="font-semibold text-red-300">{item.name}:</span> set {item.missing.join(", ")}. {item.purpose} won&apos;t work without it.
            </p>
          ))}
          {warnings.flatMap((item) =>
            item.warnings.map((warning) => (
              <p key={`${item.id}-${warning}`} className="rounded-xl border border-molten/25 bg-molten/[0.06] px-4 py-3 text-sm text-white/80">
                <span className="font-semibold text-molten">{item.name}:</span> {warning}
              </p>
            )),
          )}
        </section>
      )}

      <Panel title="Services">
        <ul className="divide-y divide-white/[0.06]">
          {integrations.map((item) => (
            <li key={item.id} className="grid gap-3 px-5 py-4 sm:px-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_auto] md:items-center">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">
                  {item.name}
                  {!item.required && <span className="ml-2 text-[11px] font-normal text-white/40">optional</span>}
                </p>
                <p className="mt-0.5 text-xs text-white/50">{item.purpose}</p>
              </div>
              <div className="min-w-0 text-xs text-white/60">
                {item.facts.map((fact) => (
                  <p key={fact.label} className="truncate">
                    <span className="text-white/40">{fact.label}:</span> <span className="text-white/80">{fact.value}</span>
                  </p>
                ))}
                {item.missing.length > 0 && item.state !== "off" && (
                  <p className="truncate text-red-300/90">Missing: {item.missing.join(", ")}</p>
                )}
                {item.state === "off" && <p className="text-white/40">Not set up: {item.missing.join(", ")}</p>}
              </div>
              <Pill tone={STATE[item.state].tone} className="justify-self-start md:justify-self-end">
                {STATE[item.state].label}
              </Pill>
            </li>
          ))}
        </ul>
      </Panel>

      <section className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Panel title="Webhook and monitor addresses">
          <ul className="divide-y divide-white/[0.06]">
            {webhooks.map((hook) => (
              <li key={hook.name} className="px-5 py-4 sm:px-6">
                <p className="text-sm font-semibold text-white">{hook.name}</p>
                <p className="mt-0.5 text-xs text-white/45">{hook.where}</p>
                <code className="mt-2 block select-all break-all rounded-lg border border-white/[0.07] bg-black/30 px-3 py-2 font-mono text-xs text-white/80">
                  {hook.url}
                </code>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Data">
          {database.ok ? (
            <dl className="divide-y divide-white/[0.06]">
              {Object.entries(COLLECTION_LABELS).map(([name, label]) => (
                <div key={name} className="flex items-center justify-between px-5 py-3 sm:px-6">
                  <dt className="text-sm text-white/65">{label}</dt>
                  <dd className="text-sm font-semibold tabular-nums text-white">{(database.counts[name] ?? 0).toLocaleString("en-GB")}</dd>
                </div>
              ))}
              <p className="px-5 py-3 text-[11px] text-white/40 sm:px-6">Estimated counts, connection took {database.connectMs}ms.</p>
            </dl>
          ) : (
            <p className="px-6 py-10 text-center text-sm text-red-300">The database didn&apos;t answer: {database.error}</p>
          )}
        </Panel>
      </section>
    </div>
  );
}

"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import StackForm, { valuesFromItem, type StackOption } from "@/components/admin/stack/StackForm";
import { MoneyList, Pill, Stat, buttonClass, compactMoney, inputClass, shortDate, timeAgo, type PillTone } from "@/components/admin/ui";
import type { StackItemView } from "@/lib/stack";
import {
  EMPTY_STACK_FORM,
  STACK_CATEGORIES,
  billingLabel,
  categoryLabel,
  envKeyLabel,
  missingDetails,
  monthlyRunRate,
  needsRenewalAction,
  nextRenewal,
  renewalState,
  stackStatusLabel,
  type StackFormValues,
} from "@/lib/stack-constants";

const VIEWS = [
  { id: "all", label: "Everything" },
  { id: "services", label: "Services" },
  { id: "technologies", label: "Technologies" },
  { id: "client", label: "Client accounts" },
  { id: "renewals", label: "Renewals" },
  { id: "incomplete", label: "Missing details" },
] as const;
export type StackView = (typeof VIEWS)[number]["id"];

const STATUS_TONES: Record<string, PillTone> = { trial: "sky", evaluating: "violet", retired: "neutral" };

export type StackRegistryProps = {
  items: StackItemView[];
  products: StackOption[];
  projects: StackOption[];
  initialView: StackView;
  initialUsedBy: string;
  /** Opens the add form on arrival, prefilled (e.g. from a project page). */
  prefill: StackFormValues | null;
  /** Where to go after adding from a prefilled form. */
  returnTo: string | null;
};

export default function StackRegistry({ items: initial, products, projects, initialView, initialUsedBy, prefill, returnTo }: StackRegistryProps) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [view, setView] = useState<StackView>(initialView);
  const [usedBy, setUsedBy] = useState(initialUsedBy);
  const [q, setQ] = useState("");
  const [showRetired, setShowRetired] = useState(false);
  const [adding, setAdding] = useState<StackFormValues | null>(prefill);
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState<Set<string>>(new Set());

  useEffect(() => setItems(initial), [initial]);

  const now = useMemo(() => new Date(), []);
  const productName = useMemo(() => new Map(products.map((product) => [product.id, product.label])), [products]);
  const projectName = useMemo(() => new Map(projects.map((project) => [project.id, project.label])), [projects]);

  const current = items.filter((item) => item.status !== "retired");
  const services = current.filter((item) => item.kind === "service");
  const ours = current.filter((item) => item.ownership === "hephan");
  const spend = monthlyRunRate(ours);
  const usageBased = ours.filter((item) => item.billing === "usage" && !item.costCents).length;
  const renewals = current
    .map((item) => ({ item, state: renewalState(item, now), date: nextRenewal(item, now) }))
    .filter((row) => row.state !== "none" && row.state !== "ok")
    .sort((a, b) => (a.date?.getTime() ?? 0) - (b.date?.getTime() ?? 0));
  const actionable = renewals.filter((row) => needsRenewalAction(row.state));

  const matchesView = (item: StackItemView, id: StackView) => {
    switch (id) {
      case "services":
        return item.kind === "service";
      case "technologies":
        return item.kind === "technology";
      case "client":
        return item.ownership === "client";
      case "renewals": {
        const state = renewalState(item, now);
        return state !== "none" && state !== "ok";
      }
      case "incomplete":
        return missingDetails(item).length > 0;
      default:
        return true;
    }
  };

  const pool = showRetired ? items : current;
  const needle = q.trim().toLowerCase();
  const visible = pool.filter((item) => {
    if (!matchesView(item, view)) return false;
    if (usedBy === "none" && (item.productIds.length || item.projectIds.length)) return false;
    if (usedBy.startsWith("product:") && !item.productIds.includes(usedBy.slice(8))) return false;
    if (usedBy.startsWith("project:") && !item.projectIds.includes(usedBy.slice(8))) return false;
    if (!needle) return true;
    return [item.name, item.purpose, item.plan, item.version, item.notes, item.accountEmail, categoryLabel(item.category), ...item.envKeys]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });

  const groups = STACK_CATEGORIES.map((category) => ({
    ...category,
    items: visible
      .filter((item) => item.category === category.id)
      .sort((a, b) => Number(a.status === "retired") - Number(b.status === "retired") || a.name.localeCompare(b.name)),
  })).filter((group) => group.items.length);

  function saved(item: StackItemView) {
    setItems((list) => (list.some((entry) => entry.id === item.id) ? list.map((entry) => (entry.id === item.id ? item : entry)) : [...list, item]));
    setEditing(null);
    setAdding(null);
    if (returnTo) router.push(returnTo);
    router.refresh();
  }

  const toggleOpen = (id: string) =>
    setOpen((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="space-y-6">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Stack summary">
        <Stat
          label="Services"
          value={services.length}
          detail={(() => {
            const count = services.filter((item) => item.ownership === "client").length;
            return `${count} client account${count === 1 ? "" : "s"} we manage`;
          })()}
        />
        <Stat label="Technologies" value={current.length - services.length} detail="frameworks, languages and libraries" />
        <Stat
          label="Hephan spends"
          value={<span className="text-2xl sm:text-3xl"><MoneyList rows={spend} empty="—" /></span>}
          detail={`a month${usageBased ? ` · plus ${usageBased} pay-as-you-go` : ""}${spend.length ? " · yearly plans ÷ 12" : " · add costs to track spend"}`}
        />
        <Stat
          label="Renewals"
          value={actionable.length}
          tone={actionable.length ? "alert" : "default"}
          detail={actionable.length ? actionable.slice(0, 2).map((row) => row.item.name).join(", ") : "nothing to renew by hand in 30 days"}
        />
      </section>

      {renewals.length > 0 && (
        <section aria-label="Upcoming renewals" className="rounded-2xl border border-white/[0.07] bg-white/[0.02]">
          <ul className="divide-y divide-white/[0.06]">
            {renewals.slice(0, 5).map(({ item, state, date }) => (
              <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 sm:px-6">
                <RenewalPill item={item} now={now} />
                <span className="text-sm font-semibold text-white">{item.name}</span>
                <span className="text-xs text-white/50">
                  {state === "upcoming" ? "charges automatically" : item.status === "trial" ? "trial ends, decide or cancel" : "renews by hand"}
                  {item.costCents ? ` · ${compactMoney(item.costCents, item.currency)}` : ""}
                </span>
                <span className="ml-auto text-xs tabular-nums text-white/55" suppressHydrationWarning>
                  {date ? timeAgo(date) : ""}
                </span>
                {item.dashboardUrl && (
                  <a href={item.dashboardUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-ember hover:text-white">
                    Open ↗
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-3">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <nav aria-label="Stack views" className="flex flex-wrap gap-1.5">
            {VIEWS.map((item) => {
              const count = pool.filter((entry) => matchesView(entry, item.id)).length;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  aria-pressed={active}
                  className={clsx(
                    "flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                    active ? "border-white/20 bg-white/[0.08] text-white" : "border-white/[0.07] text-white/55 hover:text-white",
                  )}
                >
                  {item.label}
                  <span
                    className={clsx(
                      "tabular-nums",
                      (item.id === "renewals" && actionable.length) || (item.id === "incomplete" && count) ? "text-ember" : "text-white/40",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setAdding((value) => (value ? null : EMPTY_STACK_FORM));
            }}
            className={clsx(adding ? buttonClass.secondary : buttonClass.primary, "shrink-0")}
          >
            {adding ? "Close" : "Add to stack"}
          </button>
        </div>
        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <label className="sr-only" htmlFor="stack-used-by">Used by</label>
          <select id="stack-used-by" value={usedBy} onChange={(event) => setUsedBy(event.target.value)} className={clsx(inputClass, "h-10 py-0")}>
            <option value="">Used by anything</option>
            <optgroup label="Products">
              {products.map((product) => (
                <option key={product.id} value={`product:${product.id}`}>{product.label}</option>
              ))}
            </optgroup>
            {projects.length > 0 && (
              <optgroup label="Client projects">
                {projects.map((project) => (
                  <option key={project.id} value={`project:${project.id}`}>{project.label}</option>
                ))}
              </optgroup>
            )}
            <option value="none">Not linked to anything</option>
          </select>
          <label className="sr-only" htmlFor="stack-search">Search the stack</label>
          <input
            id="stack-search"
            type="search"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Search name, purpose, email, env name"
            className={clsx(inputClass, "h-10 py-0")}
          />
          <label className="flex h-10 items-center gap-2 whitespace-nowrap px-1 text-xs text-white/60">
            <input type="checkbox" checked={showRetired} onChange={(event) => setShowRetired(event.target.checked)} className="h-4 w-4 accent-ember" />
            Show retired
          </label>
        </div>
      </section>

      {adding && (
        <StackForm
          key={returnTo ?? "new"}
          initial={adding}
          products={products}
          projects={projects}
          onSaved={saved}
          onCancel={() => {
            setAdding(null);
            if (returnTo) router.push(returnTo);
          }}
        />
      )}

      {groups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.1] px-6 py-12 text-center text-sm text-white/50">
          {needle || usedBy || view !== "all" ? "Nothing matches these filters." : "The stack is empty. Add the first technology or service."}
        </div>
      ) : (
        groups.map((group) => (
          <section key={group.id} aria-labelledby={`stack-group-${group.id}`}>
            <h2 id={`stack-group-${group.id}`} className="mb-2 flex items-center gap-2 px-1 font-mono text-[11px] uppercase tracking-[0.1em] text-white/55">
              {group.label}
              <span className="text-white/30">{group.items.length}</span>
            </h2>
            <ul className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02]">
              {group.items.map((item) =>
                editing === item.id ? (
                  <li key={item.id} className="p-3 sm:p-4">
                    <StackForm
                      initial={valuesFromItem(item)}
                      itemId={item.id}
                      products={products}
                      projects={projects}
                      onSaved={saved}
                      onCancel={() => setEditing(null)}
                      onDeleted={(id) => {
                        setItems((list) => list.filter((entry) => entry.id !== id));
                        setEditing(null);
                        router.refresh();
                      }}
                    />
                  </li>
                ) : (
                  <StackRow
                    key={item.id}
                    item={item}
                    now={now}
                    expanded={open.has(item.id)}
                    onToggle={() => toggleOpen(item.id)}
                    onEdit={() => {
                      setAdding(null);
                      setEditing(item.id);
                    }}
                    onFilter={setUsedBy}
                    productName={productName}
                    projectName={projectName}
                  />
                ),
              )}
            </ul>
          </section>
        ))
      )}

      <p className="text-xs leading-5 text-white/40">
        Env status shows whether the named variables are set on the deployment you&apos;re viewing (this one runs{" "}
        {process.env.NODE_ENV === "production" ? "in production" : "locally"}). Only names are stored; values never leave the environment.
      </p>
    </div>
  );
}

function costText(item: StackItemView) {
  if (item.billing === "free") return item.plan || (item.kind === "technology" ? "" : "Free");
  if (!item.costCents) return item.plan || billingLabel(item.billing);
  const amount = compactMoney(item.costCents, item.currency);
  const suffix = { monthly: "/mo", yearly: "/yr", usage: "/mo, varies", one_off: " once" }[item.billing] ?? "";
  return `${amount}${suffix}`;
}

function RenewalPill({ item, now }: { item: StackItemView; now: Date }) {
  const state = renewalState(item, now);
  const date = nextRenewal(item, now);
  if (!date || state === "none") return null;
  const label = shortDate(date, state === "ok");
  if (state === "lapsed") return <Pill tone="red">Lapsed {label}</Pill>;
  if (state === "due") return <Pill tone="ember">{item.status === "trial" ? "Trial ends" : "Renew by"} {label}</Pill>;
  if (state === "upcoming") return <Pill tone="molten">Charges {label}</Pill>;
  return null;
}

function StackRow({
  item,
  now,
  expanded,
  onToggle,
  onEdit,
  onFilter,
  productName,
  projectName,
}: {
  item: StackItemView;
  now: Date;
  expanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onFilter: (usedBy: string) => void;
  productName: Map<string, string>;
  projectName: Map<string, string>;
}) {
  const gaps = missingDetails(item);
  const date = nextRenewal(item, now);
  const state = renewalState(item, now);
  const envOk = item.envKeys.length > 0 && item.envMissing.length === 0;

  return (
    <li className={clsx("px-5 py-4 sm:px-6", item.status === "retired" && "opacity-55")}>
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={expanded}
              className="group flex items-center gap-2 text-left text-sm font-semibold text-white hover:text-ember"
            >
              <span aria-hidden="true" className={clsx("text-[10px] text-white/35 transition group-hover:text-ember", expanded && "rotate-90")}>▶</span>
              {item.name}
            </button>
            {item.version && <span className="font-mono text-[11px] text-white/45">v{item.version.replace(/^v/i, "")}</span>}
            {item.status !== "active" && <Pill tone={STATUS_TONES[item.status]}>{stackStatusLabel(item.status)}</Pill>}
            {item.ownership === "client" && <Pill tone="molten">Client account</Pill>}
            <RenewalPill item={item} now={now} />
            {item.envKeys.length > 0 &&
              (envOk ? (
                <Pill tone="signal">Env set</Pill>
              ) : (
                <span title={`Not set on this deployment: ${item.envMissing.map(envKeyLabel).join(", ")}`}>
                  <Pill tone="red">Env missing</Pill>
                </span>
              ))}
          </div>
          {item.purpose && <p className="mt-1 text-sm text-white/55">{item.purpose}</p>}
          {(item.productIds.length > 0 || item.projectIds.length > 0) && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {item.productIds.map((id) =>
                productName.has(id) ? (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onFilter(`product:${id}`)}
                    title="Show everything this product uses"
                    className="rounded-md border border-white/[0.08] px-2 py-0.5 text-[11px] text-white/60 transition hover:border-white/20 hover:text-white"
                  >
                    {productName.get(id)}
                  </button>
                ) : null,
              )}
              {item.projectIds.map((id) =>
                projectName.has(id) ? (
                  <Link
                    key={id}
                    href={`/admin/projects/${id}`}
                    className="rounded-md border border-molten/25 px-2 py-0.5 text-[11px] text-molten/90 transition hover:border-molten/50 hover:text-white"
                  >
                    {projectName.get(id)}
                  </Link>
                ) : null,
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 lg:justify-end">
          <div className="lg:text-right">
            {costText(item) && <p className="text-sm tabular-nums text-white/85">{costText(item)}</p>}
            {date && state === "ok" && (
              <p className="text-[11px] text-white/45">
                {item.autoRenews ? "Renews" : "Expires"} {shortDate(date, true)}
              </p>
            )}
            {gaps.length > 0 && (
              <p className="flex items-center gap-1.5 text-[11px] text-white/40 lg:justify-end">
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ember" />
                Add {gaps.join(", ")}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1">
            {item.dashboardUrl && (
              <a href={item.dashboardUrl} target="_blank" rel="noreferrer" className={buttonClass.quiet} title={`Open the ${item.name} dashboard`}>
                Dashboard ↗
              </a>
            )}
            <button type="button" onClick={onEdit} className={buttonClass.quiet}>
              Edit
            </button>
          </div>
        </div>
      </div>

      {expanded && (
        <dl className="mt-4 grid gap-x-6 gap-y-4 rounded-xl border border-white/[0.06] bg-forge/60 p-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <Detail label="Category">{categoryLabel(item.category)}</Detail>
          <Detail label="Account">
            {item.ownership === "client" ? "Client's account" : "Hephan's account"}
            {item.accountEmail && <span className="block truncate text-white/55">{item.accountEmail}</span>}
          </Detail>
          <Detail label="Billing">
            {item.billing === "free" && item.plan ? item.plan : billingLabel(item.billing)}
            {item.billing !== "free" && item.plan && <span className="text-white/55"> · {item.plan}</span>}
          </Detail>
          <Detail label="Keys kept in">{item.credentialsLocation || <span className="text-white/35">Not noted</span>}</Detail>
          <Detail label="Renewal">
            {date ? `${shortDate(date, true)}${item.autoRenews ? " · automatic" : " · by hand"}` : <span className="text-white/35">No date</span>}
          </Detail>
          {item.website && (
            <Detail label="Website">
              <a href={item.website} target="_blank" rel="noreferrer" className="break-all text-ember hover:text-white">
                {item.website.replace(/^https?:\/\//, "")} ↗
              </a>
            </Detail>
          )}
          {item.envKeys.length > 0 && (
            <Detail label="Env variables" wide>
              <ul className="flex flex-wrap gap-1.5">
                {item.envKeys.map((key) => {
                  const missing = item.envMissing.includes(key);
                  return (
                    <li
                      key={key}
                      className={clsx(
                        "rounded-md border px-2 py-0.5 font-mono text-[11px]",
                        missing ? "border-red-400/30 text-red-300" : "border-signal/25 text-signal",
                      )}
                    >
                      {missing ? "✕" : "✓"} {envKeyLabel(key)}
                    </li>
                  );
                })}
              </ul>
            </Detail>
          )}
          {item.notes && (
            <Detail label="Notes" wide>
              <span className="whitespace-pre-wrap">{item.notes}</span>
            </Detail>
          )}
          <Detail label="Updated">
            <span suppressHydrationWarning>{item.updatedAt ? timeAgo(item.updatedAt) : "—"}</span>
          </Detail>
        </dl>
      )}
    </li>
  );
}

function Detail({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={clsx("min-w-0", wide && "sm:col-span-2 lg:col-span-3")}>
      <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-white/45">{label}</dt>
      <dd className="mt-1 text-white/85">{children}</dd>
    </div>
  );
}

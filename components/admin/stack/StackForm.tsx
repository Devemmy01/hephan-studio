"use client";

import clsx from "clsx";
import { useState, type FormEvent, type ReactNode } from "react";
import { buttonClass, inputClass, labelClass } from "@/components/admin/ui";
import type { StackItemView } from "@/lib/stack";
import {
  BILLING_CYCLES,
  SECRET_WARNING,
  STACK_CATEGORIES,
  STACK_KINDS,
  STACK_STATUSES,
  looksLikeSecret,
  type StackFormValues,
} from "@/lib/stack-constants";
import { CURRENCIES } from "@/lib/studio-constants";

export type StackOption = { id: string; label: string; detail?: string };

export function valuesFromItem(item: StackItemView): StackFormValues {
  return {
    name: item.name,
    kind: item.kind,
    category: item.category,
    status: item.status,
    purpose: item.purpose,
    version: item.version,
    plan: item.plan,
    billing: item.billing,
    cost: item.costCents === null ? "" : String(item.costCents / 100),
    currency: item.currency,
    renewsAt: item.renewsAt ? item.renewsAt.slice(0, 10) : "",
    autoRenews: item.autoRenews,
    ownership: item.ownership,
    accountEmail: item.accountEmail,
    credentialsLocation: item.credentialsLocation,
    dashboardUrl: item.dashboardUrl,
    website: item.website,
    envKeys: item.envKeys.join(", "),
    productIds: item.productIds,
    projectIds: item.projectIds,
    notes: item.notes,
  };
}

const TEXT_FIELDS = ["name", "purpose", "version", "plan", "credentialsLocation", "dashboardUrl", "website", "notes"] as const;

type Props = {
  initial: StackFormValues;
  itemId?: string;
  products: StackOption[];
  projects: StackOption[];
  onSaved: (item: StackItemView) => void;
  onCancel: () => void;
  onDeleted?: (id: string) => void;
};

export default function StackForm({ initial, itemId, products, projects, onSaved, onCancel, onDeleted }: Props) {
  const [values, setValues] = useState(initial);
  const [pending, setPending] = useState<"save" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const prefix = itemId ?? "new";
  const id = (name: string) => `stack-${prefix}-${name}`;

  const set = <K extends keyof StackFormValues>(key: K, value: StackFormValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }));
  const toggle = (key: "productIds" | "projectIds", value: string) =>
    setValues((current) => ({
      ...current,
      [key]: current[key].includes(value) ? current[key].filter((entry) => entry !== value) : [...current[key], value],
    }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!values.name.trim()) return setError("Give it a name.");
    if (TEXT_FIELDS.some((field) => looksLikeSecret(values[field]))) return setError(SECRET_WARNING);
    setPending("save");
    setError(null);
    try {
      const response = await fetch(itemId ? `/api/admin/stack/${itemId}` : "/api/admin/stack", {
        method: itemId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, renewsAt: values.renewsAt || null, cost: values.billing === "free" ? "" : values.cost }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string; item?: StackItemView } | null;
      if (!response.ok || !data?.item) throw new Error(data?.error ?? "It couldn't be saved.");
      onSaved(data.item);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "It couldn't be saved.");
    } finally {
      setPending(null);
    }
  }

  async function remove() {
    if (!itemId || !window.confirm(`Remove ${initial.name} from the stack? Set it to Retired instead to keep its history.`)) return;
    setPending("delete");
    setError(null);
    const response = await fetch(`/api/admin/stack/${itemId}`, { method: "DELETE" });
    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    setPending(null);
    if (!response.ok) return setError(data?.error ?? "It couldn't be removed.");
    onDeleted?.(itemId);
  }

  const isService = values.kind === "service";
  const paid = values.billing !== "free";

  return (
    <form onSubmit={submit} noValidate className="space-y-6 rounded-2xl border border-ember/25 bg-white/[0.03] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-white">{itemId ? `Edit ${initial.name}` : "Add to the stack"}</p>
        <div role="radiogroup" aria-label="Kind" className="inline-flex rounded-full border border-white/[0.09] p-1">
          {STACK_KINDS.map((kind) => (
            <button
              key={kind.id}
              type="button"
              role="radio"
              aria-checked={values.kind === kind.id}
              title={kind.hint}
              onClick={() => set("kind", kind.id)}
              className={clsx(
                "rounded-full px-3.5 py-1 text-xs font-semibold transition",
                values.kind === kind.id ? "bg-white/[0.1] text-white" : "text-white/55 hover:text-white",
              )}
            >
              {kind.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr_1fr]">
        <Field label="Name" htmlFor={id("name")}>
          <input id={id("name")} value={values.name} onChange={(event) => set("name", event.target.value)} placeholder={isService ? "e.g. Vercel" : "e.g. Next.js"} className={inputClass} autoFocus={!itemId} />
        </Field>
        <Field label="Category" htmlFor={id("category")}>
          <select id={id("category")} value={values.category} onChange={(event) => set("category", event.target.value as StackFormValues["category"])} className={inputClass}>
            {STACK_CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>{category.label}</option>
            ))}
          </select>
        </Field>
        <Field label="Status" htmlFor={id("status")}>
          <select id={id("status")} value={values.status} onChange={(event) => set("status", event.target.value as StackFormValues["status"])} className={inputClass}>
            {STACK_STATUSES.map((status) => (
              <option key={status.id} value={status.id}>{status.label}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <Field label="What we use it for" htmlFor={id("purpose")}>
          <input id={id("purpose")} value={values.purpose} onChange={(event) => set("purpose", event.target.value)} placeholder="e.g. Hosting and deploys" className={inputClass} />
        </Field>
        <Field label={isService ? "Plan or tier" : "Version"} htmlFor={id(isService ? "plan" : "version")}>
          {isService ? (
            <input id={id("plan")} value={values.plan} onChange={(event) => set("plan", event.target.value)} placeholder="e.g. Pro, Free (M0)" className={inputClass} />
          ) : (
            <input id={id("version")} value={values.version} onChange={(event) => set("version", event.target.value)} placeholder="e.g. 15.5" className={inputClass} />
          )}
        </Field>
      </div>

      <Section title="Cost and renewal">
        <div className={clsx("grid gap-4", paid ? "sm:grid-cols-[1fr_7rem_1fr]" : "sm:grid-cols-2")}>
          <Field label="Billing" htmlFor={id("billing")}>
            <select id={id("billing")} value={values.billing} onChange={(event) => set("billing", event.target.value as StackFormValues["billing"])} className={inputClass}>
              {BILLING_CYCLES.map((cycle) => (
                <option key={cycle.id} value={cycle.id}>{cycle.label}</option>
              ))}
            </select>
          </Field>
          {paid && (
            <>
              <Field label="Currency" htmlFor={id("currency")}>
                <select id={id("currency")} value={values.currency} onChange={(event) => set("currency", event.target.value)} className={inputClass}>
                  {CURRENCIES.map((currency) => (
                    <option key={currency} value={currency}>{currency}</option>
                  ))}
                </select>
              </Field>
              <Field label={values.billing === "usage" ? "Typical monthly cost" : values.billing === "yearly" ? "Cost per year" : values.billing === "one_off" ? "Cost" : "Cost per month"} htmlFor={id("cost")}>
                <input id={id("cost")} inputMode="decimal" value={values.cost} onChange={(event) => set("cost", event.target.value)} placeholder="0" className={clsx(inputClass, "tabular-nums")} />
              </Field>
            </>
          )}
          <Field label={values.status === "trial" ? "Trial ends" : "Renews or expires on"} htmlFor={id("renews")} className={paid ? "sm:col-span-2" : undefined}>
            <input id={id("renews")} type="date" value={values.renewsAt} onChange={(event) => set("renewsAt", event.target.value)} className={clsx(inputClass, "[color-scheme:dark]")} />
          </Field>
          <label className={clsx("flex items-center gap-2.5 self-end pb-2.5 text-sm text-white/75", paid && "sm:col-span-1")}>
            <input type="checkbox" checked={values.autoRenews} onChange={(event) => set("autoRenews", event.target.checked)} className="h-4 w-4 accent-ember" />
            Renews automatically
          </label>
        </div>
        <p className="mt-2 text-[11px] leading-5 text-white/40">
          Untick for anything someone must renew by hand, such as a domain or a trial. Those raise an alert 30 days ahead.
        </p>
      </Section>

      <Section title="Account">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Whose account" htmlFor={id("ownership")}>
            <select id={id("ownership")} value={values.ownership} onChange={(event) => set("ownership", event.target.value as StackFormValues["ownership"])} className={inputClass}>
              <option value="hephan">Hephan&apos;s (we pay)</option>
              <option value="client">A client&apos;s (they pay, we manage)</option>
            </select>
          </Field>
          <Field label="Login email" htmlFor={id("email")}>
            <input id={id("email")} type="email" value={values.accountEmail} onChange={(event) => set("accountEmail", event.target.value)} placeholder="Which inbox owns it" className={inputClass} />
          </Field>
          <Field label="Dashboard" htmlFor={id("dashboard")}>
            <input id={id("dashboard")} value={values.dashboardUrl} onChange={(event) => set("dashboardUrl", event.target.value)} placeholder="https://" className={inputClass} />
          </Field>
          <Field label="Keys and passwords kept in" htmlFor={id("credentials")}>
            <input id={id("credentials")} value={values.credentialsLocation} onChange={(event) => set("credentialsLocation", event.target.value)} placeholder="e.g. Vercel env · 1Password vault" className={inputClass} />
          </Field>
          <Field label="Website" htmlFor={id("website")}>
            <input id={id("website")} value={values.website} onChange={(event) => set("website", event.target.value)} placeholder="https://" className={inputClass} />
          </Field>
          <Field label="Env variables (names only)" htmlFor={id("env")}>
            <input id={id("env")} value={values.envKeys} onChange={(event) => set("envKeys", event.target.value)} placeholder="MONGODB_URI, RESEND_API_KEY" className={clsx(inputClass, "font-mono text-xs")} />
          </Field>
        </div>
        <p className="mt-2 text-[11px] leading-5 text-white/40">
          Never paste a key or password here: the form refuses anything that looks like one. Env names let the stack show whether this
          deployment has them set.
        </p>
      </Section>

      <Section title="Used by">
        <div className="space-y-4">
          {products.length > 0 && (
            <div>
              <p className={labelClass}>Products</p>
              <div className="flex flex-wrap gap-1.5">
                {products.map((product) => (
                  <Chip key={product.id} active={values.productIds.includes(product.id)} onClick={() => toggle("productIds", product.id)}>
                    {product.label}
                  </Chip>
                ))}
              </div>
            </div>
          )}
          <div>
            <label htmlFor={id("project")} className={labelClass}>Client projects</label>
            {values.projectIds.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-1.5">
                {values.projectIds.map((projectId) => {
                  const project = projects.find((option) => option.id === projectId);
                  return (
                    <Chip key={projectId} active onClick={() => toggle("projectIds", projectId)} removable>
                      {project?.label ?? "Deleted project"}
                    </Chip>
                  );
                })}
              </div>
            )}
            <select
              id={id("project")}
              value=""
              onChange={(event) => event.target.value && toggle("projectIds", event.target.value)}
              className={inputClass}
              disabled={projects.length === 0}
            >
              <option value="">{projects.length ? "Add a project…" : "No projects yet"}</option>
              {projects
                .filter((project) => !values.projectIds.includes(project.id))
                .map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.label}{project.detail ? ` · ${project.detail}` : ""}
                  </option>
                ))}
            </select>
          </div>
        </div>
      </Section>

      <Field label="Notes" htmlFor={id("notes")}>
        <textarea id={id("notes")} value={values.notes} onChange={(event) => set("notes", event.target.value)} rows={3} placeholder="Limits, quirks, who to call, what breaks if it lapses." className={clsx(inputClass, "resize-y leading-6")} />
      </Field>

      {error && (
        <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-5">
        {itemId && onDeleted && (
          <button type="button" onClick={() => void remove()} disabled={pending !== null} className={buttonClass.danger}>
            {pending === "delete" ? "Removing…" : "Remove"}
          </button>
        )}
        <span className="flex-1" />
        <button type="button" onClick={onCancel} className={buttonClass.secondary}>
          Cancel
        </button>
        <button type="submit" disabled={pending !== null} className={buttonClass.primary}>
          {pending === "save" ? "Saving…" : itemId ? "Save changes" : "Add to stack"}
        </button>
      </div>
    </form>
  );
}

function Field({ label, htmlFor, children, className }: { label: string; htmlFor: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={labelClass}>{label}</label>
      {children}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-2xl border border-white/[0.07] p-4 sm:p-5">
      <legend className="px-2 font-mono text-[10px] uppercase tracking-[0.1em] text-white/55">{title}</legend>
      {children}
    </fieldset>
  );
}

function Chip({ active, onClick, removable, children }: { active: boolean; onClick: () => void; removable?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition",
        active ? "border-ember/40 bg-ember/[0.1] text-white" : "border-white/[0.09] text-white/55 hover:border-white/20 hover:text-white",
      )}
    >
      {active && !removable && <span aria-hidden="true" className="text-ember">✓</span>}
      {children}
      {removable && <span aria-hidden="true" className="text-white/50">×</span>}
    </button>
  );
}

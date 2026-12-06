"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Pill, StatusDot, buttonClass, inputClass, labelClass, timeAgo, type PillTone } from "@/components/admin/ui";
import type { ProductView } from "@/lib/products";
import { PRODUCT_STATUSES } from "@/lib/studio-constants";

export type ProductMetric = { label: string; value: string; href?: string };
export type ProductStackEntry = { id: string; name: string; kind: string; envMissing: boolean };

const STATUS_TONES: Record<string, PillTone> = { live: "signal", beta: "sky", building: "violet", paused: "neutral", retired: "neutral" };
const STALE_MS = 10 * 60 * 1000;

function health(product: ProductView): "up" | "down" | "unknown" {
  if (!product.lastCheck) return "unknown";
  return product.lastCheck.ok ? "up" : "down";
}

export default function ProductMonitor({
  products: initial,
  metrics,
  stacks = {},
}: {
  products: ProductView[];
  metrics: Record<string, ProductMetric[]>;
  stacks?: Record<string, ProductStackEntry[]>;
}) {
  const router = useRouter();
  const [products, setProducts] = useState(initial);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const autoRan = useRef(false);

  useEffect(() => setProducts(initial), [initial]);

  async function runChecks() {
    setChecking(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/products/check", { method: "POST" });
      const data = (await response.json().catch(() => null)) as { error?: string; products?: ProductView[] } | null;
      if (!response.ok || !data?.products) throw new Error(data?.error ?? "Checks couldn't run.");
      setProducts(data.products);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Checks couldn't run.");
    } finally {
      setChecking(false);
    }
  }

  // Check on arrival when the last results are missing or older than 10 minutes.
  useEffect(() => {
    if (autoRan.current) return;
    autoRan.current = true;
    const stale = initial.some(
      (product) => (product.url || product.healthUrl) && (!product.lastCheck || Date.now() - new Date(product.lastCheck.checkedAt).getTime() > STALE_MS),
    );
    if (stale) void runChecks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const monitored = products.filter((product) => product.url || product.healthUrl);
  const up = monitored.filter((product) => health(product) === "up").length;
  const down = monitored.filter((product) => health(product) === "down").length;
  const times = monitored
    .filter((product) => health(product) === "up" && typeof product.lastCheck?.responseMs === "number")
    .map((product) => product.lastCheck!.responseMs as number);
  const average = times.length ? Math.round(times.reduce((sum, ms) => sum + ms, 0) / times.length) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <div className="flex items-center gap-3">
            <StatusDot state={down > 0 ? "down" : up > 0 ? "up" : "unknown"} />
            <p className="text-sm font-semibold text-white">
              {down > 0 ? `${down} of ${monitored.length} not answering` : up > 0 ? "Everything is answering" : "Not checked yet"}
            </p>
          </div>
          <p className="text-xs text-white/55">
            <span className="tabular-nums text-white">{up}</span> up · <span className="tabular-nums text-white">{down}</span> down
            {average !== null && (
              <>
                {" "}· average <span className="tabular-nums text-white">{average}ms</span>
              </>
            )}
          </p>
        </div>
        <button type="button" onClick={() => void runChecks()} disabled={checking} className={buttonClass.secondary}>
          {checking ? "Checking…" : "Check now"}
        </button>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {products.map((product) =>
          editing === product.id ? (
            <ProductEditor
              key={product.id}
              product={product}
              onDone={(saved) => {
                setEditing(null);
                if (saved) {
                  setProducts((list) => list.map((item) => (item.id === saved.id ? saved : item)));
                  router.refresh();
                }
              }}
              onDeleted={() => {
                setEditing(null);
                setProducts((list) => list.filter((item) => item.id !== product.id));
                router.refresh();
              }}
            />
          ) : (
            <ProductCard
              key={product.id}
              product={product}
              metrics={metrics[product.key] ?? []}
              stack={stacks[product.id] ?? []}
              checking={checking}
              onEdit={() => setEditing(product.id)}
            />
          ),
        )}
        <AddProduct
          onAdded={(product) => {
            setProducts((list) => [...list, product]);
            router.refresh();
          }}
        />
      </div>
    </div>
  );
}

function ProductCard({
  product,
  metrics,
  stack,
  checking,
  onEdit,
}: {
  product: ProductView;
  metrics: ProductMetric[];
  stack: ProductStackEntry[];
  checking: boolean;
  onEdit: () => void;
}) {
  const state = health(product);
  const target = product.healthUrl || product.url;
  return (
    <article className="flex flex-col rounded-2xl border border-white/[0.07] bg-white/[0.02]">
      <header className="flex items-start justify-between gap-4 border-b border-white/[0.06] p-5 sm:p-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-white">{product.name}</h2>
            <Pill tone={STATUS_TONES[product.status]}>{product.status}</Pill>
            {product.ownership === "client" && <Pill tone="molten">Client</Pill>}
          </div>
          {product.description && <p className="mt-1.5 text-sm text-white/55">{product.description}</p>}
          {product.url && (
            <a href={product.url} target="_blank" rel="noreferrer" className="mt-2 inline-block max-w-full truncate text-xs text-ember hover:text-white">
              {product.url.replace(/^https?:\/\//, "")} ↗
            </a>
          )}
        </div>
        <button type="button" onClick={onEdit} className={buttonClass.quiet}>
          Edit
        </button>
      </header>

      <div className="flex items-center gap-3 px-5 py-4 sm:px-6">
        {target ? (
          <>
            <StatusDot state={checking && state === "unknown" ? "unknown" : state} />
            <p className="text-sm text-white/80">
              {state === "up" ? "Answering" : state === "down" ? "Not answering" : checking ? "Checking…" : "Not checked yet"}
              {product.lastCheck?.httpStatus ? <span className="text-white/45"> · HTTP {product.lastCheck.httpStatus}</span> : null}
              {product.lastCheck?.error ? <span className="text-red-300/80"> · {product.lastCheck.error}</span> : null}
            </p>
            {product.lastCheck && (
              <p className="ml-auto shrink-0 text-right text-[11px] text-white/45" suppressHydrationWarning>
                {typeof product.lastCheck.responseMs === "number" && (
                  <span className={clsx("mr-2 tabular-nums", product.lastCheck.responseMs > 2000 ? "text-molten" : "text-white/70")}>
                    {product.lastCheck.responseMs}ms
                  </span>
                )}
                {timeAgo(product.lastCheck.checkedAt)}
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-white/45">No address to monitor yet. Add one with Edit.</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] px-5 py-3.5 sm:px-6">
        <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.1em] text-white/40">Built on</span>
        {stack.length ? (
          <>
            {stack.slice(0, 7).map((entry) => (
              <span
                key={entry.id}
                title={entry.envMissing ? "Some of its env variables aren't set on this deployment" : undefined}
                className={clsx(
                  "rounded-md border px-2 py-0.5 text-[11px]",
                  entry.envMissing ? "border-red-400/30 text-red-300" : entry.kind === "service" ? "border-white/[0.1] text-white/70" : "border-white/[0.06] text-white/50",
                )}
              >
                {entry.name}
              </span>
            ))}
            <Link href={`/admin/stack?product=${product.key}`} className="ml-auto text-[11px] font-semibold text-ember hover:text-white">
              {stack.length > 7 ? `+${stack.length - 7} more` : "Stack"} →
            </Link>
          </>
        ) : (
          <Link href={`/admin/stack?product=${product.key}&new=1`} className="text-[11px] font-semibold text-ember hover:text-white">
            Record what it runs on →
          </Link>
        )}
      </div>

      {metrics.length > 0 && (
        <dl className="mt-auto grid grid-cols-2 gap-px overflow-hidden rounded-b-2xl border-t border-white/[0.06] bg-white/[0.06] sm:grid-cols-3">
          {metrics.map((metric) => {
            const body = (
              <>
                <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-white/45">{metric.label}</dt>
                <dd className="mt-1 font-display text-xl font-semibold tabular-nums text-white">{metric.value}</dd>
              </>
            );
            return metric.href ? (
              <Link key={metric.label} href={metric.href} className="block bg-forge px-5 py-4 transition hover:bg-white/[0.03]">
                {body}
              </Link>
            ) : (
              <div key={metric.label} className="bg-forge px-5 py-4">
                {body}
              </div>
            );
          })}
        </dl>
      )}
    </article>
  );
}

type Draft = { name: string; description: string; status: string; url: string; healthUrl: string; ownership: string };

function ProductFields({ draft, set, idPrefix }: { draft: Draft; set: (key: keyof Draft, value: string) => void; idPrefix: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor={`${idPrefix}-name`} className={labelClass}>Name</label>
        <input id={`${idPrefix}-name`} value={draft.name} onChange={(event) => set("name", event.target.value)} className={inputClass} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${idPrefix}-description`} className={labelClass}>One line about it</label>
        <input id={`${idPrefix}-description`} value={draft.description} onChange={(event) => set("description", event.target.value)} className={inputClass} />
      </div>
      <div>
        <label htmlFor={`${idPrefix}-status`} className={labelClass}>Status</label>
        <select id={`${idPrefix}-status`} value={draft.status} onChange={(event) => set("status", event.target.value)} className={inputClass}>
          {PRODUCT_STATUSES.map((status) => (
            <option key={status.id} value={status.id}>{status.label}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${idPrefix}-ownership`} className={labelClass}>Whose product</label>
        <select id={`${idPrefix}-ownership`} value={draft.ownership} onChange={(event) => set("ownership", event.target.value)} className={inputClass}>
          <option value="own">Hephan&apos;s own</option>
          <option value="client">A client&apos;s (we run it)</option>
        </select>
      </div>
      <div>
        <label htmlFor={`${idPrefix}-url`} className={labelClass}>Public address</label>
        <input id={`${idPrefix}-url`} value={draft.url} onChange={(event) => set("url", event.target.value)} placeholder="https://" className={inputClass} />
      </div>
      <div>
        <label htmlFor={`${idPrefix}-health`} className={labelClass}>Health check address (optional)</label>
        <input id={`${idPrefix}-health`} value={draft.healthUrl} onChange={(event) => set("healthUrl", event.target.value)} placeholder="Defaults to the public address" className={inputClass} />
      </div>
    </div>
  );
}

function ProductEditor({
  product,
  onDone,
  onDeleted,
}: {
  product: ProductView;
  onDone: (saved?: ProductView) => void;
  onDeleted: () => void;
}) {
  const [draft, setDraft] = useState<Draft>({
    name: product.name,
    description: product.description,
    status: product.status,
    url: product.url,
    healthUrl: product.healthUrl,
    ownership: product.ownership,
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (key: keyof Draft, value: string) => setDraft((current) => ({ ...current, [key]: value }));

  async function save(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const response = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const data = (await response.json().catch(() => null)) as { error?: string; product?: ProductView } | null;
    setPending(false);
    if (!response.ok || !data?.product) return setError(data?.error ?? "The product couldn't be saved.");
    onDone(data.product);
  }

  async function remove() {
    if (!window.confirm(`Remove ${product.name} from the registry?`)) return;
    setPending(true);
    const response = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    setPending(false);
    if (!response.ok) return setError(data?.error ?? "The product couldn't be removed.");
    onDeleted();
  }

  return (
    <form onSubmit={save} className="rounded-2xl border border-ember/25 bg-white/[0.03] p-5 sm:p-6">
      <ProductFields draft={draft} set={set} idPrefix={`edit-${product.id}`} />
      {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {!product.internal && (
          <button type="button" onClick={() => void remove()} disabled={pending} className={buttonClass.danger}>
            Remove
          </button>
        )}
        <span className="flex-1" />
        <button type="button" onClick={() => onDone()} className={buttonClass.secondary}>
          Cancel
        </button>
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending ? "Saving…" : "Save"}
        </button>
      </div>
    </form>
  );
}

function AddProduct({ onAdded }: { onAdded: (product: ProductView) => void }) {
  const blank: Draft = { name: "", description: "", status: "live", url: "", healthUrl: "", ownership: "own" };
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(blank);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (key: keyof Draft, value: string) => setDraft((current) => ({ ...current, [key]: value }));

  async function add(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const response = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const data = (await response.json().catch(() => null)) as { error?: string; product?: ProductView } | null;
    setPending(false);
    if (!response.ok || !data?.product) return setError(data?.error ?? "The product couldn't be added.");
    onAdded(data.product);
    setDraft(blank);
    setOpen(false);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-[200px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/[0.1] text-sm font-semibold text-white/55 transition hover:border-ember/40 hover:text-white"
      >
        <span aria-hidden="true" className="text-2xl font-light">+</span>
        Add a product
        <span className="max-w-xs text-center text-xs font-normal text-white/40">Your own product, or a client product you host and want to watch.</span>
      </button>
    );
  }

  return (
    <form onSubmit={add} className="rounded-2xl border border-white/[0.1] bg-white/[0.03] p-5 sm:p-6">
      <p className="mb-4 text-sm font-semibold text-white">Add a product</p>
      <ProductFields draft={draft} set={set} idPrefix="new-product" />
      {error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={() => setOpen(false)} className={buttonClass.secondary}>
          Cancel
        </button>
        <button type="submit" disabled={pending || !draft.name.trim()} className={buttonClass.primary}>
          {pending ? "Adding…" : "Add product"}
        </button>
      </div>
    </form>
  );
}

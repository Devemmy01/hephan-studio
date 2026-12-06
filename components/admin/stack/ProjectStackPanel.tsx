"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { MoneyList, Panel, Pill, buttonClass, compactMoney, inputClass, shortDate } from "@/components/admin/ui";
import type { StackItemView } from "@/lib/stack";
import { STACK_CATEGORIES, categoryLabel, monthlyRunRate, needsRenewalAction, nextRenewal, renewalState } from "@/lib/stack-constants";

/**
 * The accounts and technologies behind one client project: hosting, domain,
 * payments, email. Linking reuses stack entries; "New" opens the full form.
 */
export default function ProjectStackPanel({ projectId, items }: { projectId: string; items: StackItemView[] }) {
  const router = useRouter();
  const [list, setList] = useState(items);
  const [choice, setChoice] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setList(items), [items]);

  const now = useMemo(() => new Date(), []);
  const linked = list.filter((item) => item.projectIds.includes(projectId));
  const options = list.filter((item) => !item.projectIds.includes(projectId) && item.status !== "retired");
  const clientSpend = monthlyRunRate(linked.filter((item) => item.ownership === "client"));

  async function setLink(id: string, link: boolean) {
    const before = list;
    setBusy(id);
    setError(null);
    setList((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, projectIds: link ? [...item.projectIds, projectId] : item.projectIds.filter((entry) => entry !== projectId) }
          : item,
      ),
    );
    try {
      const response = await fetch(`/api/admin/stack/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(link ? { linkProject: projectId } : { unlinkProject: projectId }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string; item?: StackItemView } | null;
      if (!response.ok || !data?.item) throw new Error(data?.error ?? "That couldn't be saved.");
      setList((current) => current.map((item) => (item.id === id ? data.item! : item)));
      router.refresh();
    } catch (caught) {
      setList(before);
      setError(caught instanceof Error ? caught.message : "That couldn't be saved.");
    } finally {
      setBusy(null);
    }
  }

  function add(event: FormEvent) {
    event.preventDefault();
    if (!choice) return;
    void setLink(choice, true);
    setChoice("");
  }

  return (
    <Panel
      title="Stack & accounts"
      aside={
        clientSpend.length > 0 ? (
          <span className="text-xs text-white/50">
            Client pays <span className="tabular-nums text-white"><MoneyList rows={clientSpend} /></span>/mo
          </span>
        ) : undefined
      }
    >
      {linked.length ? (
        <ul className="divide-y divide-white/[0.06]">
          {linked.map((item) => {
            const state = renewalState(item, now);
            const date = nextRenewal(item, now);
            return (
              <li key={item.id} className="flex items-start gap-3 px-5 py-3.5 sm:px-6">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-sm font-semibold text-white">{item.name}</p>
                    {item.ownership === "client" ? <Pill tone="molten">Client</Pill> : <Pill>Hephan</Pill>}
                    {needsRenewalAction(state) && date && (
                      <Pill tone={state === "lapsed" ? "red" : "ember"}>
                        {state === "lapsed" ? "Lapsed" : "Renew by"} {shortDate(date)}
                      </Pill>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-white/45">
                    {[
                      categoryLabel(item.category),
                      item.plan || (item.version && `v${item.version}`),
                      item.costCents ? compactMoney(item.costCents, item.currency) + ({ monthly: "/mo", yearly: "/yr" }[item.billing as string] ?? "") : "",
                      item.accountEmail,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                {item.dashboardUrl && (
                  <a href={item.dashboardUrl} target="_blank" rel="noreferrer" className="shrink-0 pt-0.5 text-xs font-semibold text-ember hover:text-white">
                    Open ↗
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => void setLink(item.id, false)}
                  disabled={busy !== null}
                  aria-label={`Unlink ${item.name}`}
                  title="Unlink from this project"
                  className="shrink-0 rounded-md px-1.5 text-white/35 transition hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="px-5 py-5 text-sm leading-6 text-white/50 sm:px-6">
          Record the hosting, domain, payment and email accounts this project runs on, and whose they are, so renewals and
          handover are covered.
        </p>
      )}

      <form onSubmit={add} className="flex flex-wrap gap-2 border-t border-white/[0.07] p-4 sm:px-6">
        <label htmlFor={`stack-link-${projectId}`} className="sr-only">Link from the stack</label>
        <select
          id={`stack-link-${projectId}`}
          value={choice}
          onChange={(event) => setChoice(event.target.value)}
          className={`${inputClass} h-10 min-w-0 flex-1 py-0`}
        >
          <option value="">Link from the stack…</option>
          {STACK_CATEGORIES.map((category) => {
            const group = options.filter((item) => item.category === category.id);
            return group.length ? (
              <optgroup key={category.id} label={category.label}>
                {group.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                    {item.ownership === "client" ? " (client account)" : ""}
                  </option>
                ))}
              </optgroup>
            ) : null;
          })}
        </select>
        <button type="submit" disabled={!choice || busy !== null} className={buttonClass.secondary}>
          Link
        </button>
        <Link href={`/admin/stack?project=${projectId}&new=1`} className={`${buttonClass.quiet} h-10`}>
          + New account
        </Link>
      </form>
      {error && (
        <p role="alert" className="border-t border-white/[0.07] px-5 py-3 text-sm text-red-300 sm:px-6">
          {error}
        </p>
      )}
    </Panel>
  );
}

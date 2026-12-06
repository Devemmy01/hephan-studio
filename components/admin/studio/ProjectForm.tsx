"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { buttonClass, inputClass, labelClass } from "@/components/admin/ui";
import type { ProjectView } from "@/lib/studio";
import {
  CURRENCIES,
  PROJECT_KINDS,
  PROJECT_PRIORITIES,
  PROJECT_STAGES,
  type ProjectFormValues,
} from "@/lib/studio-constants";

const day = (iso: string | null) => (iso ? iso.slice(0, 10) : "");
const major = (cents: number | null) => (cents === null || cents === undefined ? "" : String(cents / 100));

export function valuesFromProject(project: ProjectView): ProjectFormValues {
  return {
    title: project.title,
    kind: project.kind,
    stage: project.stage,
    priority: project.priority,
    client: { ...project.client },
    summary: project.summary,
    value: major(project.valueCents),
    paid: major(project.paidCents),
    currency: project.currency,
    startDate: day(project.startDate),
    dueDate: day(project.dueDate),
    owner: project.owner,
    tags: project.tags.join(", "),
  };
}

type Props =
  | { mode: "create"; initial: ProjectFormValues; inquiryId?: string; onSaved?: never; onCancel?: () => void }
  | { mode: "edit"; initial: ProjectFormValues; projectId: string; onSaved: (project: ProjectView) => void; onCancel?: () => void };

export default function ProjectForm(props: Props) {
  const router = useRouter();
  const [values, setValues] = useState(props.initial);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof ProjectFormValues>(key: K, value: ProjectFormValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }));
  const setClient = (key: keyof ProjectFormValues["client"], value: string) =>
    setValues((current) => ({ ...current, client: { ...current.client, [key]: value } }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!values.title.trim()) {
      setError("Give the project a title.");
      return;
    }
    setPending(true);
    setError(null);
    const payload = {
      ...values,
      startDate: values.startDate || null,
      dueDate: values.dueDate || null,
      ...(props.mode === "create" && props.inquiryId ? { inquiryId: props.inquiryId } : {}),
    };
    try {
      const response = await fetch(props.mode === "create" ? "/api/admin/projects" : `/api/admin/projects/${props.projectId}`, {
        method: props.mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => null)) as { error?: string; project?: ProjectView; projectId?: string } | null;
      if (response.status === 409 && data?.projectId) {
        router.push(`/admin/projects/${data.projectId}`);
        return;
      }
      if (!response.ok || !data?.project) throw new Error(data?.error ?? "The project couldn't be saved.");
      if (props.mode === "create") {
        router.push(`/admin/projects/${data.project.id}`);
        router.refresh();
      } else {
        props.onSaved(data.project);
        router.refresh();
        setPending(false);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The project couldn't be saved.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-7" noValidate>
      <div>
        <label htmlFor="project-title" className={labelClass}>Project title</label>
        <input
          id="project-title"
          value={values.title}
          onChange={(event) => set("title", event.target.value)}
          placeholder="e.g. Acme booking app"
          className={`${inputClass} text-base font-semibold`}
          autoFocus={props.mode === "create"}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="project-kind" className={labelClass}>Type</label>
          <select id="project-kind" value={values.kind} onChange={(event) => set("kind", event.target.value)} className={inputClass}>
            {PROJECT_KINDS.map((kind) => (
              <option key={kind.id} value={kind.id}>{kind.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="project-stage" className={labelClass}>Stage</label>
          <select id="project-stage" value={values.stage} onChange={(event) => set("stage", event.target.value)} className={inputClass}>
            {PROJECT_STAGES.map((stage) => (
              <option key={stage.id} value={stage.id}>{stage.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="project-priority" className={labelClass}>Priority</label>
          <select id="project-priority" value={values.priority} onChange={(event) => set("priority", event.target.value)} className={inputClass}>
            {PROJECT_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>{priority[0].toUpperCase() + priority.slice(1)}</option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="rounded-2xl border border-white/[0.07] p-4 sm:p-5">
        <legend className="px-2 font-mono text-[10px] uppercase tracking-[0.1em] text-white/55">Client or partner</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="client-name" className={labelClass}>Contact name</label>
            <input id="client-name" value={values.client.name} onChange={(event) => setClient("name", event.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="client-company" className={labelClass}>Company</label>
            <input id="client-company" value={values.client.company} onChange={(event) => setClient("company", event.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="client-email" className={labelClass}>Email</label>
            <input id="client-email" type="email" value={values.client.email} onChange={(event) => setClient("email", event.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="client-phone" className={labelClass}>Phone</label>
            <input id="client-phone" type="tel" value={values.client.phone} onChange={(event) => setClient("phone", event.target.value)} className={inputClass} />
          </div>
        </div>
      </fieldset>

      <div>
        <label htmlFor="project-summary" className={labelClass}>Brief</label>
        <textarea
          id="project-summary"
          value={values.summary}
          onChange={(event) => set("summary", event.target.value)}
          rows={5}
          placeholder="What it must do, who it's for, what's agreed."
          className={`${inputClass} min-h-32 resize-y leading-6`}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-[7rem_1fr_1fr]">
        <div>
          <label htmlFor="project-currency" className={labelClass}>Currency</label>
          <select id="project-currency" value={values.currency} onChange={(event) => set("currency", event.target.value)} className={inputClass}>
            {CURRENCIES.map((currency) => (
              <option key={currency} value={currency}>{currency}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="project-value" className={labelClass}>Value (quoted or agreed)</label>
          <input id="project-value" inputMode="decimal" value={values.value} onChange={(event) => set("value", event.target.value)} placeholder="0" className={`${inputClass} tabular-nums`} />
        </div>
        <div>
          <label htmlFor="project-paid" className={labelClass}>Received so far</label>
          <input id="project-paid" inputMode="decimal" value={values.paid} onChange={(event) => set("paid", event.target.value)} placeholder="0" className={`${inputClass} tabular-nums`} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="project-start" className={labelClass}>Start date</label>
          <input id="project-start" type="date" value={values.startDate} onChange={(event) => set("startDate", event.target.value)} className={`${inputClass} [color-scheme:dark]`} />
        </div>
        <div>
          <label htmlFor="project-due" className={labelClass}>Due date</label>
          <input id="project-due" type="date" value={values.dueDate} onChange={(event) => set("dueDate", event.target.value)} className={`${inputClass} [color-scheme:dark]`} />
        </div>
        <div>
          <label htmlFor="project-owner" className={labelClass}>Owner</label>
          <input id="project-owner" value={values.owner} onChange={(event) => set("owner", event.target.value)} placeholder="Who leads it" className={inputClass} />
        </div>
      </div>

      <div>
        <label htmlFor="project-tags" className={labelClass}>Tags</label>
        <input id="project-tags" value={values.tags} onChange={(event) => set("tags", event.target.value)} placeholder="fintech, retainer, referral" className={inputClass} />
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/[0.07] pt-6">
        {props.onCancel && (
          <button type="button" onClick={props.onCancel} className={buttonClass.secondary}>
            Cancel
          </button>
        )}
        <button type="submit" disabled={pending} className={buttonClass.primary}>
          {pending ? "Saving…" : props.mode === "create" ? "Create project" : "Save changes"}
        </button>
      </div>
    </form>
  );
}

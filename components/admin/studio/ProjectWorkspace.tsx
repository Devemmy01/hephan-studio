"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import ProjectStackPanel from "@/components/admin/stack/ProjectStackPanel";
import ProjectForm, { valuesFromProject } from "@/components/admin/studio/ProjectForm";
import { Panel, Pill, STAGE_TONES, buttonClass, compactMoney, fullDateTime, inputClass, shortDate, timeAgo } from "@/components/admin/ui";
import type { StackItemView } from "@/lib/stack";
import type { ProjectView } from "@/lib/studio";
import { OPEN_STAGES, kindLabel, stageLabel, toCents, type ProjectStage } from "@/lib/studio-constants";

const FLOW: ProjectStage[] = ["lead", "proposal", "active", "review", "delivered", "maintenance"];

export default function ProjectWorkspace({ initial, stack }: { initial: ProjectView; stack: StackItemView[] }) {
  const router = useRouter();
  const [project, setProject] = useState(initial);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function patch(body: Record<string, unknown>, tag: string) {
    setBusy(tag);
    setError(null);
    try {
      const response = await fetch(`/api/admin/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json().catch(() => null)) as { error?: string; project?: ProjectView } | null;
      if (!response.ok || !data?.project) throw new Error(data?.error ?? "That change couldn't be saved.");
      setProject(data.project);
      router.refresh();
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "That change couldn't be saved.");
      return false;
    } finally {
      setBusy(null);
    }
  }

  // Milestone edits show at once and roll back if the save fails.
  async function saveMilestones(next: ProjectView["milestones"]) {
    const before = project;
    setProject((current) => ({ ...current, milestones: next }));
    const ok = await patch(
      { milestones: next.map((item) => ({ id: item.id, title: item.title, dueDate: item.dueDate, done: item.done, doneAt: item.doneAt })) },
      "milestones",
    );
    if (!ok) setProject(before);
    return ok;
  }

  async function remove() {
    if (!window.confirm(`Delete "${project.title}" and its timeline? This cannot be undone.`)) return;
    setBusy("delete");
    const response = await fetch(`/api/admin/projects/${project.id}`, { method: "DELETE" });
    if (response.ok) {
      router.push("/admin/projects");
      router.refresh();
    } else {
      setBusy(null);
      setError("The project couldn't be deleted.");
    }
  }

  const late = Boolean(project.dueDate && new Date(project.dueDate).getTime() < Date.now() && OPEN_STAGES.includes(project.stage));
  const flowIndex = FLOW.indexOf(project.stage);

  return (
    <div className="space-y-7">
      <section className="border-b border-white/[0.07] pb-7">
        <Link href="/admin/projects" className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/50 transition hover:text-white">
          ← Projects
        </Link>
        <div className="mt-4 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone={STAGE_TONES[project.stage]}>{stageLabel(project.stage)}</Pill>
              <Pill>{kindLabel(project.kind)}</Pill>
              {project.priority === "high" && <Pill tone="ember">High priority</Pill>}
              {late && <Pill tone="red">Overdue</Pill>}
            </div>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">{project.title}</h1>
            <p className="mt-2 text-sm text-white/60">
              {[project.client.company, project.client.name].filter(Boolean).join(" · ") || "No client details yet"}
              {project.owner && <span className="text-white/40"> · Owner: {project.owner}</span>}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {project.client.email && (
              <a
                href={`mailto:${project.client.email}?subject=${encodeURIComponent(project.title)}`}
                className={buttonClass.secondary}
              >
                Email client
              </a>
            )}
            <button type="button" onClick={() => setEditing((value) => !value)} className={editing ? buttonClass.secondary : buttonClass.primary}>
              {editing ? "Close editor" : "Edit details"}
            </button>
          </div>
        </div>

        <ol className="mt-7 grid grid-cols-3 gap-1.5 sm:grid-cols-6" aria-label="Stage">
          {FLOW.map((stage, index) => {
            const current = project.stage === stage;
            const passed = flowIndex >= 0 && index < flowIndex;
            return (
              <li key={stage}>
                <button
                  type="button"
                  disabled={busy !== null || current}
                  onClick={() => void patch({ stage }, "stage")}
                  aria-current={current ? "step" : undefined}
                  className={clsx(
                    "flex h-11 w-full items-center justify-center rounded-lg border px-2 text-[11px] font-semibold transition",
                    current
                      ? "border-ember/50 bg-ember/15 text-white"
                      : passed
                        ? "border-white/[0.08] bg-white/[0.05] text-white/70 hover:border-white/20"
                        : "border-white/[0.06] text-white/45 hover:border-white/20 hover:text-white/80",
                  )}
                >
                  {passed && <span aria-hidden="true" className="mr-1 text-signal">✓</span>}
                  {stageLabel(stage)}
                </button>
              </li>
            );
          })}
        </ol>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {(["paused", "lost"] as ProjectStage[]).map((stage) => (
            <button
              key={stage}
              type="button"
              disabled={busy !== null || project.stage === stage}
              onClick={() => void patch({ stage }, "stage")}
              className={clsx(buttonClass.quiet, project.stage === stage && "bg-white/[0.06] text-white")}
            >
              {stage === "paused" ? "Pause" : "Mark as lost"}
            </button>
          ))}
          <span className="ml-auto self-center text-[11px] text-white/40">
            {project.stageChangedAt && `In this stage since ${shortDate(project.stageChangedAt, true)}`}
          </span>
        </div>
      </section>

      {error && (
        <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
        <div className="space-y-5">
          {editing ? (
            <Panel title="Edit details">
              <div className="p-5 sm:p-6">
                <ProjectForm
                  mode="edit"
                  projectId={project.id}
                  initial={valuesFromProject(project)}
                  onSaved={(saved) => {
                    setProject(saved);
                    setEditing(false);
                  }}
                  onCancel={() => setEditing(false)}
                />
              </div>
            </Panel>
          ) : (
            <BriefPanel project={project} />
          )}
          <TimelinePanel project={project} busy={busy} onAdd={(note) => patch({ note }, "note")} onRemove={(id) => patch({ removeNoteId: id }, "note")} />
        </div>

        <div className="space-y-5">
          <MoneyPanel project={project} busy={busy} onRecord={(paid) => patch({ paid }, "money")} />
          <MilestonesPanel project={project} busy={busy} onSave={saveMilestones} />
          <LinksPanel project={project} busy={busy} onSave={(links) => patch({ links }, "links")} />
          <ProjectStackPanel projectId={project.id} items={stack} />
          <div className="flex justify-end">
            <button type="button" onClick={() => void remove()} disabled={busy !== null} className={buttonClass.danger}>
              {busy === "delete" ? "Deleting…" : "Delete project"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-white/45">{label}</dt>
      <dd className="mt-1 text-sm text-white/85">{children}</dd>
    </div>
  );
}

function BriefPanel({ project }: { project: ProjectView }) {
  return (
    <Panel title="Brief">
      <div className="space-y-6 p-5 sm:p-6">
        {project.summary ? (
          <p className="whitespace-pre-wrap text-sm leading-7 text-white/75">{project.summary}</p>
        ) : (
          <p className="text-sm text-white/45">No brief yet. Use Edit details to write what&apos;s agreed.</p>
        )}
        <dl className="grid gap-5 border-t border-white/[0.06] pt-5 sm:grid-cols-3">
          <Fact label="Contact">
            {project.client.name || "—"}
            {project.client.email && (
              <a href={`mailto:${project.client.email}`} className="mt-0.5 block truncate text-xs text-ember hover:text-white">
                {project.client.email}
              </a>
            )}
            {project.client.phone && (
              <a href={`tel:${project.client.phone}`} className="mt-0.5 block text-xs text-white/55 hover:text-white">
                {project.client.phone}
              </a>
            )}
          </Fact>
          <Fact label="Start">{shortDate(project.startDate, true) || "—"}</Fact>
          <Fact label="Due">{shortDate(project.dueDate, true) || "—"}</Fact>
          <Fact label="Created">{shortDate(project.createdAt, true)}</Fact>
          <Fact label="Source">
            {project.sourceInquiryId ? (
              <Link href={`/admin/inquiries?status=converted`} className="text-ember hover:text-white">
                Website inquiry
              </Link>
            ) : (
              "Added by the team"
            )}
          </Fact>
          <Fact label="Tags">
            {project.tags.length ? (
              <span className="flex flex-wrap gap-1">
                {project.tags.map((tag) => (
                  <Pill key={tag}>{tag}</Pill>
                ))}
              </span>
            ) : (
              "—"
            )}
          </Fact>
        </dl>
      </div>
    </Panel>
  );
}

function MoneyPanel({ project, busy, onRecord }: { project: ProjectView; busy: string | null; onRecord: (paid: string) => Promise<boolean> }) {
  const [amount, setAmount] = useState("");
  const value = project.valueCents ?? 0;
  const paid = project.paidCents ?? 0;
  const share = value > 0 ? Math.min(100, Math.round((paid / value) * 100)) : 0;

  async function record(event: FormEvent) {
    event.preventDefault();
    const cents = toCents(amount);
    if (!cents) return;
    const typed = amount;
    setAmount("");
    if (!(await onRecord(String((paid + cents) / 100)))) setAmount(typed);
  }

  return (
    <Panel title="Money" aside={<span className="font-mono text-[10px] uppercase tracking-[0.1em] text-white/40">{project.currency}</span>}>
      <div className="space-y-5 p-5 sm:p-6">
        <dl className="grid grid-cols-3 gap-3">
          <Fact label="Value">{value ? compactMoney(value, project.currency) : "—"}</Fact>
          <Fact label="Received">{paid ? compactMoney(paid, project.currency) : "—"}</Fact>
          <Fact label="Outstanding">
            <span className={value - paid > 0 ? "text-molten" : undefined}>{value ? compactMoney(Math.max(0, value - paid), project.currency) : "—"}</span>
          </Fact>
        </dl>
        {value > 0 && (
          <div>
            <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]" role="progressbar" aria-valuenow={share} aria-valuemin={0} aria-valuemax={100} aria-label="Share received">
              <div className="h-full rounded-full bg-signal" style={{ width: `${share}%` }} />
            </div>
            <p className="mt-1.5 text-[11px] text-white/45">{share}% received</p>
          </div>
        )}
        <form onSubmit={record} className="flex gap-2">
          <label htmlFor="record-payment" className="sr-only">Payment received</label>
          <input
            id="record-payment"
            inputMode="decimal"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder={`Payment received (${project.currency})`}
            className={`${inputClass} tabular-nums`}
          />
          <button type="submit" disabled={busy !== null || !toCents(amount)} className={clsx(buttonClass.secondary, "shrink-0")}>
            {busy === "money" ? "Saving…" : "Record"}
          </button>
        </form>
      </div>
    </Panel>
  );
}

function MilestonesPanel({
  project,
  busy,
  onSave,
}: {
  project: ProjectView;
  busy: string | null;
  onSave: (milestones: ProjectView["milestones"]) => Promise<boolean>;
}) {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const list = project.milestones;
  const done = list.filter((milestone) => milestone.done).length;

  const save = (next: typeof list) => onSave(next);

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    const draft = { id: `draft-${Date.now()}`, title: title.trim(), dueDate: due ? new Date(due).toISOString() : null, done: false, doneAt: null };
    // Clear at once so the next milestone can be typed; put the text back if saving fails.
    const typed = { title, due };
    setTitle("");
    setDue("");
    if (!(await save([...list, draft]))) {
      setTitle(typed.title);
      setDue(typed.due);
    }
  }

  return (
    <Panel title="Milestones" aside={list.length > 0 && <span className="text-xs tabular-nums text-white/50">{done}/{list.length} done</span>}>
      <ul className="divide-y divide-white/[0.05]">
        {list.map((milestone) => {
          const late = !milestone.done && milestone.dueDate && new Date(milestone.dueDate).getTime() < Date.now();
          return (
            <li key={milestone.id} className="group flex items-center gap-3 px-5 py-3 sm:px-6">
              <input
                type="checkbox"
                checked={milestone.done}
                disabled={busy === "milestones" || milestone.id.startsWith("draft-")}
                onChange={() => void save(list.map((item) => (item.id === milestone.id ? { ...item, done: !item.done, doneAt: null } : item)))}
                className="h-4 w-4 shrink-0 accent-[#FF4B1F]"
                aria-label={`Mark "${milestone.title}" ${milestone.done ? "not done" : "done"}`}
              />
              <span className={clsx("min-w-0 flex-1 text-sm", milestone.done ? "text-white/40 line-through" : "text-white/85")}>{milestone.title}</span>
              {milestone.dueDate && (
                <span className={clsx("shrink-0 text-[11px]", late ? "font-semibold text-red-300" : "text-white/45")}>{shortDate(milestone.dueDate)}</span>
              )}
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => void save(list.filter((item) => item.id !== milestone.id))}
                className="shrink-0 text-xs text-white/30 opacity-0 transition hover:text-red-300 focus:opacity-100 group-hover:opacity-100"
                aria-label={`Remove "${milestone.title}"`}
              >
                ✕
              </button>
            </li>
          );
        })}
      </ul>
      <form onSubmit={add} className={clsx("space-y-2 p-5 sm:p-6", list.length > 0 && "border-t border-white/[0.06]")}>
        <label htmlFor="milestone-title" className="sr-only">New milestone</label>
        <input id="milestone-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Add a milestone, e.g. Design sign-off" className={inputClass} />
        <div className="flex gap-2">
          <label htmlFor="milestone-due" className="sr-only">Due date (optional)</label>
          <input id="milestone-due" type="date" value={due} onChange={(event) => setDue(event.target.value)} className={`${inputClass} [color-scheme:dark]`} />
          <button type="submit" disabled={busy === "milestones" || !title.trim()} className={clsx(buttonClass.secondary, "shrink-0")}>
            Add
          </button>
        </div>
      </form>
    </Panel>
  );
}

function LinksPanel({ project, busy, onSave }: { project: ProjectView; busy: string | null; onSave: (links: unknown[]) => Promise<boolean> }) {
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!url.trim()) return;
    const typed = { label, url };
    setLabel("");
    setUrl("");
    if (!(await onSave([...project.links, { label: typed.label.trim(), url: typed.url.trim() }]))) {
      setLabel(typed.label);
      setUrl(typed.url);
    }
  }

  return (
    <Panel title="Links">
      {project.links.length > 0 && (
        <ul className="divide-y divide-white/[0.05]">
          {project.links.map((link) => (
            <li key={link.id} className="group flex items-center gap-3 px-5 py-3 sm:px-6">
              <a href={link.url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-sm text-white/85 hover:text-ember">
                {link.label} <span className="text-white/35">↗</span>
              </a>
              <span className="hidden max-w-[45%] truncate text-[11px] text-white/35 sm:block">{link.url.replace(/^https?:\/\//, "")}</span>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => void onSave(project.links.filter((item) => item.id !== link.id))}
                className="text-xs text-white/30 opacity-0 transition hover:text-red-300 focus:opacity-100 group-hover:opacity-100"
                aria-label={`Remove ${link.label}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={add} className={clsx("grid gap-2 p-5 sm:grid-cols-[8rem_1fr_auto] sm:p-6", project.links.length > 0 && "border-t border-white/[0.06]")}>
        <label htmlFor="link-label" className="sr-only">Label</label>
        <input id="link-label" value={label} onChange={(event) => setLabel(event.target.value)} placeholder="Repo, Figma…" className={inputClass} />
        <label htmlFor="link-url" className="sr-only">Address</label>
        <input id="link-url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" className={inputClass} />
        <button type="submit" disabled={busy !== null || !url.trim()} className={buttonClass.secondary}>
          Add
        </button>
      </form>
    </Panel>
  );
}

function TimelinePanel({
  project,
  busy,
  onAdd,
  onRemove,
}: {
  project: ProjectView;
  busy: string | null;
  onAdd: (note: string) => Promise<boolean>;
  onRemove: (id: string) => Promise<boolean>;
}) {
  const [note, setNote] = useState("");

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!note.trim()) return;
    const typed = note;
    setNote("");
    if (!(await onAdd(typed.trim()))) setNote(typed);
  }

  return (
    <Panel title="Timeline">
      <form onSubmit={add} className="border-b border-white/[0.06] p-5 sm:p-6">
        <label htmlFor="project-note" className="sr-only">Add a note</label>
        <textarea
          id="project-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          placeholder="Log a call, a decision, feedback from the client…"
          className={`${inputClass} resize-y leading-6`}
        />
        <div className="mt-2 flex justify-end">
          <button type="submit" disabled={busy !== null || !note.trim()} className={buttonClass.secondary}>
            {busy === "note" ? "Saving…" : "Add note"}
          </button>
        </div>
      </form>
      <ol className="space-y-0 p-5 sm:p-6">
        {project.notes.map((entry, index) => (
          <li key={entry.id} className="group relative grid grid-cols-[1.25rem_1fr] gap-3 pb-5 last:pb-0">
            {index < project.notes.length - 1 && <span aria-hidden="true" className="absolute left-[0.6rem] top-5 h-[calc(100%-0.75rem)] w-px bg-white/[0.07]" />}
            <span aria-hidden="true" className={clsx("mt-1.5 h-2.5 w-2.5 justify-self-center rounded-full", entry.kind === "system" ? "bg-white/20" : "bg-ember")} />
            <div className="min-w-0">
              <p className={clsx("whitespace-pre-wrap text-sm leading-6", entry.kind === "system" ? "text-white/50" : "text-white/85")}>{entry.body}</p>
              <p className="mt-0.5 flex items-center gap-2 text-[11px] text-white/35">
                <time dateTime={entry.createdAt} title={fullDateTime(entry.createdAt)} suppressHydrationWarning>
                  {timeAgo(entry.createdAt)}
                </time>
                {entry.author && <span>· {entry.author}</span>}
                {entry.kind === "note" && (
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => window.confirm("Remove this note?") && void onRemove(entry.id)}
                    className="opacity-0 transition hover:text-red-300 focus:opacity-100 group-hover:opacity-100"
                  >
                    Remove
                  </button>
                )}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

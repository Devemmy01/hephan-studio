"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type DragEvent } from "react";
import { Pill, STAGE_TONES, compactMoney, shortDate, timeAgo } from "@/components/admin/ui";
import type { ProjectView } from "@/lib/studio";
import { OPEN_STAGES, PROJECT_STAGES, kindLabel, type ProjectStage } from "@/lib/studio-constants";

type BoardProject = Pick<
  ProjectView,
  "id" | "title" | "kind" | "stage" | "priority" | "client" | "valueCents" | "paidCents" | "currency" | "dueDate" | "milestones" | "updatedAt" | "tags"
>;

/* Five columns fit a laptop screen; delivered and maintenance share the last. */
const COLUMNS: { id: string; label: string; stages: ProjectStage[]; dropTo: ProjectStage; tone: ProjectStage }[] = [
  { id: "lead", label: "Lead", stages: ["lead"], dropTo: "lead", tone: "lead" },
  { id: "proposal", label: "Proposal", stages: ["proposal"], dropTo: "proposal", tone: "proposal" },
  { id: "active", label: "In progress", stages: ["active"], dropTo: "active", tone: "active" },
  { id: "review", label: "Client review", stages: ["review"], dropTo: "review", tone: "review" },
  { id: "live", label: "Delivered & support", stages: ["delivered", "maintenance"], dropTo: "delivered", tone: "delivered" },
];
const BOARD_STAGES: ProjectStage[] = COLUMNS.flatMap((column) => column.stages);

function overdue(project: BoardProject) {
  return Boolean(project.dueDate && new Date(project.dueDate).getTime() < Date.now() && OPEN_STAGES.includes(project.stage));
}

function useStageMover(initial: BoardProject[]) {
  const router = useRouter();
  const [projects, setProjects] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => setProjects(initial), [initial]);

  async function move(id: string, stage: ProjectStage) {
    const before = projects;
    const current = before.find((project) => project.id === id);
    if (!current || current.stage === stage) return;
    setError(null);
    setProjects((list) => list.map((project) => (project.id === id ? { ...project, stage } : project)));
    try {
      const response = await fetch(`/api/admin/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage }),
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(payload?.error ?? "The stage couldn't be changed.");
      router.refresh();
    } catch (caught) {
      setProjects(before);
      setError(caught instanceof Error ? caught.message : "The stage couldn't be changed.");
    }
  }

  return { projects, move, error };
}

function StageSelect({
  value,
  onChange,
  label,
  className,
}: {
  value: ProjectStage;
  onChange: (stage: ProjectStage) => void;
  label: string;
  className?: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value as ProjectStage)}
      onClick={(event) => event.stopPropagation()}
      className={clsx(
        "h-8 rounded-lg border border-white/[0.08] bg-forge px-2 text-[11px] font-semibold text-white/75 outline-none transition hover:border-white/20 focus:border-ember/60",
        className ?? "w-full",
      )}
    >
      {PROJECT_STAGES.map((stage) => (
        <option key={stage.id} value={stage.id}>
          {stage.label}
        </option>
      ))}
    </select>
  );
}

function ProjectCard({ project, onMove }: { project: BoardProject; onMove: (stage: ProjectStage) => void }) {
  const done = project.milestones.filter((milestone) => milestone.done).length;
  const late = overdue(project);
  return (
    <article
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/project-id", project.id);
        event.dataTransfer.effectAllowed = "move";
      }}
      className="group cursor-grab rounded-xl border border-white/[0.08] bg-coal p-4 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset] transition hover:border-white/[0.18] active:cursor-grabbing"
    >
      <Link href={`/admin/projects/${project.id}`} className="block text-sm font-semibold leading-5 text-white hover:text-ember">
        {project.priority === "high" && <span className="mr-1.5 inline-block h-1.5 w-1.5 -translate-y-0.5 rounded-full bg-ember" title="High priority" />}
        {project.title}
      </Link>
      <p className="mt-1 truncate text-xs text-white/50">{project.client.company || project.client.name || "No client yet"}</p>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {project.valueCents ? (
          <span className="mr-1 text-xs font-semibold tabular-nums text-white/85">{compactMoney(project.valueCents, project.currency)}</span>
        ) : null}
        <Pill>{kindLabel(project.kind)}</Pill>
        {project.stage === "maintenance" && <Pill tone="signal">Support</Pill>}
        {project.milestones.length > 0 && (
          <Pill tone={done === project.milestones.length ? "signal" : "neutral"}>
            {done}/{project.milestones.length} done
          </Pill>
        )}
      </div>
      <div className="mt-3 space-y-2 border-t border-white/[0.06] pt-3">
        <p className={clsx("text-[11px]", late ? "font-semibold text-red-300" : "text-white/45")} suppressHydrationWarning>
          {project.dueDate ? `${late ? "Overdue · " : "Due "}${shortDate(project.dueDate)}` : `Updated ${timeAgo(project.updatedAt)}`}
        </p>
        <StageSelect value={project.stage} onChange={onMove} label={`Stage for ${project.title}`} />
      </div>
    </article>
  );
}

export function ProjectBoard({ projects: initial }: { projects: BoardProject[] }) {
  const { projects, move, error } = useStageMover(initial);
  const [over, setOver] = useState<string | null>(null);
  const parked = projects.filter((project) => !BOARD_STAGES.includes(project.stage));

  function drop(stage: ProjectStage) {
    return (event: DragEvent) => {
      event.preventDefault();
      setOver(null);
      const id = event.dataTransfer.getData("text/project-id");
      if (id) void move(id, stage);
    };
  }

  return (
    <div className="space-y-6">
      {error && (
        <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}
      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:-mx-7 sm:px-7 xl:mx-0 xl:px-0">
        <div className="grid min-w-[1000px] grid-cols-5 gap-3">
          {COLUMNS.map((column) => {
            const items = projects.filter((project) => column.stages.includes(project.stage));
            const total = items.reduce<Record<string, number>>((sum, project) => {
              if (project.valueCents) sum[project.currency] = (sum[project.currency] ?? 0) + project.valueCents;
              return sum;
            }, {});
            return (
              <section
                key={column.id}
                aria-label={column.label}
                onDragOver={(event) => {
                  event.preventDefault();
                  setOver(column.id);
                }}
                onDragLeave={() => setOver((current) => (current === column.id ? null : current))}
                onDrop={drop(column.dropTo)}
                className={clsx(
                  "flex min-h-[340px] flex-col rounded-2xl border p-2.5 transition",
                  over === column.id ? "border-ember/50 bg-ember/[0.05]" : "border-white/[0.06] bg-white/[0.015]",
                )}
              >
                <header className="px-1.5 pb-3 pt-1">
                  <div className="flex items-center gap-2">
                    <Pill tone={STAGE_TONES[column.tone]}>{column.label}</Pill>
                    <span className="text-xs tabular-nums text-white/45">{items.length}</span>
                  </div>
                  {Object.keys(total).length > 0 && (
                    <p className="mt-1.5 text-[11px] tabular-nums text-white/45">
                      {Object.entries(total)
                        .map(([currency, cents]) => compactMoney(cents, currency))
                        .join(" · ")}
                    </p>
                  )}
                </header>
                <div className="flex-1 space-y-2.5">
                  {items.map((project) => (
                    <ProjectCard key={project.id} project={project} onMove={(next) => void move(project.id, next)} />
                  ))}
                  {items.length === 0 && (
                    <p className="rounded-xl border border-dashed border-white/[0.08] px-3 py-6 text-center text-[11px] text-white/35">
                      Drop a project here
                    </p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      {parked.length > 0 && (
        <details className="rounded-2xl border border-white/[0.07] bg-white/[0.02]">
          <summary className="cursor-pointer list-none px-5 py-4 text-sm font-semibold text-white/80 [&::-webkit-details-marker]:hidden">
            Paused and lost <span className="ml-1 text-white/40">({parked.length})</span>
          </summary>
          <ul className="divide-y divide-white/[0.06] border-t border-white/[0.07]">
            {parked.map((project) => (
              <li key={project.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <Link href={`/admin/projects/${project.id}`} className="min-w-0 text-sm text-white hover:text-ember">
                  {project.title}
                  <span className="ml-2 text-xs text-white/45">{project.client.company || project.client.name}</span>
                </Link>
                <StageSelect value={project.stage} onChange={(next) => void move(project.id, next)} label={`Stage for ${project.title}`} className="w-40" />
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

export function ProjectTable({ projects: initial }: { projects: BoardProject[] }) {
  const { projects, move, error } = useStageMover(initial);
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02]">
      {error && <p role="alert" className="border-b border-red-500/20 bg-red-500/10 px-5 py-3 text-sm text-red-300">{error}</p>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead>
            <tr className="border-b border-white/[0.07] font-mono text-[10px] uppercase tracking-[0.1em] text-white/45">
              <th className="px-5 py-3 font-normal">Project</th>
              <th className="px-3 py-3 font-normal">Type</th>
              <th className="px-3 py-3 font-normal">Stage</th>
              <th className="px-3 py-3 text-right font-normal">Value</th>
              <th className="px-3 py-3 text-right font-normal">Paid</th>
              <th className="px-3 py-3 font-normal">Due</th>
              <th className="px-5 py-3 text-right font-normal">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {projects.map((project) => {
              const late = overdue(project);
              return (
                <tr key={project.id} className="transition hover:bg-white/[0.02]">
                  <td className="px-5 py-3">
                    <Link href={`/admin/projects/${project.id}`} className="font-semibold text-white hover:text-ember">
                      {project.priority === "high" && <span className="mr-1.5 inline-block h-1.5 w-1.5 -translate-y-0.5 rounded-full bg-ember" title="High priority" />}
                      {project.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-white/45">{project.client.company || project.client.name || "No client yet"}</p>
                  </td>
                  <td className="px-3 py-3 text-xs text-white/65">{kindLabel(project.kind)}</td>
                  <td className="px-3 py-3">
                    <StageSelect value={project.stage} onChange={(next) => void move(project.id, next)} label={`Stage for ${project.title}`} className="w-36" />
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-white/85">
                    {project.valueCents ? compactMoney(project.valueCents, project.currency) : "—"}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-white/60">
                    {project.paidCents ? compactMoney(project.paidCents, project.currency) : "—"}
                  </td>
                  <td className={clsx("px-3 py-3 text-xs", late ? "font-semibold text-red-300" : "text-white/60")}>
                    {project.dueDate ? `${late ? "Overdue · " : ""}${shortDate(project.dueDate, true)}` : "—"}
                  </td>
                  <td className="px-5 py-3 text-right text-xs text-white/45" suppressHydrationWarning>
                    {timeAgo(project.updatedAt)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

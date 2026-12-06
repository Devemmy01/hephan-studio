import type { Metadata } from "next";
import Link from "next/link";
import clsx from "clsx";
import { ProjectBoard, ProjectTable } from "@/components/admin/studio/ProjectBoard";
import { EmptyState, MoneyList, PageHeader, Stat, buttonClass, inputClass } from "@/components/admin/ui";
import connectDB from "@/lib/mongodb";
import { getStudioSummary, serializeProject } from "@/lib/studio";
import { PROJECT_KINDS } from "@/lib/studio-constants";
import Project from "@/models/Project";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Projects | Admin" };

type SearchParams = { view?: string; kind?: string; q?: string };

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const view = params.view === "list" ? "list" : "board";
  const kind = PROJECT_KINDS.some((item) => item.id === params.kind) ? params.kind : undefined;
  const q = (params.q ?? "").trim().slice(0, 80);

  await connectDB();
  const filter: Record<string, unknown> = {};
  if (kind) filter.kind = kind;
  if (q) {
    const pattern = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    filter.$or = [{ title: pattern }, { "client.name": pattern }, { "client.company": pattern }, { "client.email": pattern }, { tags: pattern }];
  }
  const [summary, docs] = await Promise.all([
    getStudioSummary(),
    Project.find(filter).select("-notes").sort({ updatedAt: -1 }).limit(500).lean(),
  ]);
  const projects = docs.map((doc) => serializeProject({ ...doc, notes: [] }));
  // High priority first within each column, then most recently touched.
  const rank = { high: 0, normal: 1, low: 2 } as const;
  projects.sort((a, b) => rank[a.priority] - rank[b.priority] || b.updatedAt.localeCompare(a.updatedAt));

  const link = (overrides: Partial<SearchParams>) => {
    const merged = { view, kind, q, ...overrides };
    const search = new URLSearchParams();
    if (merged.view === "list") search.set("view", "list");
    if (merged.kind) search.set("kind", merged.kind);
    if (merged.q) search.set("q", merged.q);
    const text = search.toString();
    return `/admin/projects${text ? `?${text}` : ""}`;
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Studio"
        title="Projects"
        description="Client builds, collaborations and partnerships, from first conversation to launch and support. Drag a card to change its stage."
        actions={
          <Link href="/admin/projects/new" className={buttonClass.primary}>
            New project
          </Link>
        }
      />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Pipeline">
        <Stat label="Open leads" value={summary.leads} detail={<>Pipeline: <MoneyList rows={summary.pipeline} empty="no values yet" /></>} />
        <Stat label="In delivery" value={summary.working} detail={`${summary.openMilestones} open milestones · ${summary.dueSoon} due this week`} />
        <Stat
          label="Contracted"
          value={<MoneyList rows={summary.contracted} empty="—" />}
          detail={<>Outstanding: <MoneyList rows={summary.outstanding} empty="nothing" /></>}
        />
        <Stat
          label="Overdue"
          value={summary.overdue.length}
          tone={summary.overdue.length ? "alert" : "default"}
          detail={summary.overdue.length ? summary.overdue.slice(0, 2).map((item) => item.title).join(", ") : "Everything is on time"}
        />
      </section>

      <section className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Project type" className="flex flex-wrap gap-1.5">
          {[{ id: undefined, label: "All types" }, ...PROJECT_KINDS].map((item) => (
            <Link
              key={item.label}
              href={link({ kind: item.id })}
              aria-current={kind === item.id ? "page" : undefined}
              className={clsx(
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                kind === item.id ? "border-white/20 bg-white/[0.08] text-white" : "border-white/[0.07] text-white/55 hover:text-white",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <form action="/admin/projects" className="w-full lg:w-64">
            {view === "list" && <input type="hidden" name="view" value="list" />}
            {kind && <input type="hidden" name="kind" value={kind} />}
            <label htmlFor="project-search" className="sr-only">Search projects</label>
            <input id="project-search" name="q" defaultValue={q} placeholder="Search projects or clients" className={clsx(inputClass, "h-9 py-0")} />
          </form>
          <div className="flex shrink-0 rounded-full border border-white/[0.08] p-0.5" role="group" aria-label="View">
            {(["board", "list"] as const).map((option) => (
              <Link
                key={option}
                href={link({ view: option })}
                aria-current={view === option ? "page" : undefined}
                className={clsx(
                  "rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition",
                  view === option ? "bg-white/[0.1] text-white" : "text-white/50 hover:text-white",
                )}
              >
                {option}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02]">
          <EmptyState
            message={
              q || kind
                ? "No projects match this filter."
                : "No projects yet. Add one, or convert a website inquiry into a project from Inquiries."
            }
            action={
              <div className="flex gap-2">
                <Link href="/admin/projects/new" className={buttonClass.primary}>New project</Link>
                <Link href="/admin/inquiries" className={buttonClass.secondary}>Open inquiries</Link>
              </div>
            }
          />
        </div>
      ) : view === "list" ? (
        <ProjectTable projects={projects} />
      ) : (
        <ProjectBoard projects={projects} />
      )}
    </div>
  );
}

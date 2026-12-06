import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import ProjectWorkspace from "@/components/admin/studio/ProjectWorkspace";
import connectDB from "@/lib/mongodb";
import { listStack } from "@/lib/stack";
import { serializeProject } from "@/lib/studio";
import Project from "@/models/Project";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

async function load(id: string) {
  if (!isValidObjectId(id)) return null;
  await connectDB();
  const project = await Project.findById(id).lean();
  return project ? serializeProject(project) : null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const project = await load((await params).id);
  return { title: `${project?.title ?? "Project"} | Admin` };
}

export default async function ProjectPage({ params }: Params) {
  const project = await load((await params).id);
  if (!project) notFound();
  // Everything still in use, plus anything already linked here (even if retired).
  const stack = await listStack({ $or: [{ status: { $ne: "retired" } }, { projectIds: project.id }] }).catch((error) => {
    console.error("[admin project] stack", error);
    return [];
  });
  return <ProjectWorkspace initial={project} stack={stack} />;
}

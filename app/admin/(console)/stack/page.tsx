import type { Metadata } from "next";
import Link from "next/link";
import { isValidObjectId } from "mongoose";
import StackRegistry, { type StackView } from "@/components/admin/stack/StackRegistry";
import { PageHeader, buttonClass } from "@/components/admin/ui";
import connectDB from "@/lib/mongodb";
import { listProducts } from "@/lib/products";
import { listStack } from "@/lib/stack";
import { EMPTY_STACK_FORM, type StackFormValues } from "@/lib/stack-constants";
import { stageLabel } from "@/lib/studio-constants";
import Project from "@/models/Project";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Stack & services | Admin" };

const VIEWS: StackView[] = ["all", "services", "technologies", "client", "renewals", "incomplete"];

type SearchParams = { view?: string; product?: string; project?: string; new?: string };

export default async function StackPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  await connectDB();
  const [items, products, projects] = await Promise.all([
    listStack(),
    listProducts(),
    Project.find().select("title stage client.company").sort({ updatedAt: -1 }).limit(300).lean(),
  ]);

  const productOptions = products.map((product) => ({ id: product.id, label: product.name }));
  const projectOptions = projects.map((project) => ({
    id: project._id.toString(),
    label: project.title,
    detail: [project.client?.company, stageLabel(project.stage)].filter(Boolean).join(" · "),
  }));

  // ?product= takes a product key ("academy") or id; ?project= takes an id.
  const product = products.find((entry) => entry.key === params.product || entry.id === params.product);
  const project = params.project && isValidObjectId(params.project) ? projectOptions.find((entry) => entry.id === params.project) : undefined;
  const usedBy = project ? `project:${project.id}` : product ? `product:${product.id}` : "";

  // "Add new" from a project page opens the form already linked to it.
  let prefill: StackFormValues | null = null;
  if (params.new === "1") {
    prefill = {
      ...EMPTY_STACK_FORM,
      ...(project ? { ownership: "client" as const, projectIds: [project.id] } : {}),
      ...(product ? { productIds: [product.id] } : {}),
    };
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Operations"
        title="Stack & services"
        description="Every technology Hephan builds with and every third-party account it pays for or manages, for its own products and for clients. Where each lives, what it costs, and when it renews."
        actions={
          <>
            {project && (
              <Link href={`/admin/projects/${project.id}`} className={buttonClass.secondary}>
                ← {project.label}
              </Link>
            )}
            <Link href="/admin/system" className={buttonClass.secondary}>
              System health
            </Link>
          </>
        }
      />
      <StackRegistry
        items={items}
        products={productOptions}
        projects={projectOptions}
        initialView={VIEWS.includes(params.view as StackView) ? (params.view as StackView) : "all"}
        initialUsedBy={usedBy}
        prefill={prefill}
        returnTo={prefill && project ? `/admin/projects/${project.id}` : null}
      />
    </div>
  );
}

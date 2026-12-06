import type { Metadata } from "next";
import Link from "next/link";
import { isValidObjectId } from "mongoose";
import ProjectForm from "@/components/admin/studio/ProjectForm";
import { PageHeader, Panel } from "@/components/admin/ui";
import connectDB from "@/lib/mongodb";
import {
  EMPTY_PROJECT,
  kindFromTopic,
  kindLabel,
  parseInquiryMessage,
  type ProjectFormValues,
} from "@/lib/studio-constants";
import Contact from "@/models/Contact";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "New project | Admin" };

export default async function NewProjectPage({ searchParams }: { searchParams: Promise<{ inquiry?: string }> }) {
  const { inquiry: inquiryId } = await searchParams;
  let initial: ProjectFormValues = EMPTY_PROJECT;
  let source: { name: string; createdAt: Date } | null = null;

  if (inquiryId && isValidObjectId(inquiryId)) {
    await connectDB();
    const inquiry = await Contact.findById(inquiryId).lean();
    if (inquiry) {
      const parsed = parseInquiryMessage(inquiry.message);
      const kind = kindFromTopic(parsed.topic);
      const who = parsed.company || inquiry.name;
      initial = {
        ...EMPTY_PROJECT,
        title: `${who} ${kind === "other" ? "project" : kindLabel(kind).toLowerCase()}`,
        kind,
        client: { name: inquiry.name, email: inquiry.email, company: parsed.company ?? "", phone: "" },
        summary: parsed.body,
      };
      source = { name: inquiry.name, createdAt: inquiry.createdAt };
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={
          <Link href="/admin/projects" className="transition hover:text-white">
            ← Projects
          </Link>
        }
        title="New project"
        description={
          source
            ? `From ${source.name}'s inquiry on ${new Date(source.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}. Saving marks the inquiry as converted.`
            : "A client build, collaboration, partnership or investment conversation."
        }
      />
      <div className="max-w-3xl">
        <Panel title="Details">
          <div className="p-5 sm:p-7">
            <ProjectForm mode="create" initial={initial} inquiryId={source ? inquiryId : undefined} />
          </div>
        </Panel>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { buttonClass } from "@/components/admin/ui";
import type { InquiryStatus } from "@/lib/studio-constants";

export default function InquiryActions({
  id,
  name,
  email,
  status,
  projectId,
}: {
  id: string;
  name: string;
  email: string;
  status: InquiryStatus;
  projectId: string | null;
}) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function send(method: "PATCH" | "DELETE", next?: InquiryStatus) {
    if (method === "DELETE" && !window.confirm(`Delete the inquiry from ${name}? This cannot be undone.`)) return;
    setPending(next ?? "delete");
    setError(null);
    try {
      const response = await fetch(`/api/admin/inquiries/${id}`, {
        method,
        headers: method === "PATCH" ? { "Content-Type": "application/json" } : undefined,
        body: method === "PATCH" ? JSON.stringify({ status: next }) : undefined,
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(payload?.error ?? "That didn't work.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "That didn't work.");
    } finally {
      setPending(null);
    }
  }

  const reply = `mailto:${email}?subject=${encodeURIComponent("Re: Your message to Hephan")}`;

  return (
    <div className="flex flex-col items-stretch gap-2 sm:items-end">
      <div className="flex flex-wrap gap-1.5 sm:justify-end">
        {status === "converted" && projectId ? (
          <Link href={`/admin/projects/${projectId}`} className={`${buttonClass.secondary} h-9 text-xs`}>
            Open project →
          </Link>
        ) : (
          <Link href={`/admin/projects/new?inquiry=${id}`} className={`${buttonClass.primary} h-9 px-4 text-xs`}>
            Convert to project
          </Link>
        )}
        <a
          href={reply}
          onClick={() => {
            if (status === "new") void send("PATCH", "replied");
          }}
          className={`${buttonClass.secondary} h-9 text-xs`}
        >
          Reply
        </a>
      </div>
      <div className="flex flex-wrap gap-1 sm:justify-end">
        {status === "new" && (
          <button type="button" disabled={pending !== null} onClick={() => void send("PATCH", "replied")} className={buttonClass.quiet}>
            {pending === "replied" ? "Saving…" : "Mark replied"}
          </button>
        )}
        {status !== "archived" && status !== "converted" && (
          <button type="button" disabled={pending !== null} onClick={() => void send("PATCH", "archived")} className={buttonClass.quiet}>
            {pending === "archived" ? "Saving…" : "Archive"}
          </button>
        )}
        {(status === "archived" || status === "replied") && (
          <button type="button" disabled={pending !== null} onClick={() => void send("PATCH", "new")} className={buttonClass.quiet}>
            {pending === "new" ? "Saving…" : "Move to new"}
          </button>
        )}
        <button type="button" disabled={pending !== null} onClick={() => void send("DELETE")} className={`${buttonClass.quiet} hover:text-red-300`}>
          {pending === "delete" ? "Deleting…" : "Delete"}
        </button>
      </div>
      {error && <p role="alert" className="text-xs text-red-300">{error}</p>}
    </div>
  );
}

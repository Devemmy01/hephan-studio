"use client";

import { useEffect, useState, type FormEvent } from "react";
import clsx from "clsx";
import { ArrowIcon, Button } from "@/components/ui/Button";

const TOPICS = [
  { id: "product", label: "New product" },
  { id: "website", label: "Website" },
  { id: "webapp", label: "Web app" },
  { id: "mobile", label: "Mobile app" },
  { id: "partnership", label: "Partnership or investment" },
  { id: "other", label: "Something else" },
] as const;

type TopicId = (typeof TOPICS)[number]["id"];

const NEXT_STEPS = [
  ["We read every message", "A person on the team reads it, not a sales sequence."],
  ["We reply with a next step", "A question, a call, or a straight answer if we're not the right fit."],
  ["If it's a fit, we write a spec", "What it must do, what it can skip, and what it takes."],
];

const field =
  "w-full rounded-control border border-border bg-bg px-4 py-3.5 text-body text-fg placeholder:text-muted outline-none transition-[border-color,box-shadow] duration-200 focus:border-ember focus:shadow-[0_0_0_4px_rgba(255,75,31,0.12)] disabled:cursor-not-allowed disabled:opacity-60";

export default function ContactForm() {
  const [topic, setTopic] = useState<TopicId>("product");
  const [formData, setFormData] = useState({ name: "", email: "", company: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [responseMessage, setResponseMessage] = useState("");

  // Links like /contact?topic=partnership preselect a topic.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("topic");
    if (wanted && TOPICS.some((t) => t.id === wanted)) setTopic(wanted as TopicId);
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (formData.message.trim().length < 10) {
      setStatus("error");
      setResponseMessage("Tell us a little more: at least a sentence about what you need.");
      return;
    }
    setStatus("loading");

    const topicLabel = TOPICS.find((t) => t.id === topic)?.label ?? "General";
    const message = [
      `Topic: ${topicLabel}`,
      formData.company.trim() ? `Company: ${formData.company.trim()}` : "",
      "",
      formData.message.trim(),
    ]
      .filter((line, i) => line !== "" || i === 2)
      .join("\n");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: formData.name, email: formData.email, message }),
      });
      const data = await res.json();

      if (data.success) {
        setStatus("success");
        setResponseMessage(data.message);
        setFormData({ name: "", email: "", company: "", message: "" });
      } else {
        setStatus("error");
        setResponseMessage(data.error ?? "Something went wrong.");
      }
    } catch {
      setStatus("error");
      setResponseMessage("Failed to send. Please try again.");
    }
  }

  return (
    <section className="py-16 md:py-24">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-4 md:px-8 lg:grid-cols-[1fr_380px] lg:gap-16">
        <div className="mk-card rounded-stage p-6 sm:p-10 lg:p-12">
          {status === "success" ? (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ember/10">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12l5 5 9-9" stroke="#FF4B1F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h2 className="mt-6 font-display text-h3 font-semibold tracking-display text-fg">Message sent</h2>
              <p className="mx-auto mt-3 max-w-md text-body text-muted">{responseMessage}</p>
              <Button variant="secondary" className="mt-8" onClick={() => setStatus("idle")}>
                Send another
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-8" noValidate>
              <fieldset>
                <legend className="eyebrow mb-4">What is it about?</legend>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={topic === t.id}
                      onClick={() => setTopic(t.id)}
                      className={clsx(
                        "rounded-full border px-4 py-2 text-body-sm font-medium transition-colors duration-200",
                        topic === t.id
                          ? "border-fg bg-fg text-bg"
                          : "border-border text-muted hover:border-muted hover:text-fg",
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-2 block text-body-sm font-medium text-fg">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    autoComplete="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Jane Smith"
                    required
                    disabled={status === "loading"}
                    className={field}
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="mb-2 block text-body-sm font-medium text-fg">
                    Work email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="jane@company.com"
                    required
                    disabled={status === "loading"}
                    className={field}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-company" className="mb-2 block text-body-sm font-medium text-fg">
                  Company <span className="font-normal text-muted">(optional)</span>
                </label>
                <input
                  id="contact-company"
                  type="text"
                  autoComplete="organization"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  placeholder="Company or project name"
                  disabled={status === "loading"}
                  className={field}
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="mb-2 block text-body-sm font-medium text-fg">
                  What are you building?
                </label>
                <textarea
                  id="contact-message"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="What it should do, who it's for, and where it feels stuck."
                  required
                  rows={6}
                  disabled={status === "loading"}
                  className={clsx(field, "min-h-40 resize-y")}
                />
              </div>

              {status === "error" && (
                <p role="alert" className="rounded-control border border-red-500/25 bg-red-500/10 px-4 py-3 text-body-sm text-red-500">
                  {responseMessage}
                </p>
              )}

              <div className="flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-body-sm text-muted">
                  Prefer email?{" "}
                  <a href="mailto:hello@hephanstudio.com" className="font-medium text-fg underline underline-offset-4">
                    hello@hephanstudio.com
                  </a>
                </p>
                <Button type="submit" size="lg" disabled={status === "loading"} className="disabled:cursor-not-allowed disabled:opacity-60">
                  {status === "loading" ? "Sending..." : "Send message"}
                  {status !== "loading" && <ArrowIcon />}
                </Button>
              </div>
            </form>
          )}
        </div>

        <aside aria-label="What happens next" className="space-y-4">
          <div className="relative overflow-hidden rounded-card border border-white/10 bg-forge p-7 text-ash">
            <div aria-hidden="true" className="mk-grid-dark absolute inset-0 opacity-50" />
            <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(255,75,31,0.3),transparent)]" />
            <p className="relative font-mono text-label uppercase text-steel">What happens next</p>
            <ol className="relative mt-6 space-y-6">
              {NEXT_STEPS.map(([title, body], i) => (
                <li key={title} className="grid grid-cols-[2rem_1fr] gap-3">
                  <span className="font-mono text-label text-ember">0{i + 1}</span>
                  <div>
                    <p className="font-semibold text-ash">{title}</p>
                    <p className="mt-1 text-body-sm text-steel">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="mk-card rounded-card p-7">
            <p className="eyebrow">We work on</p>
            <ul className="mt-5 space-y-2.5">
              {["Websites", "Web apps and internal tools", "Mobile apps", "Back ends and APIs", "AI features that earn their place"].map((item) => (
                <li key={item} className="flex items-center gap-3 text-body-sm text-fg">
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-ember" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}

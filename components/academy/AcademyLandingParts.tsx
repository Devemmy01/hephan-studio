import type { ReactNode } from "react";
import Reveal from "@/components/Reveal";
import { LanguageLogo } from "@/components/academy/LanguageLogo";
import AstraMascot from "@/components/academy/AstraMascot";
import { ACADEMY_TUTOR_NAME, academyLanguages } from "@/lib/academy";

const catalogPreview = academyLanguages.slice(0, 5);
const currentModuleLessons = [
  { label: "The if Statement", status: "Done" },
  { label: "elif and else", status: "12 min" },
  { label: "Logical Operators", status: "10 min" },
];

export function CourseStudioPreview() {
  return (
    <div className="relative rounded-[2.25rem] border border-black/10 bg-white/70 p-3 shadow-[0_45px_140px_rgba(51,35,79,0.16)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.045] dark:shadow-[0_45px_140px_rgba(0,0,0,0.45)] md:p-5">
      <div className="overflow-hidden rounded-[1.65rem] border border-black/10 bg-[#faf9f7] dark:border-white/10 dark:bg-[#0b0b0f]">
        <div className="flex items-center justify-between border-b border-black/10 px-5 py-4 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white">
              <LanguageLogo language="python" className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Python Fundamentals</p>
              <p className="text-[10px] text-[var(--text-tertiary)]">
                Beginner track · Free
              </p>
            </div>
          </div>
          
        </div>
        <div className="grid md:grid-cols-[0.38fr_0.62fr]">
          <div className="border-b border-black/10 p-4 dark:border-white/10 md:border-b-0 md:border-r">
            <p className="px-2 text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--text-tertiary)]">
              Course catalog
            </p>
            <div className="mt-3 space-y-1">
              {catalogPreview.map((language, index) => (
                <div
                  key={language.id}
                  className={`flex items-center justify-between rounded-xl px-3 py-3 text-xs ${index === 0 ? "bg-fg font-semibold text-bg" : "text-[var(--text-secondary)]"}`}
                >
                  <span className="flex items-center gap-2">
                    <LanguageLogo
                      language={language.id}
                      className="h-4 w-4 shrink-0"
                    />
                    {language.label}
                  </span>
                  {!language.available && (
                    <span
                      className={`text-[9px] font-bold uppercase tracking-widest ${index === 0 ? "text-white/70" : "text-[var(--text-tertiary)]"}`}
                    >
                      Soon
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="p-5 md:p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted">
                  Current module
                </p>
                <p className="mt-2 text-xl font-semibold">Making Decisions</p>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-full border-[5px] border-ember text-xs font-bold">
                42%
              </div>
            </div>
            <div className="mt-6 space-y-3">
              {currentModuleLessons.map((lesson, index) => (
                <div
                  key={lesson.label}
                  className="flex items-center justify-between rounded-xl border border-black/10 p-3 dark:border-white/10"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] ${index === 0 ? "bg-emerald-500 text-white" : "bg-black/5 text-[var(--text-tertiary)] dark:bg-white/10"}`}
                    >
                      {index === 0 ? "✓" : index + 1}
                    </span>
                    <span className="text-xs font-medium">{lesson.label}</span>
                  </div>
                  <span className="text-[10px] text-[var(--text-tertiary)]">
                    {lesson.status}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-xl bg-surface-2 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                {ACADEMY_TUTOR_NAME}
              </p>
              <p className="mt-2 text-xs leading-5 text-[var(--text-secondary)]">
                Ask anything about this lesson. I’ll explain it using the course
                context.
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-5 -left-5 hidden items-center gap-2 rounded-2xl border border-black/10 bg-white p-4 shadow-xl dark:border-white/10 dark:bg-[#15151b] sm:flex">
        <span className="text-2xl" aria-hidden="true">
          🔥
        </span>
        <div>
          <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
            Streak
          </p>
          <p className="text-xl font-semibold">7 days</p>
        </div>
      </div>
    </div>
  );
}

const codeLines: Array<Array<[string, string]>> = [
  [["c", "# what grade is 84?"]],
  [["n", "score"], ["p", " = "], ["v", "84"]],
  [["p", ""]],
  [["k", "if"], ["n", " score "], ["p", ">= "], ["v", "90"], ["p", ":"]],
  [["p", "    "], ["f", "print"], ["p", "("], ["s", '"Grade: A"'], ["p", ")"]],
  [["k", "elif"], ["n", " score "], ["p", ">= "], ["v", "80"], ["p", ":"]],
  [["p", "    "], ["f", "print"], ["p", "("], ["s", '"Grade: B"'], ["p", ")"]],
];

const tokenClass: Record<string, string> = {
  c: "text-[#6f7782] italic",
  n: "text-[#e7e1d6]",
  p: "text-[#a9a49b]",
  v: "text-[#ffb03b]",
  k: "text-[#ff6a43]",
  f: "text-[#7fdcf0]",
  s: "text-[#4fd8c4]",
};

/** The Academy hero visual: a lesson workbench with live-feeling progress. */
export function AcademyHeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[640px] pb-2 pt-4 sm:pb-14 sm:pt-10">
      <div
        aria-hidden="true"
        className="ambient-glow pointer-events-none absolute -inset-10 rounded-full bg-[radial-gradient(circle_at_60%_40%,rgba(255,75,31,0.28),transparent_62%)] blur-2xl"
      />
      {/* stacked cards behind for depth */}
      <div
        aria-hidden="true"
        className="absolute inset-x-8 top-3 hidden h-full rounded-[2rem] border border-[var(--border-primary)] bg-[var(--bg-secondary)] opacity-70 sm:block sm:inset-x-10"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-4 top-6 hidden h-full rounded-[2rem] border border-[var(--border-primary)] bg-surface opacity-80 sm:block sm:inset-x-5"
      />

      <div className="relative overflow-hidden rounded-[1.9rem] border border-white/10 bg-[#100f0e] text-[#f2ede5] shadow-[0_50px_120px_rgba(16,15,14,0.45)]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div className="flex items-center gap-2" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </div>
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-[#a9a49b]">
            <LanguageLogo language="python" className="h-3.5 w-3.5" />
            decisions.py
          </div>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-[#8b8f96] sm:block">
            Lesson 2 of 6
          </span>
        </div>

        <div className="overflow-hidden px-3 py-5 font-mono text-[12.5px] leading-[1.9] sm:px-5 sm:text-[13.5px]">
          {codeLines.map((tokens, i) => (
            <div
              key={i}
              className={`flex rounded-md px-2 ${i === 5 || i === 6 ? "bg-[#ff4b1f]/[0.1]" : ""}`}
            >
              <span className="mr-4 w-4 select-none text-right text-[#4d4a45]">
                {i + 1}
              </span>
              <span className="whitespace-pre">
                {tokens.map(([kind, text], j) => (
                  <span key={j} className={tokenClass[kind]}>
                    {text}
                  </span>
                ))}
                {i === codeLines.length - 1 && (
                  <span className="hero-caret ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[3px] bg-[#ff4b1f]" />
                )}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 bg-black/30 px-5 py-4 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-[#8b8f96]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#28c840]" />
              Output
            </span>
            <span className="rounded-full bg-[#28c840]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#5be07a]">
              Passed
            </span>
          </div>
          <p className="mt-2 text-[#4fd8c4]">Grade: B</p>
        </div>

        <div className="flex items-center gap-4 border-t border-white/10 px-5 py-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold">Making Decisions</span>
              <span className="font-mono text-[#8b8f96]">42%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[42%] rounded-full bg-gradient-to-r from-[#ff4b1f] to-[#ffb03b]" />
            </div>
          </div>
        </div>
      </div>

      {/* floating chips: stacked under the card on phones so nothing covers the code; floating from sm up */}
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 sm:contents">
      <div className="hero-float flex w-fit items-center gap-2 rounded-2xl border border-[var(--border-primary)] bg-surface px-4 py-2.5 shadow-[0_18px_50px_rgba(16,15,14,0.18)] sm:absolute sm:-right-4 sm:top-0">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ffb03b]/20 text-sm font-black text-[#c47b00]">
          XP
        </span>
        <div>
          <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
            Lesson done
          </p>
          <p className="text-base font-semibold leading-tight">+40 XP</p>
        </div>
      </div>

      <div className="hero-float hero-float-slow absolute bottom-0 left-2 hidden items-center gap-2 rounded-2xl border border-[var(--border-primary)] bg-surface px-4 py-3 shadow-[0_18px_50px_rgba(16,15,14,0.18)] sm:flex lg:-left-6">
        <span className="text-2xl" aria-hidden="true">
          🔥
        </span>
        <div>
          <p className="text-[10px] uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
            Streak
          </p>
          <p className="text-lg font-semibold leading-tight">7 days</p>
        </div>
      </div>

      <div className="hero-float hero-float-delay ml-auto flex max-w-[17rem] items-end gap-2 sm:absolute sm:bottom-0 sm:-right-5 sm:ml-0 sm:max-w-[19rem]">
        <div className="rounded-2xl rounded-br-sm border border-[var(--border-primary)] bg-surface px-4 py-3 shadow-[0_18px_50px_rgba(16,15,14,0.18)]">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-tertiary)]">
            {ACADEMY_TUTOR_NAME}
          </p>
          <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
            Nice. <span className="font-mono text-accent-text">elif</span> only
            runs when the first check fails.
          </p>
        </div>
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-ember/25 bg-surface shadow-[0_18px_50px_rgba(16,15,14,0.18)]">
          <AstraMascot expression="celebrating" className="h-[4.5rem] w-[4.5rem] translate-y-0.5" priority />
        </div>
      </div>
      </div>
    </div>
  );
}

export function FeatureCard({
  eyebrow,
  title,
  body,
  className = "",
  accent = false,
  children,
}: {
  eyebrow: string;
  title: string;
  body: string;
  className?: string;
  accent?: boolean;
  children?: ReactNode;
}) {
  return (
    <Reveal variant="scale" className={className}>
      <article
        className={`h-full rounded-[1.75rem] border p-7 md:p-8 ${accent ? "border-fg/20 bg-surface" : "border-[var(--border-primary)] bg-[var(--bg-primary)]"}`}
      >
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
          {eyebrow}
        </p>
        <h3 className="mt-4 text-3xl font-medium tracking-[-0.035em]">
          {title}
        </h3>
        <p className="mt-4 leading-7 text-[var(--text-secondary)]">{body}</p>
        {children}
      </article>
    </Reveal>
  );
}

export function CheckIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      className="shrink-0"
      aria-hidden="true"
    >
      <path
        d="m5 12.5 4.2 4L19 7"
        stroke="#FF4B1F"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function ArrowIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 12h14M14 7l5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

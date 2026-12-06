"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import AstraMascot from "@/components/academy/AstraMascot";
import { DailyGoalCard } from "@/components/academy/quest/DailyGoalCard";
import { QuestPlayer } from "@/components/academy/quest/QuestPlayer";
import { useGameState } from "@/components/academy/quest/useGameState";
import { useQuestPrefs } from "@/components/academy/quest/useQuestPrefs";
import type { GeneratedLesson } from "@/lib/academy";
import { buildQuest } from "@/lib/academy-quest";
import { ACADEMY_TUTOR_NAME } from "@/lib/academy";

type NodeKind = "lesson" | "quiz" | "assignment";
type NodeState = "done" | "current" | "open" | "locked";

const SWAY = [0, 0.55, 0.9, 0.55, 0, -0.55, -0.9, -0.55];
const LESSON_XP = 50;

function NodeIcon({ kind, state, index }: { kind: NodeKind; state: NodeState; index: number }) {
  if (state === "done") {
    return (
      <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m5 12.5 4.2 4L19 7" />
      </svg>
    );
  }
  if (state === "locked") {
    return (
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true">
        <path d="M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1Zm2 0h6V8a3 3 0 0 0-6 0v2Z" />
      </svg>
    );
  }
  if (kind === "quiz") return <span className="text-3xl" aria-hidden="true">🏆</span>;
  if (kind === "assignment") return <span className="text-3xl" aria-hidden="true">🛠️</span>;
  if (state === "current") {
    return (
      <svg viewBox="0 0 24 24" className="h-8 w-8" fill="currentColor" aria-hidden="true">
        <path d="M8 5.5v13a1 1 0 0 0 1.55.83l10-6.5a1 1 0 0 0 0-1.66l-10-6.5A1 1 0 0 0 8 5.5Z" />
      </svg>
    );
  }
  return <span className="text-xl font-bold">{index + 1}</span>;
}

/**
 * The module as a winding path of bite-sized lesson nodes. Each lesson opens
 * a full-screen Quest; finishing it marks the lesson complete (same API as the
 * classic lesson checklist).
 */
export function LessonPath({
  token,
  courseTitle,
  moduleIndex,
  moduleTitle,
  lessons,
  quizPassed,
  onLessonComplete,
  onLessonOpen,
  onOpenQuiz,
  onOpenAssignment,
  onOpenFullLesson,
}: {
  token: string;
  courseTitle: string;
  moduleIndex: number;
  moduleTitle: string;
  lessons: GeneratedLesson[];
  quizPassed: boolean;
  onLessonComplete: (lessonIndex: number) => Promise<void> | void;
  onLessonOpen: (lessonIndex: number) => void;
  onOpenQuiz: () => void;
  onOpenAssignment: () => void;
  onOpenFullLesson: (lessonIndex: number) => void;
}) {
  const { prefs } = useQuestPrefs();
  const { game, refresh, setDailyGoal } = useGameState(token);
  const [openLesson, setOpenLesson] = useState<number | null>(null);
  const currentRef = useRef<HTMLButtonElement | null>(null);

  const completedCount = lessons.filter((l) => l.completionStatus === "completed").length;
  const firstOpen = lessons.findIndex((l) => l.completionStatus !== "completed" && l.completionStatus !== "locked");
  const allDone = completedCount === lessons.length && lessons.length > 0;

  const nodes = useMemo(() => {
    const items: Array<{ kind: NodeKind; index: number; title: string; state: NodeState }> = lessons.map((lesson, index) => ({
      kind: "lesson" as const,
      index,
      title: lesson.title,
      state:
        lesson.completionStatus === "completed"
          ? ("done" as const)
          : lesson.completionStatus === "locked"
            ? ("locked" as const)
            : index === firstOpen
              ? ("current" as const)
              : ("open" as const),
    }));
    items.push({ kind: "quiz", index: lessons.length, title: "Module quiz", state: quizPassed ? "done" : allDone ? "current" : "locked" });
    items.push({ kind: "assignment", index: lessons.length + 1, title: "Build project", state: allDone && quizPassed ? "current" : "locked" });
    return items;
  }, [lessons, firstOpen, quizPassed, allDone]);

  // Bring the current node into view when the path first appears.
  useEffect(() => {
    const timer = window.setTimeout(() => currentRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }), 350);
    return () => window.clearTimeout(timer);
  }, [moduleIndex]);

  const quest = useMemo(
    () => (openLesson === null || !lessons[openLesson] ? null : buildQuest(lessons[openLesson], courseTitle)),
    [openLesson, lessons, courseTitle],
  );

  function startLesson(index: number) {
    onLessonOpen(index);
    setOpenLesson(index);
  }

  const nextIndex = openLesson === null ? -1 : lessons.findIndex((l, i) => i > openLesson && l.completionStatus !== "locked");

  return (
    <div data-quest-theme={prefs.theme} data-quest-mode={prefs.mode} className="space-y-5">
      <DailyGoalCard game={game} onGoalChange={(xp) => void setDailyGoal(xp)} />

      <section aria-label={`${moduleTitle} learning path`} className="quest-glow-wrap relative overflow-hidden rounded-[1.75rem] border border-[var(--border-primary)] bg-[var(--surface)] px-4 pb-10 pt-6 sm:px-8">
        <div aria-hidden="true" className="quest-glow pointer-events-none absolute inset-x-0 top-0 h-48" />
        <div className="relative flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--q-accent-text)]">Module {moduleIndex + 1}</p>
            <h3 className="mt-1 truncate text-xl font-semibold tracking-[-0.02em] sm:text-2xl">{moduleTitle}</h3>
          </div>
          <span className="shrink-0 rounded-full bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-bold">
            {completedCount}/{lessons.length} done
          </span>
        </div>

        <ol className="quest-path relative mt-8 flex flex-col items-center gap-7">
          {nodes.map((node, i) => {
            const sway = SWAY[i % SWAY.length];
            const isCurrent = node.state === "current";
            const locked = node.state === "locked";
            const isCurrentLesson = isCurrent && node.kind === "lesson";
            const base =
              node.state === "done"
                ? "bg-[#ffc23d] border-[#d99a00]"
                : locked
                  ? "bg-[var(--bg-tertiary)] border-[var(--border-secondary)] text-[var(--text-tertiary)]"
                  : "bg-[var(--q-accent)] border-[var(--q-accent-dark)] ";
            return (
              <li key={`${node.kind}-${node.index}`} className="quest-path-node flex w-full flex-col items-center" style={{ ["--sway" as string]: sway }}>
                {isCurrentLesson && (
                  <div className="quest-bob mb-2 flex items-center gap-2 rounded-2xl border-2 border-[var(--q-accent)] bg-[var(--surface)] px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--q-accent-text)]">
                    <span className="h-8 w-8"><AstraMascot expression="happy" className="h-full w-full" /></span>
                    Start here
                  </div>
                )}
                <button
                  ref={isCurrentLesson ? currentRef : undefined}
                  type="button"
                  disabled={locked}
                  style={locked ? undefined : { color: node.state === "done" ? "#4a3300" : "#fff" }}
                  aria-label={`${node.kind === "lesson" ? `Lesson ${node.index + 1}: ` : ""}${node.title}${node.state === "done" ? ", completed" : locked ? ", locked" : ""}`}
                  onClick={() => {
                    if (node.kind === "lesson") startLesson(node.index);
                    else if (node.kind === "quiz") onOpenQuiz();
                    else onOpenAssignment();
                  }}
                  className={`${isCurrent ? "quest-node-current" : ""} flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full border-4 border-b-[8px] transition active:translate-y-1 active:border-b-4 disabled:cursor-not-allowed sm:h-20 sm:w-20 ${base} focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[var(--q-accent)]`}
                >
                  <NodeIcon kind={node.kind} state={node.state} index={node.index} />
                </button>
                <p className={`mt-3 max-w-[11rem] text-center text-sm font-semibold leading-snug ${locked ? "text-[var(--text-tertiary)]" : ""}`}>
                  {node.title}
                </p>
                {node.kind === "lesson" && node.state !== "done" && node.state !== "locked" && (
                  <p className="text-[11px] font-bold text-[var(--text-tertiary)]">+{LESSON_XP} XP</p>
                )}
              </li>
            );
          })}
        </ol>

        <p className="relative mt-10 text-center text-xs text-[var(--text-tertiary)]">
          {ACADEMY_TUTOR_NAME} is here if you get stuck. Tap the chat bubble any time.
        </p>
      </section>

      {openLesson !== null && quest && (
        <QuestPlayer
          key={`${moduleIndex}-${openLesson}`}
          plan={quest}
          lessonTitle={lessons[openLesson].title}
          alreadyCompleted={lessons[openLesson].completionStatus === "completed"}
          xpReward={LESSON_XP}
          nextLessonTitle={nextIndex >= 0 ? lessons[nextIndex].title : null}
          game={game ? { dailyGoalXp: game.dailyGoalXp, dailyXpToday: game.dailyXpToday, streakCurrent: game.streakCurrent } : null}
          onComplete={async () => {
            await onLessonComplete(openLesson);
            await refresh();
          }}
          onClose={() => {
            setOpenLesson(null);
            void refresh();
          }}
          onNext={nextIndex >= 0 ? () => startLesson(nextIndex) : undefined}
          onOpenFullLesson={() => {
            const target = openLesson;
            setOpenLesson(null);
            onOpenFullLesson(target);
          }}
        />
      )}
    </div>
  );
}

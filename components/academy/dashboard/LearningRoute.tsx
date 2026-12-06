"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  MIN_MODULE_QUIZ_QUESTIONS,
  type AssignmentSubmission,
  type GeneratedModule,
  type LearningCursor,
} from "@/lib/academy";
import { AwardIcon } from "@/components/academy/dashboard/icons";
import {
  EvaluationFeedback,
  SubmissionSummary,
} from "@/components/academy/dashboard/FeedbackParts";
import {
  LessonCard,
  PracticeCodeWorkspace,
} from "@/components/academy/dashboard/LessonCard";
import {
  LearningStepPanel,
  LearningStepTabs,
  type LearningStepId,
  type LearningStepItem,
} from "@/components/academy/dashboard/LearningFlowParts";
import { QuestionText } from "@/components/academy/quest/QuestionText";
import { shortMission, shortStep } from "@/lib/academy-brief";
import { LessonPath } from "@/components/academy/quest/LessonPath";
import { LoadingSpinner } from "@/components/academy/dashboard/LoadingStates";
import type {
  DashboardCourse,
  QuizResultState,
} from "@/components/academy/dashboard/types";
import {
  buildAssignmentWorkspaceFiles,
  buildFinalProjectWorkspaceFiles,
  type PracticeCodeFileSnapshot,
} from "@/components/academy/dashboard/workspace";

type LearningRouteProps = {
  selected: DashboardCourse;
  /** Firebase ID token, used by the quest path for daily-goal and league data. */
  token: string;
  activeModuleData: GeneratedModule;
  activeModule: number;
  showLearning: boolean;
  showAssignments: boolean;
  visibleLearningStep: LearningStepId;
  learningSteps: LearningStepItem[];
  resumeCursor?: LearningCursor;
  pendingAction: string | null;
  latestAttempt?: {
    score: number;
    passed: boolean;
  };
  submitted?: AssignmentSubmission;
  quizAnswers: Record<number, number>;
  quizResult: QuizResultState | null;
  assignmentDraft: string;
  finalDraft: string;
  courseReadyForFinalProject: boolean;
  onLearningStepSelect: (step: LearningStepId) => void;
  onLessonOpen: (lessonIndex: number) => void;
  /** Jump to another module of this course (used by the "what's next" card). */
  onOpenModule: (moduleIndex: number) => void;
  onLessonToggle: (lessonIndex: number, completed: boolean) => Promise<void> | void;
  onQuizAnswerChange: (questionIndex: number, optionIndex: number) => void;
  onRestartQuiz: () => void;
  onSubmitQuiz: (event: FormEvent<HTMLFormElement>) => void;
  onSubmitAssignment: (event: FormEvent<HTMLFormElement>) => void;
  onSubmitFinalProject: (event: FormEvent<HTMLFormElement>) => void;
  onAssignmentDraftChange: (value: string) => void;
  onFinalDraftChange: (value: string) => void;
  onAssignmentFilesChange: (files: PracticeCodeFileSnapshot[]) => void;
  onFinalProjectFilesChange: (files: PracticeCodeFileSnapshot[]) => void;
};

export function LearningRoute({
  selected,
  token,
  activeModuleData,
  activeModule,
  showLearning,
  showAssignments,
  visibleLearningStep,
  learningSteps,
  resumeCursor,
  pendingAction,
  latestAttempt,
  submitted,
  quizAnswers,
  quizResult,
  assignmentDraft,
  finalDraft,
  courseReadyForFinalProject,
  onLearningStepSelect,
  onLessonOpen,
  onOpenModule,
  onLessonToggle,
  onQuizAnswerChange,
  onRestartQuiz,
  onSubmitQuiz,
  onSubmitAssignment,
  onSubmitFinalProject,
  onAssignmentDraftChange,
  onFinalDraftChange,
  onAssignmentFilesChange,
  onFinalProjectFilesChange,
}: LearningRouteProps) {
  const [quizQuestionIndex, setQuizQuestionIndex] = useState(0);
  const [fullLessonsOpen, setFullLessonsOpen] = useState(false);
  const [focusedFullLesson, setFocusedFullLesson] = useState<number | null>(null);
  const quizQuestions = activeModuleData.quiz.questions;
  const usableQuizQuestionCount = quizQuestions.filter(
    (question) => typeof question !== "string",
  ).length;
  const quizReady =
    usableQuizQuestionCount >= MIN_MODULE_QUIZ_QUESTIONS &&
    usableQuizQuestionCount === quizQuestions.length;
  const currentQuizQuestion = quizQuestions[quizQuestionIndex];
  const answeredQuestionCount = quizQuestions.filter(
    (_, index) => quizAnswers[index] !== undefined,
  ).length;

  useEffect(() => {
    setQuizQuestionIndex(0);
  }, [activeModule]);

  return (
    <>
      <section
        id="active-module-work"
        className="scroll-mt-24 space-y-5 sm:scroll-mt-28"
      >
        <div className="rounded-[1.75rem] border border-black/[0.08] bg-white/72 p-5 shadow-sm dark:border-white/[0.08] dark:bg-coal sm:p-7">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-accent-text">
            Module {activeModule + 1}
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
            {activeModuleData.title}
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-500 dark:text-white/45">
            {activeModuleData.description}
          </p>
          {!showAssignments && (
            <div className="mt-6">
              <LearningStepTabs
                steps={learningSteps}
                activeStep={visibleLearningStep}
                onSelect={onLearningStepSelect}
              />
            </div>
          )}
        </div>

        {visibleLearningStep === "lessons" && showLearning && (
          <div className="space-y-5">
            <LessonPath
              token={token}
              courseTitle={selected.course.courseTitle}
              moduleIndex={activeModule}
              moduleTitle={activeModuleData.title}
              lessons={activeModuleData.lessons}
              quizPassed={Boolean(latestAttempt?.passed)}
              onLessonOpen={onLessonOpen}
              onLessonComplete={(lessonIndex) => onLessonToggle(lessonIndex, true)}
              onOpenQuiz={() => onLearningStepSelect("quiz")}
              onOpenAssignment={() => onLearningStepSelect("assignment")}
              onOpenFullLesson={(lessonIndex) => {
                setFullLessonsOpen(true);
                setFocusedFullLesson(lessonIndex);
                window.setTimeout(
                  () =>
                    document
                      .getElementById("full-lessons")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" }),
                  80,
                );
              }}
            />

            <details
              id="full-lessons"
              open={fullLessonsOpen}
              onToggle={(event) => setFullLessonsOpen(event.currentTarget.open)}
              className="group scroll-mt-24 rounded-[1.75rem] border border-black/[0.08] bg-white/72 p-5 shadow-sm dark:border-white/[0.08] dark:bg-coal sm:p-6"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
                <span>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-accent-text">
                    Go deeper
                  </span>
                  <span className="mt-1 block text-lg font-semibold tracking-[-0.02em]">
                    Videos, notes and the code workspace
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="text-2xl text-neutral-400 transition group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-500 dark:text-white/45">
                Each lesson also has a targeted YouTube study path, compact
                notes, hands-on practice and a lesson check.
              </p>
              <div className="mt-5 space-y-4">
                {activeModuleData.lessons.map((lesson, index) => (
                  <LessonCard
                    key={`${activeModule}-${lesson.title}-${index}`}
                    courseTitle={selected.course.courseTitle}
                    lesson={lesson}
                    index={index}
                    moduleTitle={activeModuleData.title}
                    pending={pendingAction === `lesson-${activeModule}-${index}`}
                    active={
                      focusedFullLesson === index ||
                      (resumeCursor?.step === "lessons" &&
                        resumeCursor.moduleIndex === activeModule &&
                        (resumeCursor.lessonIndex ?? 0) === index &&
                        fullLessonsOpen)
                    }
                    onOpen={() => onLessonOpen(index)}
                    onToggle={() =>
                      onLessonToggle(
                        index,
                        lesson.completionStatus !== "completed",
                      )
                    }
                  />
                ))}
              </div>
            </details>
          </div>
        )}

        {visibleLearningStep === "quiz" && showLearning && (
          <LearningStepPanel
            eyebrow="Step 2 · comprehensive assessment"
            title={activeModuleData.quiz.title}
            description="Pass this assessment after completing the lesson videos and practice tasks. It checks whether the whole module actually landed."
          >
            <form onSubmit={onSubmitQuiz}>
              {latestAttempt && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${latestAttempt.passed ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"}`}>
                    {latestAttempt.score}% · {latestAttempt.passed ? "Passed" : "Review ready"}
                  </span>
                  {quizResult && !quizResult.passed && (
                    <button type="button" onClick={() => { onRestartQuiz(); setQuizQuestionIndex(0); }} className="rounded-full border border-ember/25 px-3 py-1.5 text-xs font-bold text-accent-text transition hover:bg-ember/10 dark:text-ember">Start fresh attempt</button>
                  )}
                </div>
              )}
              {!quizReady && (
                <div className="mt-6 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 text-sm leading-6 text-amber-700 dark:text-amber-200">
                  <p>
                    This assessment isn&apos;t available yet. Your progress is
                    safe. Check back shortly, or reach out to Hephan support if
                    this persists.
                  </p>
                </div>
              )}
              {quizReady && (
                <div className="mt-7 overflow-hidden rounded-2xl border border-black/[0.08] bg-black/[0.018] dark:border-white/[0.08] dark:bg-white/[0.025]">
                  <div className="border-b border-black/[0.07] p-4 dark:border-white/[0.07] sm:p-5">
                    <div className="flex items-center justify-between gap-4 text-[10px] font-black uppercase tracking-[0.14em] text-neutral-400">
                      <span>Question {quizQuestionIndex + 1} of {quizQuestions.length}</span>
                      <span>{answeredQuestionCount} answered</span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.08]">
                      <span className="block h-full rounded-full bg-gradient-to-r from-ember to-molten transition-all" style={{ width: `${(answeredQuestionCount / quizQuestions.length) * 100}%` }} />
                    </div>
                  </div>
                  {typeof currentQuizQuestion !== "string" && currentQuizQuestion ? (
                    <fieldset className="p-4 sm:p-6" disabled={Boolean(latestAttempt?.passed)}>
                      <legend className="w-full text-lg font-semibold leading-7">
                        <QuestionText question={currentQuizQuestion.question} />
                      </legend>
                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        {currentQuizQuestion.options.map((option, optionIndex) => {
                          const isSelected = quizAnswers[quizQuestionIndex] === optionIndex;
                          const isCorrect = Boolean(quizResult) && optionIndex === currentQuizQuestion.correctAnswerIndex;
                          const isWrongSelection = Boolean(quizResult) && isSelected && !isCorrect;
                          return (
                            <label key={optionIndex} className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm font-medium leading-6 transition ${isCorrect ? "border-emerald-500/40 bg-emerald-500/10" : isWrongSelection ? "border-red-500/40 bg-red-500/10" : isSelected ? "border-ember/50 bg-ember/10" : "border-black/[0.08] bg-white/60 hover:border-ember/25 dark:border-white/10 dark:bg-white/[0.025]"}`}>
                              <input type="radio" className="accent-ember" name={`q-${activeModule}-${quizQuestionIndex}`} checked={isSelected} onChange={() => onQuizAnswerChange(quizQuestionIndex, optionIndex)} />
                              <span><strong className="mr-2 text-accent-text">{String.fromCharCode(65 + optionIndex)}.</strong>{option}</span>
                              {isCorrect && <span className="ml-auto text-emerald-600">✓</span>}
                            </label>
                          );
                        })}
                      </div>
                      {quizResult && (
                        <p className="mt-4 rounded-xl bg-black/[0.03] p-3 text-xs leading-5 text-neutral-600 dark:bg-white/[0.04] dark:text-white/55"><strong>Explanation:</strong> {currentQuizQuestion.explanation}</p>
                      )}
                    </fieldset>
                  ) : null}
                  <div className="flex items-center justify-between gap-3 border-t border-black/[0.07] p-4 dark:border-white/[0.07] sm:px-6">
                    <button type="button" onClick={() => setQuizQuestionIndex((index) => Math.max(0, index - 1))} disabled={quizQuestionIndex === 0} className="rounded-xl border border-black/[0.08] px-4 py-2.5 text-xs font-bold disabled:opacity-35 dark:border-white/10">Back</button>
                    {quizQuestionIndex < quizQuestions.length - 1 ? (
                      <button type="button" onClick={() => setQuizQuestionIndex((index) => Math.min(quizQuestions.length - 1, index + 1))} disabled={quizAnswers[quizQuestionIndex] === undefined} className="rounded-xl bg-ember px-5 py-2.5 text-xs font-bold text-forge disabled:cursor-not-allowed disabled:opacity-40">Continue</button>
                    ) : (
                      <button type="submit" disabled={pendingAction === `quiz-${activeModule}` || latestAttempt?.passed || Boolean(quizResult && !quizResult.passed) || answeredQuestionCount !== quizQuestions.length} className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-forge ${latestAttempt?.passed ? "bg-emerald-500" : "bg-ember disabled:opacity-40"}`}>
                        {pendingAction === `quiz-${activeModule}` && <LoadingSpinner />}
                        {latestAttempt?.passed ? "Completed" : pendingAction === `quiz-${activeModule}` ? "Grading…" : "Submit quiz"}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </form>
          </LearningStepPanel>
        )}

        {visibleLearningStep === "assignment" && (
          <LearningStepPanel
            eyebrow="Step 3 · practice"
            title="Build the module project"
            description="Complete the assignment and mini project entirely in the Academy workspace. Submit its files, notes, and built-in preview or terminal evidence."
          >
            <form onSubmit={onSubmitAssignment} id="assignments">
              {submitted?.evaluation?.passed && (
                <NextStepCard
                  className="mb-4"
                  modules={selected.course.modules}
                  activeModule={activeModule}
                  courseReadyForFinalProject={courseReadyForFinalProject}
                  onOpenModule={onOpenModule}
                />
              )}
              <section className="mb-4 rounded-2xl border border-ember/20 bg-ember/[0.07] p-4 sm:p-5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-accent-text">
                  Your project
                </p>
                <p className="mt-2 text-lg font-semibold leading-7 tracking-[-0.01em] text-neutral-950 dark:text-white">
                  {shortMission(activeModuleData.assignment)}
                </p>
                {(activeModuleData.assignmentDeliverables ?? []).length > 0 && (
                  <RequirementPanel
                    title="What to build"
                    compact
                    items={(activeModuleData.assignmentDeliverables ?? [])
                      .slice(0, 5)
                      .map((item) => shortStep(item, 110))}
                  />
                )}
                <details className="group mt-3">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold text-accent-text [&::-webkit-details-marker]:hidden">
                    <span
                      aria-hidden="true"
                      className="transition group-open:rotate-90"
                    >
                      ▸
                    </span>
                    Full brief, bonus challenge and how it&apos;s checked
                  </summary>
                  <div className="mt-3 space-y-3 text-sm leading-6 text-neutral-700 dark:text-white/65">
                    <p>
                      <strong className="text-neutral-950 dark:text-white">
                        Full brief:
                      </strong>{" "}
                      {activeModuleData.assignment}
                    </p>
                    <p>
                      <strong className="text-neutral-950 dark:text-white">
                        Bonus challenge:
                      </strong>{" "}
                      {activeModuleData.miniProject}
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <RequirementPanel
                        title="Also include"
                        items={(activeModuleData.miniProjectDeliverables ?? []).map(
                          (item) => shortStep(item, 140),
                        )}
                      />
                      <RequirementPanel
                        title="You're done when"
                        items={[
                          ...new Set([
                            ...(activeModuleData.assignmentAssessmentCriteria ??
                              []),
                            ...(activeModuleData.miniProjectAssessmentCriteria ??
                              []),
                          ]),
                        ]}
                      />
                    </div>
                  </div>
                </details>
              </section>
              <PracticeCodeWorkspace
                key={`${selected.id}-${activeModule}-assignment-workspace`}
                initialCode=""
                initialFiles={buildAssignmentWorkspaceFiles(activeModuleData)}
                language="html"
                seedTitle={`${activeModuleData.title} assignment`}
                title="Assignment workspace"
                subtitle="Build the assignment and mini project here"
                onFilesChange={onAssignmentFilesChange}
              />
              <p className="mt-4 rounded-2xl border border-amber-500/20 bg-amber-500/[0.07] p-4 text-sm leading-6 text-neutral-600 dark:text-white/58">
                <strong className="text-amber-700 dark:text-amber-300">
                  How it&apos;s checked:
                </strong>{" "}
                run your code, add a short note about what you built, then
                submit. Links to outside projects aren&apos;t accepted.
              </p>
              {submitted?.evaluation && (
                <EvaluationFeedback evaluation={submitted.evaluation} />
              )}
              {submitted?.status === "submitted" ||
              submitted?.status === "reviewed" ? (
                <>
                  <SubmissionSummary submission={submitted} />
                  {submitted.evaluation?.passed && (
                    <NextStepCard
                      className="mt-5"
                      modules={selected.course.modules}
                      activeModule={activeModule}
                      courseReadyForFinalProject={courseReadyForFinalProject}
                      onOpenModule={onOpenModule}
                    />
                  )}
                </>
              ) : (
                <>
                  <textarea
                    value={assignmentDraft}
                    onChange={(event) =>
                      onAssignmentDraftChange(event.target.value)
                    }
                    placeholder="Optional notes for the grader: what you built, key decisions, and anything to look for in the preview."
                    className="mt-5 min-h-28 w-full rounded-2xl border border-black/[0.08] bg-transparent p-4 text-sm leading-6 outline-none focus:border-ember dark:border-white/10"
                  />
                  <p className="mt-2 text-xs text-neutral-500 dark:text-white/40">
                    The code workspace is included in your submission
                    automatically. Do not paste an external project link. Score
                    70% or higher to pass.
                  </p>
                  <button
                    type="submit"
                    disabled={pendingAction === `assignment-${activeModule}`}
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ember px-5 py-3 text-sm font-bold text-forge disabled:opacity-60 sm:w-auto"
                  >
                    {pendingAction === `assignment-${activeModule}` && (
                      <LoadingSpinner />
                    )}
                    {pendingAction === `assignment-${activeModule}`
                      ? "Assessing submission..."
                      : submitted
                        ? "Resubmit assignment"
                        : "Submit assignment"}
                  </button>
                </>
              )}
            </form>
          </LearningStepPanel>
        )}
      </section>

      {courseReadyForFinalProject && (
        <FinalProjectSection
          selected={selected}
          finalDraft={finalDraft}
          pendingAction={pendingAction}
          onFinalDraftChange={onFinalDraftChange}
          onSubmitFinalProject={onSubmitFinalProject}
          onFinalProjectFilesChange={onFinalProjectFilesChange}
        />
      )}
    </>
  );
}

/** Shown once a module project is accepted: say plainly what to do next. */
function NextStepCard({
  modules,
  activeModule,
  courseReadyForFinalProject,
  onOpenModule,
  className = "",
}: {
  modules: GeneratedModule[];
  activeModule: number;
  courseReadyForFinalProject: boolean;
  onOpenModule: (moduleIndex: number) => void;
  className?: string;
}) {
  const next = modules[activeModule + 1];
  const isLast = !next;
  return (
    <div
      className={`rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.08] p-4 sm:p-5 ${className}`}
    >
      <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-300">
        Module {activeModule + 1} project accepted
      </p>
      <h3 className="mt-1 text-lg font-semibold tracking-[-0.01em]">
        {isLast ? "That was the last module. Nice work!" : "You're ready for the next module."}
      </h3>
      {next ? (
        <p className="mt-1 text-sm leading-6 text-neutral-600 dark:text-white/60">
          Up next: <strong>Module {activeModule + 2}, {next.title}</strong>
        </p>
      ) : (
        <p className="mt-1 text-sm leading-6 text-neutral-600 dark:text-white/60">
          {courseReadyForFinalProject
            ? "Your final project is ready below. Finish it to earn your certificate."
            : "Finish any remaining lessons, quizzes and projects to unlock your final project."}
        </p>
      )}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        {next ? (
          <button
            type="button"
            onClick={() => onOpenModule(activeModule + 1)}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-ember px-5 text-sm font-bold text-forge transition hover:bg-[#ff6a43]"
          >
            Start Module {activeModule + 2}
          </button>
        ) : courseReadyForFinalProject ? (
          <button
            type="button"
            onClick={() =>
              document
                .getElementById("final-project")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-ember px-5 text-sm font-bold text-forge transition hover:bg-[#ff6a43]"
          >
            Go to the final project
          </button>
        ) : null}
        <button
          type="button"
          onClick={() =>
            document
              .getElementById("modules")
              ?.scrollIntoView({ behavior: "smooth", block: "start" })
          }
          className="inline-flex min-h-12 items-center justify-center rounded-xl border border-black/[0.1] px-5 text-sm font-semibold transition hover:border-ember dark:border-white/15"
        >
          See the course map
        </button>
      </div>
    </div>
  );
}

function FinalProjectSection({
  selected,
  finalDraft,
  pendingAction,
  onFinalDraftChange,
  onSubmitFinalProject,
  onFinalProjectFilesChange,
}: {
  selected: DashboardCourse;
  finalDraft: string;
  pendingAction: string | null;
  onFinalDraftChange: (value: string) => void;
  onSubmitFinalProject: (event: FormEvent<HTMLFormElement>) => void;
  onFinalProjectFilesChange: (files: PracticeCodeFileSnapshot[]) => void;
}) {
  return (
    <section
      id="final-project"
      className="rounded-[1.75rem] border border-black/[0.08] bg-white/75 p-5 shadow-sm dark:border-white/[0.08] dark:bg-coal sm:p-7"
    >
      <div className="flex items-center gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600">
          <AwardIcon />
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-600 dark:text-amber-300">
            Capstone
          </p>
          <h2 className="mt-1 text-2xl font-semibold">Final project</h2>
        </div>
      </div>
      <p className="mt-5 rounded-2xl border border-black/[0.07] bg-black/[0.02] p-5 text-sm leading-7 text-neutral-600 dark:border-white/[0.07] dark:bg-black/15 dark:text-white/55">
        {selected.course.finalProject}
      </p>
      {selected.course.finalProjectPlan && (
        <div className="mt-4 grid gap-3">
          <RequirementPanel
            title="Project overview"
            body={selected.course.finalProjectPlan.overview}
          />
          <RequirementPanel
            title="Approved lab environment"
            body={selected.course.finalProjectPlan.labEnvironment}
          />
          <div className="rounded-2xl border border-black/[0.07] bg-black/[0.02] p-5 dark:border-white/[0.07] dark:bg-black/15">
            <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
              Project phases
            </p>
            <div className="mt-4 space-y-3">
              {selected.course.finalProjectPlan.phases.map((phase, index) => (
                <div
                  key={`${phase.title}-${index}`}
                  className="rounded-2xl border border-black/[0.06] bg-white/55 p-4 dark:border-white/[0.07] dark:bg-white/[0.035]"
                >
                  <p className="text-sm font-bold">
                    {index + 1}. {phase.title}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-white/55">
                    {phase.instructions}
                  </p>
                  <RequirementPanel
                    title="Evidence"
                    items={phase.evidence}
                    compact
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <RequirementPanel
              title="Final deliverables"
              items={selected.course.finalProjectPlan.deliverables}
            />
            <RequirementPanel
              title="Final rubric"
              items={selected.course.finalProjectPlan.assessmentCriteria}
            />
          </div>
          <RequirementPanel
            title="Safety and ethics"
            body={selected.course.finalProjectPlan.safetyNotes}
          />
        </div>
      )}
      {selected.finalProjectSubmission?.evaluation && (
        <EvaluationFeedback
          evaluation={selected.finalProjectSubmission.evaluation}
        />
      )}
      {selected.finalProjectSubmission?.status === "submitted" ||
      selected.finalProjectSubmission?.status === "reviewed" ? (
        <SubmissionSummary
          submission={{
            content: selected.finalProjectSubmission.content,
            status: selected.finalProjectSubmission.status,
            submittedAt: selected.finalProjectSubmission.submittedAt,
          }}
        />
      ) : (
        <form onSubmit={onSubmitFinalProject}>
          <PracticeCodeWorkspace
            key={`${selected.id}-final-project-workspace`}
            initialCode=""
            initialFiles={buildFinalProjectWorkspaceFiles(selected.course)}
            language="html"
            seedTitle={`${selected.course.courseTitle} capstone`}
            title="Capstone workspace"
            subtitle="Build the final project here, then submit the workspace"
            onFilesChange={onFinalProjectFilesChange}
          />
          <div className="mt-4 rounded-2xl border border-amber-500/20 bg-amber-500/[0.07] p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-300">
              In-system capstone
            </p>
            <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-white/58">
              Your final project is assessed from this Academy workspace. Add
              notes below for decisions, tradeoffs, and anything the grader
              should inspect in the preview. External repositories, deployments,
              demos, and project links are not accepted.
            </p>
          </div>
          <textarea
            value={finalDraft}
            onChange={(event) => onFinalDraftChange(event.target.value)}
            className="mt-5 min-h-36 w-full rounded-2xl border border-black/[0.08] bg-transparent p-4 text-sm leading-6 outline-none focus:border-ember dark:border-white/10"
            placeholder="Implementation notes: what you built, key decisions, completed requirements, and how to test it in the preview."
          />
          <button
            type="submit"
            disabled={pendingAction === "final-project"}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-ember px-5 py-3 text-sm font-bold text-forge disabled:opacity-60"
          >
            {pendingAction === "final-project" && <LoadingSpinner />}
            {pendingAction === "final-project"
              ? "Assessing project…"
              : selected.finalProjectSubmission
                ? "Resubmit final project"
                : "Submit final project"}
          </button>
        </form>
      )}
    </section>
  );
}

function RequirementPanel({
  title,
  body,
  items,
  compact = false,
}: {
  title: string;
  body?: string;
  items?: string[];
  compact?: boolean;
}) {
  return (
    <div
      className={`${compact ? "mt-3" : ""} rounded-2xl border border-black/[0.07] bg-black/[0.02] p-4 dark:border-white/[0.07] dark:bg-white/[0.035]`}
    >
      <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
        {title}
      </p>
      {body && (
        <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-white/55">
          {body}
        </p>
      )}
      {items?.length ? (
        <ul className="mt-2 space-y-2 text-sm leading-6 text-neutral-600 dark:text-white/55">
          {items.map((item, index) => (
            <li key={`${title}-${index}`} className="flex gap-2">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ember" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

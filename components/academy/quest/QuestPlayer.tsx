"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import AstraMascot, { type AstraExpression } from "@/components/academy/AstraMascot";
import { Confetti } from "@/components/academy/quest/Confetti";
import { useQuestPrefs } from "@/components/academy/quest/useQuestPrefs";
import {
  CHEERS,
  CORRECT_LINES,
  pickLine,
  WRONG_LINES,
  type QuestPlan,
  type QuestStep,
} from "@/lib/academy-quest";
import { haptic, playSfx } from "@/lib/academy-sfx";

const MAX_HEARTS = 3;

type Phase = "answering" | "feedback" | "done" | "failed";

export type QuestGameSnapshot = {
  dailyGoalXp: number;
  dailyXpToday: number;
  streakCurrent: number;
} | null;

type Props = {
  plan: QuestPlan;
  lessonTitle: string;
  alreadyCompleted: boolean;
  xpReward: number;
  nextLessonTitle?: string | null;
  game: QuestGameSnapshot;
  /** Called once when the quest is passed; should persist lesson completion. */
  onComplete: () => Promise<void> | void;
  onClose: () => void;
  onNext?: () => void;
  onOpenFullLesson: () => void;
};

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-6 w-6 transition-transform ${filled ? "" : "scale-90 opacity-30"}`} aria-hidden="true">
      <path
        d="M12 21s-7.5-4.6-9.6-9.2C.9 8.5 2.6 5 6 5c2 0 3.4 1.1 4 2.3h.0C10.6 6.1 12 5 14 5c3.4 0 5.1 3.5 3.6 6.8C19.5 16.4 12 21 12 21Z"
        fill={filled ? "#ff4b4b" : "currentColor"}
      />
    </svg>
  );
}

export function QuestPlayer({
  plan,
  lessonTitle,
  alreadyCompleted,
  xpReward,
  nextLessonTitle,
  game,
  onComplete,
  onClose,
  onNext,
  onOpenFullLesson,
}: Props) {
  const { prefs, update } = useQuestPrefs();
  const playful = prefs.mode === "playful";

  const [queue, setQueue] = useState<QuestStep[]>(plan.steps);
  const [index, setIndex] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [phase, setPhase] = useState<Phase>("answering");
  const [choice, setChoice] = useState<number | null>(null);
  const [placed, setPlaced] = useState<number[]>([]); // indexes into step.lines
  const [wasCorrect, setWasCorrect] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [streakInRow, setStreakInRow] = useState(0);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [burst, setBurst] = useState(0);
  const requeued = useRef(new Set<string>());
  const completedOnce = useRef(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const step = queue[index];
  const total = queue.length;
  const progress = phase === "done" ? 100 : Math.round((index / Math.max(1, total)) * 100);
  const sfx = prefs.sound;

  // Lock page scroll while the quest is open and restore focus afterwards.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
      previous?.focus?.();
    };
  }, []);

  useEffect(() => {
    if (mounted) dialogRef.current?.focus();
  }, [mounted]);

  const finish = useCallback(async () => {
    setPhase("done");
    playSfx("complete", sfx);
    haptic([20, 40, 20, 40, 60], sfx);
    if (completedOnce.current) return;
    completedOnce.current = true;
    if (!alreadyCompleted) {
      setSaving(true);
      try {
        await onComplete();
      } finally {
        setSaving(false);
      }
    }
  }, [alreadyCompleted, onComplete, sfx]);

  const advance = useCallback(() => {
    setChoice(null);
    setPlaced([]);
    if (index + 1 >= queue.length) {
      void finish();
    } else {
      setIndex((i) => i + 1);
      setPhase("answering");
    }
  }, [finish, index, queue.length]);

  const check = useCallback(() => {
    if (!step || step.kind === "learn") return;
    let ok = false;
    if (step.kind === "choice" || step.kind === "fill") ok = choice === step.answerIndex;
    if (step.kind === "order") ok = placed.map((i) => step.lines[i]).join("\n") === step.solution.join("\n");

    setWasCorrect(ok);
    setPhase("feedback");
    if (ok) {
      setCorrectCount((c) => c + 1);
      setStreakInRow((s) => s + 1);
      playSfx("correct", sfx);
      haptic(15, sfx);
      if (playful) setBurst((b) => b + 1);
    } else {
      setWrongCount((c) => c + 1);
      setStreakInRow(0);
      setHearts((h) => Math.max(0, h - 1));
      playSfx("wrong", sfx);
      haptic([60, 40, 60], sfx);
      // Missed cards come back once at the end, like spaced practice.
      if (!requeued.current.has(step.id)) {
        requeued.current.add(step.id);
        setQueue((q) => [...q, step]);
      }
    }
  }, [choice, placed, playful, sfx, step]);

  const onPrimary = useCallback(() => {
    if (phase === "done" || phase === "failed") return;
    if (phase === "feedback") {
      if (!wasCorrect && hearts === 0) {
        setPhase("failed");
        return;
      }
      advance();
      return;
    }
    if (!step) return;
    if (step.kind === "learn") {
      playSfx("tap", sfx);
      advance();
      return;
    }
    check();
  }, [advance, check, hearts, phase, sfx, step, wasCorrect]);

  const canCheck =
    step?.kind === "learn" ||
    ((step?.kind === "choice" || step?.kind === "fill") && choice !== null) ||
    (step?.kind === "order" && placed.length === step.lines.length);

  // Keyboard: Enter to continue/check, 1-4 to pick an option, Esc to leave.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (phase === "done" || phase === "failed") onClose();
        else setConfirmQuit((c) => !c);
        return;
      }
      if (confirmQuit) return;
      if (event.key === "Enter" && !(event.target instanceof HTMLButtonElement)) {
        event.preventDefault();
        if (phase === "feedback" || canCheck) onPrimary();
      }
      if (phase === "answering" && step && (step.kind === "choice" || step.kind === "fill")) {
        const n = Number(event.key);
        if (n >= 1 && n <= step.options.length) {
          setChoice(n - 1);
          playSfx("tap", sfx);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canCheck, confirmQuit, onClose, onPrimary, phase, sfx, step]);

  function restart() {
    requeued.current = new Set();
    setQueue(plan.steps);
    setIndex(0);
    setHearts(MAX_HEARTS);
    setPhase("answering");
    setChoice(null);
    setPlaced([]);
    setCorrectCount(0);
    setWrongCount(0);
    setStreakInRow(0);
  }

  const accuracy = useMemo(() => {
    const attempts = correctCount + wrongCount;
    return attempts ? Math.round((correctCount / attempts) * 100) : 100;
  }, [correctCount, wrongCount]);

  const astraMood: AstraExpression =
    phase === "done"
      ? "celebrating"
      : phase === "failed"
        ? "thinking"
        : phase === "feedback"
          ? wasCorrect
            ? "happy"
            : "thinking"
          : step?.kind === "learn"
            ? "happy"
            : "focused";

  const feedbackLine =
    phase === "feedback"
      ? wasCorrect
        ? streakInRow >= 3
          ? pickLine(CHEERS, index)
          : pickLine(CORRECT_LINES, index + correctCount)
        : pickLine(WRONG_LINES, index + wrongCount)
      : "";

  const bigText = playful ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl";
  const optionPad = playful ? "px-5 py-5 text-lg" : "px-4 py-4 text-base";

  if (!mounted) return null;

  return createPortal(
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={`Lesson: ${lessonTitle}`}
      data-quest-theme={prefs.theme}
      data-quest-mode={prefs.mode}
      className="quest-surface fixed inset-0 z-[1000] flex h-[100dvh] flex-col overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)] outline-none"
    >
      <div aria-hidden="true" className="quest-glow pointer-events-none absolute inset-x-0 top-0 h-72" />

      {/* Header */}
      {phase !== "done" && phase !== "failed" && (
        <header className="relative z-10 mx-auto flex w-full max-w-2xl items-center gap-3 px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))] sm:gap-4 sm:pt-6">
          <button
            type="button"
            onClick={() => setConfirmQuit(true)}
            aria-label="Leave lesson"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--text-tertiary)] transition hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] focus-visible:ring-2 focus-visible:ring-[var(--q-accent)]"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-label="Lesson progress"
            className="h-4 flex-1 overflow-hidden rounded-full bg-[var(--bg-tertiary)]"
          >
            <div
              className="quest-bar h-full rounded-full bg-[var(--q-accent)] transition-[width] duration-500 ease-out"
              style={{ width: `${Math.max(progress, 4)}%` }}
            />
          </div>
          <div className="flex items-center gap-1 text-[var(--text-primary)]" aria-label={`${hearts} hearts left`}>
            {Array.from({ length: MAX_HEARTS }, (_, i) => (
              <HeartIcon key={i} filled={i < hearts} />
            ))}
          </div>
          <button
            type="button"
            onClick={() => update({ sound: !prefs.sound })}
            aria-label={prefs.sound ? "Mute sounds" : "Turn sounds on"}
            aria-pressed={prefs.sound}
            className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--text-tertiary)] transition hover:bg-[var(--bg-secondary)] sm:flex"
          >
            <span aria-hidden="true" className="text-lg">{prefs.sound ? "🔊" : "🔇"}</span>
          </button>
        </header>
      )}

      {/* Card area */}
      <main className="relative z-10 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-4 pb-6 pt-4 sm:pt-8">
          {phase !== "done" && phase !== "failed" && step && (
            <div key={`${step.id}-${index}`} className="quest-card flex flex-1 flex-col">
              {step.kind === "learn" && (
                <div className="flex flex-1 flex-col justify-center">
                  <div className="flex items-end gap-3">
                    <div className={playful ? "h-24 w-24 shrink-0" : "h-20 w-20 shrink-0"}>
                      <AstraMascot expression={astraMood} className="h-full w-full" />
                    </div>
                    <div className="mb-3 rounded-2xl rounded-bl-sm border border-[var(--border-primary)] bg-[var(--bg-secondary)] px-4 py-2 text-sm font-semibold text-[var(--text-secondary)]">
                      <span aria-hidden="true" className="mr-1">{step.emoji}</span>
                      {step.eyebrow}
                    </div>
                  </div>
                  <h2 className={`mt-5 font-semibold tracking-[-0.025em] ${playful ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl"}`}>
                    {step.title}
                  </h2>
                  <p className={`mt-4 whitespace-pre-line leading-relaxed text-[var(--text-secondary)] ${playful ? "text-xl" : "text-lg"}`}>
                    {step.body}
                  </p>
                  {step.code && <CodeBlock code={step.code.code} />}
                </div>
              )}

              {step.kind === "choice" && (
                <>
                  {step.code ? (
                    <>
                      <h2 className={`font-semibold leading-snug tracking-[-0.02em] ${bigText}`}>{step.lead}</h2>
                      <CodeBlock code={step.code} />
                      {step.ask && (
                        <h2 className={`mt-5 font-semibold leading-snug tracking-[-0.02em] ${bigText}`}>{step.ask}</h2>
                      )}
                    </>
                  ) : (
                    <h2 className={`font-semibold leading-snug tracking-[-0.02em] ${bigText}`}>{step.prompt}</h2>
                  )}
                  <div className="mt-6 grid gap-3" role="radiogroup" aria-label="Answer choices">
                    {step.options.map((option, i) => (
                      <OptionButton
                        key={i}
                        index={i}
                        label={option}
                        padding={optionPad}
                        state={optionState(phase, choice, i, step.answerIndex)}
                        onSelect={() => {
                          if (phase !== "answering") return;
                          setChoice(i);
                          playSfx("tap", sfx);
                        }}
                      />
                    ))}
                  </div>
                </>
              )}

              {step.kind === "fill" && (
                <>
                  <h2 className={`font-semibold tracking-[-0.02em] ${bigText}`}>{step.prompt}</h2>
                  <pre className="mt-5 overflow-x-auto rounded-2xl border border-white/10 bg-[#100f0e] p-4 font-mono text-[13px] leading-7 text-[#e7e1d6] sm:text-sm">
                    {step.before}
                    <span
                      className={`mx-0.5 inline-flex min-w-[3.5rem] items-center justify-center rounded-lg border-2 border-dashed px-2 align-middle text-sm font-semibold ${
                        choice === null
                          ? "border-[#8b8f96] text-transparent"
                          : phase === "feedback"
                            ? wasCorrect
                              ? "border-[#3ddc84] bg-[#3ddc84]/15 text-[#7dffb0]"
                              : "border-[#ff6b6b] bg-[#ff6b6b]/15 text-[#ff9a9a]"
                            : "border-[var(--q-accent)] bg-[var(--q-accent)]/15 text-[#ffd2c4]"
                      }`}
                    >
                      {choice === null ? "__" : step.options[choice]}
                    </span>
                    {step.after}
                  </pre>
                  <div className="mt-6 flex flex-wrap gap-3" role="radiogroup" aria-label="Pick the missing piece">
                    {step.options.map((option, i) => (
                      <button
                        key={i}
                        type="button"
                        role="radio"
                        aria-checked={choice === i}
                        disabled={phase !== "answering"}
                        onClick={() => {
                          setChoice(i);
                          playSfx("tap", sfx);
                        }}
                        className={`quest-chip rounded-2xl border-2 border-b-4 px-5 py-3 font-mono text-base font-semibold transition active:translate-y-0.5 active:border-b-2 ${
                          choice === i
                            ? "border-[var(--q-accent)] bg-[var(--q-accent)]/10 text-[var(--q-accent-text)]"
                            : "border-[var(--border-secondary)] bg-[var(--surface)] hover:bg-[var(--bg-secondary)]"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {step.kind === "order" && (
                <OrderStep
                  step={step}
                  placed={placed}
                  locked={phase !== "answering"}
                  result={phase === "feedback" ? wasCorrect : null}
                  heading={bigText}
                  onChange={(next) => {
                    setPlaced(next);
                    playSfx("tap", sfx);
                  }}
                />
              )}
            </div>
          )}

          {phase === "done" && (
            <FinishScreen
              lessonTitle={lessonTitle}
              alreadyCompleted={alreadyCompleted}
              xpReward={xpReward}
              accuracy={accuracy}
              heartsLeft={hearts}
              scored={plan.scoredCount}
              saving={saving}
              nextLessonTitle={nextLessonTitle}
              game={game}
              playful={playful}
              onNext={onNext}
              onClose={onClose}
              onOpenFullLesson={onOpenFullLesson}
            />
          )}

          {phase === "failed" && (
            <div className="quest-card flex flex-1 flex-col items-center justify-center text-center">
              <div className="h-40 w-40">
                <AstraMascot expression="thinking" className="h-full w-full" />
              </div>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em]">Out of hearts</h2>
              <p className="mt-3 max-w-sm text-lg leading-relaxed text-[var(--text-secondary)]">
                Totally fine. Everyone needs a second run. Read the lesson once more, then try again.
              </p>
              <div className="mt-8 flex w-full max-w-sm flex-col gap-3">
                <button type="button" onClick={restart} className="quest-btn quest-btn-primary">
                  Try again
                </button>
                <button type="button" onClick={onOpenFullLesson} className="quest-btn quest-btn-ghost">
                  Review the full lesson
                </button>
                <button type="button" onClick={onClose} className="py-2 text-sm font-semibold text-[var(--text-tertiary)] underline-offset-4 hover:underline">
                  Back to the path
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Action bar / feedback sheet */}
      {phase !== "done" && phase !== "failed" && step && (
        <footer
          className={`relative z-10 border-t px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 transition-colors duration-300 ${
            phase === "feedback"
              ? wasCorrect
                ? "border-[#3ddc84]/40 bg-[#e6f9ec] text-[#14532d] dark:bg-[#10281a] dark:text-[#b8f5cd]"
                : "border-[#ff6b6b]/40 bg-[#fdeaea] text-[#7f1d1d] dark:bg-[#2e1414] dark:text-[#ffc9c9]"
              : "border-[var(--border-primary)] bg-[var(--bg-primary)]"
          }`}
        >
          <div className="mx-auto flex w-full max-w-2xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            {phase === "feedback" && step.kind !== "learn" ? (
              <div className="quest-feedback flex min-w-0 flex-1 items-start gap-3" role="status" aria-live="polite">
                <div className="h-12 w-12 shrink-0">
                  <AstraMascot expression={wasCorrect ? "celebrating" : "thinking"} className="h-full w-full" />
                </div>
                <div className="min-w-0">
                  <p className="text-lg font-bold leading-tight">{feedbackLine}</p>
                  {!wasCorrect && (
                    <p className="mt-1 text-sm font-semibold">
                      Answer:{" "}
                      <span className="font-mono">
                        {step.kind === "order"
                          ? "shown above in green"
                          : step.options[step.answerIndex]}
                      </span>
                    </p>
                  )}
                  <p className="mt-1 text-sm leading-snug opacity-90">{step.explanation}</p>
                </div>
              </div>
            ) : (
              <span className="hidden flex-1 sm:block" aria-hidden="true" />
            )}
            <button
              type="button"
              onClick={onPrimary}
              disabled={phase === "answering" && !canCheck}
              className={`quest-btn shrink-0 sm:w-56 ${
                phase === "feedback"
                  ? wasCorrect
                    ? "quest-btn-correct"
                    : "quest-btn-wrong"
                  : "quest-btn-primary"
              }`}
            >
              {phase === "feedback" ? "Continue" : step.kind === "learn" ? "Got it" : "Check"}
            </button>
          </div>
        </footer>
      )}

      {burst > 0 && playful && <Confetti key={burst} count={28} />}

      {/* Leave confirmation */}
      {confirmQuit && (
        <div className="absolute inset-0 z-20 flex items-end justify-center bg-black/55 p-4 sm:items-center" role="alertdialog" aria-modal="true" aria-label="Leave this lesson?">
          <div className="quest-card w-full max-w-md rounded-3xl border border-[var(--border-primary)] bg-[var(--surface)] p-6 text-center shadow-2xl">
            <div className="mx-auto h-24 w-24">
              <AstraMascot expression="thinking" className="h-full w-full" />
            </div>
            <h3 className="mt-3 text-2xl font-semibold tracking-[-0.02em]">Leave this lesson?</h3>
            <p className="mt-2 text-[var(--text-secondary)]">You'll lose your progress on this run, but you can start it again anytime.</p>
            <div className="mt-6 grid gap-3">
              <button type="button" onClick={() => setConfirmQuit(false)} className="quest-btn quest-btn-primary">
                Keep going
              </button>
              <button type="button" onClick={onClose} className="py-2 text-sm font-bold text-[#e5484d]">
                End lesson
              </button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
}

function optionState(phase: Phase, choice: number | null, i: number, answer: number) {
  if (phase === "feedback") {
    if (i === answer) return "correct" as const;
    if (i === choice) return "wrong" as const;
    return "idle" as const;
  }
  return choice === i ? ("selected" as const) : ("idle" as const);
}

function OptionButton({
  index,
  label,
  padding,
  state,
  onSelect,
}: {
  index: number;
  label: string;
  padding: string;
  state: "idle" | "selected" | "correct" | "wrong";
  onSelect: () => void;
}) {
  const styles = {
    idle: "border-[var(--border-secondary)] bg-[var(--surface)] hover:bg-[var(--bg-secondary)]",
    selected: "border-[var(--q-accent)] bg-[var(--q-accent)]/10",
    correct: "border-[#3ddc84] bg-[#3ddc84]/15",
    wrong: "quest-shake border-[#ff6b6b] bg-[#ff6b6b]/15",
  }[state];
  return (
    <button
      type="button"
      role="radio"
      aria-checked={state === "selected" || state === "correct"}
      onClick={onSelect}
      className={`quest-option flex w-full items-center gap-4 rounded-2xl border-2 border-b-4 text-left font-semibold leading-snug transition active:translate-y-0.5 active:border-b-2 focus-visible:ring-2 focus-visible:ring-[var(--q-accent)] ${padding} ${styles}`}
    >
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 text-sm font-bold ${
          state === "selected"
            ? "border-[var(--q-accent)] text-[var(--q-accent-text)]"
            : state === "correct"
              ? "border-[#3ddc84] text-[#1f9d55]"
              : state === "wrong"
                ? "border-[#ff6b6b] text-[#d64545]"
                : "border-[var(--border-secondary)] text-[var(--text-tertiary)]"
        }`}
        aria-hidden="true"
      >
        {state === "correct" ? "✓" : state === "wrong" ? "✕" : index + 1}
      </span>
      <span className="min-w-0 flex-1 break-words">{label}</span>
    </button>
  );
}

function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-[#100f0e] p-4 font-mono text-[13px] leading-7 text-[#e7e1d6] sm:text-sm">
      {code}
    </pre>
  );
}

function OrderStep({
  step,
  placed,
  locked,
  result,
  heading,
  onChange,
}: {
  step: Extract<QuestStep, { kind: "order" }>;
  placed: number[];
  locked: boolean;
  result: boolean | null;
  heading: string;
  onChange: (next: number[]) => void;
}) {
  const remaining = step.lines.map((_, i) => i).filter((i) => !placed.includes(i));
  return (
    <>
      <h2 className={`font-semibold tracking-[-0.02em] ${heading}`}>{step.prompt}</h2>
      <p className="mt-2 text-sm text-[var(--text-tertiary)]">Tap a line to add it. Tap it again to take it back.</p>
      <ol
        aria-label="Your answer"
        className={`mt-5 min-h-[7.5rem] space-y-2 rounded-2xl border-2 border-dashed p-3 ${
          result === true ? "border-[#3ddc84]" : result === false ? "border-[#ff6b6b]" : "border-[var(--border-secondary)]"
        }`}
      >
        {placed.length === 0 && <li className="py-6 text-center text-sm text-[var(--text-tertiary)]">Your code goes here</li>}
        {placed.map((lineIndex, position) => (
          <li key={lineIndex}>
            <button
              type="button"
              disabled={locked}
              onClick={() => onChange(placed.filter((i) => i !== lineIndex))}
              aria-label={`Line ${position + 1}: ${step.lines[lineIndex].trim()}. Tap to remove.`}
              className="quest-chip w-full overflow-x-auto whitespace-pre rounded-xl border-2 border-b-4 border-[var(--border-secondary)] bg-[var(--surface)] px-4 py-3 text-left font-mono text-[13px] sm:text-sm"
            >
              {step.lines[lineIndex]}
            </button>
          </li>
        ))}
      </ol>
      {result === false && (
        <div className="mt-4 rounded-2xl border border-[#3ddc84]/50 bg-[#3ddc84]/10 p-3 font-mono text-[12px] leading-6 sm:text-[13px]">
          <p className="mb-1 font-sans text-xs font-bold uppercase tracking-wider text-[#1f9d55]">Correct order</p>
          <pre className="overflow-x-auto whitespace-pre">{step.solution.join("\n")}</pre>
        </div>
      )}
      <div className="mt-5 flex flex-col gap-2" aria-label="Available lines">
        {remaining.map((lineIndex) => (
          <button
            key={lineIndex}
            type="button"
            disabled={locked}
            onClick={() => onChange([...placed, lineIndex])}
            className="quest-chip w-full overflow-x-auto whitespace-pre rounded-xl border-2 border-b-4 border-[var(--border-secondary)] bg-[var(--surface)] px-4 py-3 text-left font-mono text-[13px] transition hover:bg-[var(--bg-secondary)] active:translate-y-0.5 active:border-b-2 sm:text-sm"
          >
            {step.lines[lineIndex]}
          </button>
        ))}
      </div>
    </>
  );
}

function FinishScreen({
  lessonTitle,
  alreadyCompleted,
  xpReward,
  accuracy,
  heartsLeft,
  scored,
  saving,
  nextLessonTitle,
  game,
  playful,
  onNext,
  onClose,
  onOpenFullLesson,
}: {
  lessonTitle: string;
  alreadyCompleted: boolean;
  xpReward: number;
  accuracy: number;
  heartsLeft: number;
  scored: number;
  saving: boolean;
  nextLessonTitle?: string | null;
  game: QuestGameSnapshot;
  playful: boolean;
  onNext?: () => void;
  onClose: () => void;
  onOpenFullLesson: () => void;
}) {
  const flawless = scored > 0 && accuracy === 100;
  const goalPct = game ? Math.min(100, Math.round(((game.dailyXpToday + (alreadyCompleted ? 0 : xpReward)) / game.dailyGoalXp) * 100)) : 0;
  return (
    <div className="quest-card relative flex flex-1 flex-col items-center justify-center text-center">
      <Confetti count={playful ? 110 : 80} />
      <div className="quest-pop h-44 w-44 sm:h-52 sm:w-52">
        <AstraMascot expression="celebrating" className="h-full w-full" />
      </div>
      <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
        {flawless ? "Flawless!" : "Lesson complete!"}
      </h2>
      <p className="mt-2 max-w-sm text-[var(--text-secondary)]">{lessonTitle}</p>

      <div className="mt-7 grid w-full max-w-md grid-cols-3 gap-3">
        <Stat tone="amber" label="XP earned" value={alreadyCompleted ? "Practice" : `+${xpReward}`} />
        <Stat tone="green" label="Accuracy" value={`${accuracy}%`} />
        <Stat tone="red" label="Hearts left" value={`${heartsLeft}/3`} />
      </div>

      {game && (
        <div className="mt-5 w-full max-w-md rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-4 text-left">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span>Daily goal</span>
            <span className="text-[var(--text-tertiary)]">{goalPct >= 100 ? "Goal reached! 🎉" : `${goalPct}%`}</span>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-[var(--bg-tertiary)]">
            <div className="h-full rounded-full bg-[var(--q-accent)] transition-all duration-700" style={{ width: `${Math.max(goalPct, 4)}%` }} />
          </div>
          {game.streakCurrent > 0 && (
            <p className="mt-3 text-sm text-[var(--text-secondary)]">
              🔥 {game.streakCurrent}-day streak. Come back tomorrow to keep it alive.
            </p>
          )}
        </div>
      )}

      <div className="mt-8 flex w-full max-w-md flex-col gap-3">
        {nextLessonTitle && onNext ? (
          <button type="button" onClick={onNext} disabled={saving} className="quest-btn quest-btn-primary">
            {saving ? "Saving..." : `Next: ${nextLessonTitle}`}
          </button>
        ) : (
          <button type="button" onClick={onClose} disabled={saving} className="quest-btn quest-btn-primary">
            {saving ? "Saving..." : "Back to the path"}
          </button>
        )}
        <div className="flex items-center justify-center gap-5 text-sm font-semibold text-[var(--text-tertiary)]">
          {nextLessonTitle && (
            <button type="button" onClick={onClose} className="underline-offset-4 hover:underline">
              Back to the path
            </button>
          )}
          <button type="button" onClick={onOpenFullLesson} className="underline-offset-4 hover:underline">
            Video and workspace
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone: "amber" | "green" | "red" }) {
  const color = { amber: "#ffb03b", green: "#3ddc84", red: "#ff6b6b" }[tone];
  return (
    <div className="overflow-hidden rounded-2xl border-2 text-center" style={{ borderColor: color }}>
      <p className="px-1 py-1 text-[10px] font-bold uppercase tracking-wider text-[#100f0e]" style={{ background: color }}>
        {label}
      </p>
      <p className="px-1 py-3 text-xl font-semibold">{value}</p>
    </div>
  );
}

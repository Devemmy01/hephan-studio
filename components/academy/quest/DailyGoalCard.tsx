"use client";

import { useState } from "react";
import { QuestPrefsMenu } from "@/components/academy/quest/QuestPrefsMenu";
import { DAILY_GOAL_OPTIONS } from "@/lib/academy-game-constants";
import type { AcademyGameState } from "@/lib/academy-game-state";

function Ring({ pct, children }: { pct: number; children: React.ReactNode }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-20 w-20 shrink-0">
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="40" cy="40" r={r} fill="none" strokeWidth="9" className="stroke-[var(--bg-tertiary)]" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          stroke="var(--q-accent)"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(1, pct / 100))}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-center">{children}</div>
    </div>
  );
}

/** Streak, daily-goal ring, freezes and the learning-style menu, shown above the lesson path. */
export function DailyGoalCard({
  game,
  onGoalChange,
}: {
  game: AcademyGameState | null;
  onGoalChange: (xp: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const goal = game?.dailyGoalXp ?? 50;
  const today = game?.dailyXpToday ?? 0;
  const pct = Math.round((today / goal) * 100);
  const reached = today >= goal;

  return (
    <section
      aria-label="Your daily progress"
      className="rounded-[1.75rem] border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-4 sm:p-5"
    >
      <div className="flex items-center gap-4">
        <Ring pct={pct}>
          <span className="text-sm font-bold leading-none">
            {Math.min(today, goal)}
            <span className="block text-[9px] font-semibold text-[var(--text-tertiary)]">of {goal} XP</span>
          </span>
        </Ring>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-tertiary)]">Daily goal</p>
          <p className="mt-1 text-lg font-semibold leading-tight tracking-[-0.02em]">
            {reached ? "Goal reached. Nice work! 🎉" : `${goal - today} XP to go today`}
          </p>
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            aria-expanded={editing}
            className="mt-1 text-xs font-semibold text-[var(--q-accent-text)] underline-offset-4 hover:underline"
          >
            {editing ? "Done" : "Change goal"}
          </button>
        </div>
        <div className="hidden shrink-0 sm:block">
          <QuestPrefsMenu />
        </div>
      </div>

      {editing && (
        <div className="quest-card mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Choose a daily goal">
          {DAILY_GOAL_OPTIONS.map((option) => (
            <button
              key={option.xp}
              type="button"
              role="radio"
              aria-checked={goal === option.xp}
              onClick={() => onGoalChange(option.xp)}
              className={`rounded-2xl border-2 border-b-4 px-3 py-3 text-left transition active:translate-y-0.5 ${
                goal === option.xp
                  ? "border-[var(--q-accent)] bg-[var(--q-accent)]/10"
                  : "border-[var(--border-secondary)] bg-[var(--surface)]"
              }`}
            >
              <span className="block text-sm font-bold">{option.label}</span>
              <span className="block text-xs text-[var(--text-tertiary)]">{option.xp} XP / day</span>
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3 py-1.5 font-semibold">
          <span aria-hidden="true">🔥</span>
          {game?.streakCurrent ?? 0}-day streak
        </span>
        <span
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3 py-1.5 font-semibold"
          title="A streak freeze protects your streak if you miss a day. You earn one every 7 days."
        >
          <span aria-hidden="true">🧊</span>
          {game?.streakFreezes ?? 0}/{game?.maxStreakFreezes ?? 2} freezes
        </span>
        {game && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3 py-1.5 font-semibold">
            <span aria-hidden="true">{game.league.emoji}</span>
            {game.league.name} league
          </span>
        )}
        <div className="ml-auto sm:hidden">
          <QuestPrefsMenu />
        </div>
      </div>
    </section>
  );
}

import {
  DAILY_GOAL_OPTIONS,
  leagueForXp,
  MAX_STREAK_FREEZES,
  weekKey,
} from "@/lib/academy-game-constants";
import type { IAcademyStudentDocument } from "@/models/AcademyStudent";

export type AcademyGameState = {
  dailyGoalXp: number;
  dailyXpToday: number;
  weeklyXp: number;
  streakCurrent: number;
  streakFreezes: number;
  maxStreakFreezes: number;
  practicedToday: boolean;
  xpTotal: number;
  league: { id: string; name: string; emoji: string; nextName: string | null; xpToNext: number | null };
  leaderboardVisible: boolean;
};

/** Plain, client-safe snapshot of a student's game state. Rolls stale day/week counters to zero. */
export function buildGameState(student: IAcademyStudentDocument): AcademyGameState {
  const g = student.gamification;
  const today = new Date().toISOString().slice(0, 10);
  const xpTotal = g?.xpTotal ?? 0;
  const { league, next } = leagueForXp(xpTotal);
  const goal = g?.dailyGoalXp ?? 50;
  return {
    dailyGoalXp: DAILY_GOAL_OPTIONS.some((option) => option.xp === goal) ? goal : 50,
    dailyXpToday: g?.dailyXp?.date === today ? (g.dailyXp.xp ?? 0) : 0,
    weeklyXp: g?.weeklyXp?.week === weekKey() ? (g.weeklyXp.xp ?? 0) : 0,
    streakCurrent: g?.streakCurrent ?? 0,
    streakFreezes: g?.streakFreezes ?? 0,
    maxStreakFreezes: MAX_STREAK_FREEZES,
    practicedToday: (g?.activeDates ?? []).includes(today),
    xpTotal,
    league: {
      id: league.id,
      name: league.name,
      emoji: league.emoji,
      nextName: next?.name ?? null,
      xpToNext: next ? Math.max(0, next.minXp - xpTotal) : null,
    },
    leaderboardVisible: g?.leaderboardVisible !== false,
  };
}

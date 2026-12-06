// Client-safe game constants and pure helpers (no database imports).

/** ISO-8601 week key (UTC), e.g. "2026-W45". */
export function weekKey(date: Date = new Date()) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = Date.UTC(d.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((d.getTime() - yearStart) / 86_400_000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

export const DAILY_GOAL_OPTIONS = [
  { xp: 20, label: "Casual" },
  { xp: 50, label: "Regular" },
  { xp: 100, label: "Serious" },
  { xp: 150, label: "Intense" },
] as const;

export const MAX_STREAK_FREEZES = 2;

/** Leagues are decided by lifetime XP; students compete inside their own league each week. */
export const LEAGUES = [
  { id: "bronze", name: "Bronze", minXp: 0, emoji: "🥉" },
  { id: "silver", name: "Silver", minXp: 1000, emoji: "🥈" },
  { id: "gold", name: "Gold", minXp: 3000, emoji: "🥇" },
  { id: "sapphire", name: "Sapphire", minXp: 6000, emoji: "💠" },
  { id: "diamond", name: "Diamond", minXp: 10000, emoji: "💎" },
] as const;

export function leagueForXp(xpTotal: number) {
  let current: (typeof LEAGUES)[number] = LEAGUES[0];
  for (const league of LEAGUES) if (xpTotal >= league.minXp) current = league;
  const index = LEAGUES.findIndex((league) => league.id === current.id);
  const next = LEAGUES[index + 1] ?? null;
  return { league: current, index, next };
}

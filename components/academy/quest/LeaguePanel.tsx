"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useQuestPrefs } from "@/components/academy/quest/useQuestPrefs";
import { LEAGUES } from "@/lib/academy-game-constants";
import type { AcademyGameState } from "@/lib/academy-game-state";

type Row = { uid: string; rank: number; name: string; avatarUrl?: string; weeklyXp: number; streak: number; you: boolean };
type Board = { rows: Row[]; league: { id: string; name: string; emoji: string }; hidden: boolean };

export function LeaguePanel({ token, referralCode }: { token: string; referralCode?: string }) {
  const { prefs } = useQuestPrefs();
  const [scope, setScope] = useState<"league" | "buddies">("league");
  const [board, setBoard] = useState<Board | null>(null);
  const [game, setGame] = useState<AcademyGameState | null>(null);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const headers = useCallback(() => ({ Authorization: `Bearer ${token}`, "Content-Type": "application/json" }), [token]);

  const load = useCallback(
    async (nextScope: "league" | "buddies") => {
      if (!token) return;
      setError("");
      try {
        const [boardRes, gameRes] = await Promise.all([
          fetch(`/api/academy/leaderboard?scope=${nextScope}`, { headers: headers() }),
          fetch("/api/academy/game", { headers: headers() }),
        ]);
        const boardJson = await boardRes.json();
        if (!boardRes.ok) throw new Error(boardJson.error ?? "Could not load the leaderboard.");
        setBoard(boardJson);
        const gameJson = await gameRes.json().catch(() => null);
        if (gameJson?.game) setGame(gameJson.game);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load the leaderboard.");
      }
    },
    [token, headers],
  );

  useEffect(() => {
    void load(scope);
  }, [scope, load]);

  async function addBuddy(event: FormEvent) {
    event.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/academy/buddies", { method: "POST", headers: headers(), body: JSON.stringify({ code }) });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? "Could not add that buddy.");
      setMessage(`${json.name} is now your study buddy. 🎉`);
      setCode("");
      await load("buddies");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not add that buddy.");
    } finally {
      setBusy(false);
    }
  }

  async function removeBuddy(uid: string) {
    await fetch("/api/academy/buddies", { method: "DELETE", headers: headers(), body: JSON.stringify({ uid }) });
    await load("buddies");
  }

  async function toggleVisibility() {
    const next = !(game?.leaderboardVisible ?? true);
    setGame((g) => (g ? { ...g, leaderboardVisible: next } : g));
    await fetch("/api/academy/game", { method: "PATCH", headers: headers(), body: JSON.stringify({ leaderboardVisible: next }) });
    await load(scope);
  }

  const league = game?.league ?? board?.league;
  const leagueIndex = LEAGUES.findIndex((l) => l.id === league?.id);

  return (
    <section
      data-quest-theme={prefs.theme}
      className="rounded-[1.75rem] border border-black/[0.08] bg-white/75 p-5 shadow-sm dark:border-white/[0.08] dark:bg-coal sm:p-7"
    >
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--q-accent-text)]">Weekly league</p>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold tracking-[-0.03em]">
          <span aria-hidden="true">{league?.emoji ?? "🥉"}</span> {league?.name ?? "Bronze"} league
        </h2>
        <div className="inline-flex rounded-full bg-[var(--bg-secondary)] p-1" role="tablist" aria-label="Leaderboard scope">
          {(["league", "buddies"] as const).map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={scope === s}
              type="button"
              onClick={() => setScope(s)}
              style={scope === s ? { color: "#fff" } : undefined}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${scope === s ? "bg-[var(--q-accent)]" : "text-[var(--text-secondary)]"}`}
            >
              {s === "league" ? "League" : "Study buddies"}
            </button>
          ))}
        </div>
      </div>

      <ol className="mt-4 flex gap-1.5 overflow-x-auto pb-1" aria-label="League ladder">
        {LEAGUES.map((l, i) => (
          <li
            key={l.id}
            style={i === leagueIndex ? { color: "#fff" } : undefined}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
              i === leagueIndex ? "bg-[var(--q-accent)]" : i < leagueIndex ? "bg-[var(--bg-secondary)]" : "border border-dashed border-[var(--border-secondary)] text-[var(--text-tertiary)]"
            }`}
          >
            <span aria-hidden="true">{l.emoji}</span>
            {l.name}
          </li>
        ))}
      </ol>
      {game?.league.nextName && game.league.xpToNext !== null && (
        <p className="mt-2 text-xs text-[var(--text-tertiary)]">
          {game.league.xpToNext} XP to reach {game.league.nextName}. Rankings reset every Monday.
        </p>
      )}

      {error && <p className="mt-4 rounded-2xl bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-200">{error}</p>}

      <ul className="mt-5 space-y-2">
        {board?.rows.map((row) => (
          <li
            key={row.uid}
            className={`flex items-center gap-3 rounded-2xl border-2 px-3 py-2.5 ${
              row.you ? "border-[var(--q-accent)] bg-[var(--q-accent)]/10" : "border-transparent bg-[var(--bg-secondary)]"
            }`}
          >
            <span className={`w-7 shrink-0 text-center text-sm font-bold ${row.rank <= 3 ? "text-lg" : "text-[var(--text-tertiary)]"}`}>
              {row.rank === 1 ? "🥇" : row.rank === 2 ? "🥈" : row.rank === 3 ? "🥉" : row.rank}
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element -- small decorative avatar from /public */}
            <img src={row.avatarUrl || "/pp1.png"} alt="" className="h-10 w-10 shrink-0 rounded-full bg-[var(--bg-tertiary)] object-cover" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">
                {row.you ? "You" : row.name}
              </span>
              <span className="block text-xs text-[var(--text-tertiary)]">🔥 {row.streak}-day streak</span>
            </span>
            <span className="shrink-0 text-sm font-bold">{row.weeklyXp} XP</span>
            {scope === "buddies" && !row.you && (
              <button type="button" onClick={() => void removeBuddy(row.uid)} aria-label={`Remove ${row.name}`} className="shrink-0 rounded-full p-2 text-xs text-[var(--text-tertiary)] hover:bg-[var(--bg-tertiary)]">
                ✕
              </button>
            )}
          </li>
        ))}
        {board && board.rows.length <= 1 && (
          <li className="rounded-2xl border border-dashed border-[var(--border-secondary)] p-4 text-sm text-[var(--text-secondary)]">
            {scope === "league"
              ? "Be the first on this week's board. Finish a lesson to earn XP and climb."
              : "Add a friend with their invite code and cheer each other's streaks on."}
          </li>
        )}
      </ul>

      {scope === "buddies" && (
        <form onSubmit={addBuddy} className="mt-5">
          <label htmlFor="buddy-code" className="text-sm font-semibold">
            Add a study buddy
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              id="buddy-code"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Their invite code"
              maxLength={32}
              className="h-12 min-w-0 flex-1 rounded-2xl border-2 border-[var(--border-secondary)] bg-[var(--surface)] px-4 text-base outline-none focus:border-[var(--q-accent)]"
            />
            <button type="submit" disabled={busy || !code.trim()} className="quest-btn quest-btn-primary sm:w-40">
              Add
            </button>
          </div>
          {referralCode && (
            <p className="mt-2 text-xs text-[var(--text-tertiary)]">
              Your invite code: <span className="font-mono font-bold text-[var(--text-primary)]">{referralCode}</span>
            </p>
          )}
          {message && <p role="status" className="mt-2 text-sm font-semibold">{message}</p>}
        </form>
      )}

      <button
        type="button"
        role="switch"
        aria-checked={game?.leaderboardVisible ?? true}
        onClick={() => void toggleVisibility()}
        className="mt-6 flex w-full items-center justify-between rounded-2xl border border-[var(--border-primary)] px-4 py-3 text-left text-sm"
      >
        <span>
          <span className="block font-semibold">Show me on the public league board</span>
          <span className="block text-xs text-[var(--text-tertiary)]">Only your first name and avatar are ever shown.</span>
        </span>
        <span className={`relative ml-3 h-6 w-11 shrink-0 rounded-full transition ${(game?.leaderboardVisible ?? true) ? "bg-[var(--q-accent)]" : "bg-[var(--bg-tertiary)]"}`}>
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${(game?.leaderboardVisible ?? true) ? "left-[1.375rem]" : "left-0.5"}`} />
        </span>
      </button>
    </section>
  );
}

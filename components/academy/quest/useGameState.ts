"use client";

import { useCallback, useEffect, useState } from "react";
import type { AcademyGameState } from "@/lib/academy-game-state";

/** Daily goal / streak freeze / league snapshot for the signed-in student. */
export function useGameState(token: string) {
  const [game, setGame] = useState<AcademyGameState | null>(null);

  const refresh = useCallback(async () => {
    if (!token) return;
    try {
      const response = await fetch("/api/academy/game", { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) return;
      const payload = (await response.json()) as { game?: AcademyGameState };
      if (payload.game) setGame(payload.game);
    } catch {
      /* the path still works without game stats */
    }
  }, [token]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const setDailyGoal = useCallback(
    async (dailyGoalXp: number) => {
      if (!token) return;
      setGame((g) => (g ? { ...g, dailyGoalXp } : g));
      try {
        const response = await fetch("/api/academy/game", {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ dailyGoalXp }),
        });
        const payload = (await response.json()) as { game?: AcademyGameState };
        if (payload.game) setGame(payload.game);
      } catch {
        void refresh();
      }
    },
    [token, refresh],
  );

  return { game, refresh, setDailyGoal };
}

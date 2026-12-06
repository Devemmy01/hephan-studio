"use client";

import { useCallback, useEffect, useState } from "react";

export type QuestTheme = "sunrise" | "ocean" | "jungle" | "galaxy";
export type QuestMode = "classic" | "playful";

export type QuestPrefs = { theme: QuestTheme; mode: QuestMode; sound: boolean };

export const QUEST_THEMES: Array<{ id: QuestTheme; label: string; emoji: string }> = [
  { id: "sunrise", label: "Sunrise", emoji: "🌅" },
  { id: "ocean", label: "Ocean", emoji: "🌊" },
  { id: "jungle", label: "Jungle", emoji: "🌿" },
  { id: "galaxy", label: "Galaxy", emoji: "🪐" },
];

const KEY = "hephan-quest-prefs";
const DEFAULTS: QuestPrefs = { theme: "sunrise", mode: "classic", sound: true };
const listeners = new Set<(p: QuestPrefs) => void>();

function read(): QuestPrefs {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<QuestPrefs>;
    return {
      theme: QUEST_THEMES.some((t) => t.id === parsed.theme) ? (parsed.theme as QuestTheme) : DEFAULTS.theme,
      mode: parsed.mode === "playful" ? "playful" : "classic",
      sound: parsed.sound !== false,
    };
  } catch {
    return DEFAULTS;
  }
}

/** Per-device learning preferences (theme, playful mode, sound). Shared across components. */
export function useQuestPrefs() {
  const [prefs, setPrefsState] = useState<QuestPrefs>(DEFAULTS);

  useEffect(() => {
    setPrefsState(read());
    const listener = (p: QuestPrefs) => setPrefsState(p);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const update = useCallback((patch: Partial<QuestPrefs>) => {
    const next = { ...read(), ...patch };
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable: preferences just won't persist */
    }
    listeners.forEach((l) => l(next));
  }, []);

  return { prefs, update };
}

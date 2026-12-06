"use client";

import { useEffect, useRef, useState } from "react";
import { QUEST_THEMES, useQuestPrefs } from "@/components/academy/quest/useQuestPrefs";

/** Learning-style menu: colour theme, playful (big and bouncy) mode, and sound. */
export function QuestPrefsMenu() {
  const { prefs, update } = useQuestPrefs();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative" data-quest-theme={prefs.theme}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--border-secondary)] bg-[var(--surface)] px-4 text-sm font-semibold transition hover:border-[var(--q-accent)]"
      >
        <span aria-hidden="true">🎨</span>
        Style
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Learning style"
          className="quest-card absolute right-0 z-30 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-3xl border border-[var(--border-primary)] bg-[var(--surface)] p-4 shadow-2xl"
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-tertiary)]">Colour</p>
          <div className="mt-2 grid grid-cols-4 gap-2" role="radiogroup" aria-label="Colour theme">
            {QUEST_THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                role="radio"
                aria-checked={prefs.theme === theme.id}
                onClick={() => update({ theme: theme.id })}
                className={`flex flex-col items-center gap-1 rounded-2xl border-2 px-1 py-2 text-xs font-semibold ${
                  prefs.theme === theme.id ? "border-[var(--q-accent)] bg-[var(--q-accent)]/10" : "border-[var(--border-primary)]"
                }`}
              >
                <span className="text-xl" aria-hidden="true">{theme.emoji}</span>
                {theme.label}
              </button>
            ))}
          </div>

          <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-tertiary)]">Mode</p>
          <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Learning mode">
            {(
              [
                { id: "classic", label: "Classic", hint: "Clean and calm" },
                { id: "playful", label: "Playful", hint: "Big, bouncy, confetti" },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                role="radio"
                aria-checked={prefs.mode === mode.id}
                onClick={() => update({ mode: mode.id })}
                className={`rounded-2xl border-2 px-3 py-2 text-left ${
                  prefs.mode === mode.id ? "border-[var(--q-accent)] bg-[var(--q-accent)]/10" : "border-[var(--border-primary)]"
                }`}
              >
                <span className="block text-sm font-bold">{mode.label}</span>
                <span className="block text-[11px] text-[var(--text-tertiary)]">{mode.hint}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={prefs.sound}
            onClick={() => update({ sound: !prefs.sound })}
            className="mt-4 flex w-full items-center justify-between rounded-2xl border border-[var(--border-primary)] px-4 py-3 text-sm font-semibold"
          >
            <span>
              <span aria-hidden="true" className="mr-2">{prefs.sound ? "🔊" : "🔇"}</span>
              Sound effects
            </span>
            <span className={`relative h-6 w-11 rounded-full transition ${prefs.sound ? "bg-[var(--q-accent)]" : "bg-[var(--bg-tertiary)]"}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${prefs.sound ? "left-[1.375rem]" : "left-0.5"}`} />
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

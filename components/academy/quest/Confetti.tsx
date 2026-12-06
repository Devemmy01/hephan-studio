"use client";

import { useMemo } from "react";

const COLORS = ["#FF4B1F", "#FFB03B", "#4FD8C4", "#7C5CFF", "#FF6FB5", "#3DDC84"];

/** Pure-CSS confetti burst. Hidden for users who prefer reduced motion (see globals.css). */
export function Confetti({ count = 70 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        duration: 2.2 + Math.random() * 1.8,
        drift: (Math.random() - 0.5) * 220,
        rotate: Math.random() * 720,
        color: COLORS[i % COLORS.length],
        size: 6 + Math.random() * 7,
        round: i % 3 === 0,
      })),
    [count],
  );
  return (
    <div aria-hidden="true" className="quest-confetti pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.round ? p.size : p.size * 0.5,
            background: p.color,
            borderRadius: p.round ? 999 : 2,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            ["--drift" as string]: `${p.drift}px`,
            ["--spin" as string]: `${p.rotate}deg`,
          }}
        />
      ))}
    </div>
  );
}

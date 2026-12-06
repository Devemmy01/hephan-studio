/**
 * Building blocks for the dark "product stage" pictures (homepage hero,
 * Academy page). Pure markup: no JavaScript. Sizes use container query units
 * (cqw), so each picture scales as one piece. Stage-level parts are sized
 * against the stage; device parts (phones, cards) are sized against themselves.
 */

import type { ReactNode } from "react";

export function Dot({ color }: { color: string }) {
  return <span className="inline-block h-[0.85cqw] w-[0.85cqw] rounded-full" style={{ background: color }} />;
}

export function Check({ size = "1.5cqw", color = "#4FD8C4" }: { size?: string; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" style={{ width: size, height: size }} fill="none" aria-hidden="true">
      <path d="m5 12.5 4.2 4L19 7" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Flame({ size }: { size: string }) {
  return (
    <svg viewBox="0 0 24 24" style={{ width: size, height: size }} aria-hidden="true">
      <path fill="#FF4B1F" d="M12.5 2c.4 3-1.2 4.6-2.6 6.2C8.6 9.7 7 11.3 7 14a5 5 0 0 0 10 0c0-1.5-.6-2.7-1.4-3.7-.3 1-.9 1.7-1.7 2 .6-3.5-.2-7.5-1.4-10.3Z" />
      <path fill="#FFB03B" d="M12 22a3.5 3.5 0 0 1-3.5-3.5c0-1.8 1.3-2.7 2.2-3.8.4 1 1 1.5 1.8 1.7-.1-1 .2-1.7.6-2.4.8.8 1.4 1.8 1.4 3A3.5 3.5 0 0 1 12 22Z" />
    </svg>
  );
}

export function StageSymbol({ size }: { size: string }) {
  return (
    <svg viewBox="0 0 120 120" style={{ width: size, height: size }} aria-hidden="true">
      <g fill="none" stroke="#F2EDE5" strokeWidth="18">
        <path d="M30 104V24" />
        <path d="M30 76H44L56 64H90" />
        <path d="M90 104V36" />
      </g>
      <circle cx="30" cy="18" r="12" fill="#F2EDE5" />
      <circle cx="90" cy="25" r="10.5" fill="none" stroke="#FF4B1F" strokeWidth="9" />
    </svg>
  );
}

/** The Academy learning path, as it appears in the product. */
export function AcademyWindow() {
  const nodes: Array<{ x: number; state: "done" | "current" | "locked" }> = [
    { x: 0, state: "done" },
    { x: 5, state: "done" },
    { x: 8, state: "done" },
    { x: 5, state: "current" },
    { x: 0, state: "locked" },
  ];
  return (
    <div className="absolute left-[4%] top-[8%] h-[84%] w-[66%] overflow-hidden rounded-[1.6cqw] border border-white/10 bg-[#141210] shadow-[0_4cqw_8cqw_rgba(0,0,0,0.55)]">
      <div className="flex h-[3.8cqw] items-center gap-[0.7cqw] border-b border-white/[0.08] px-[1.6cqw]">
        <Dot color="#FF5F57" />
        <Dot color="#FEBC2E" />
        <Dot color="#28C840" />
        <div className="ml-[2cqw] flex h-[2.2cqw] flex-1 items-center rounded-full bg-white/[0.05] px-[1.2cqw] font-mono text-[0.95cqw] text-[#8B8F96]">
          hephanstudio.com/academy
        </div>
      </div>
      <div className="grid h-[calc(100%-3.8cqw)] grid-cols-[13cqw_1fr_17cqw]">
        {/* sidebar */}
        <div className="border-r border-white/[0.07] px-[1.4cqw] py-[1.8cqw]">
          <StageSymbol size="2.6cqw" />
          <div className="mt-[2.4cqw] space-y-[0.6cqw] text-[1.05cqw] text-[#8B8F96]">
            {["Learn", "Practice", "Rewards", "Leagues"].map((item, i) => (
              <div
                key={item}
                className={`rounded-[0.8cqw] px-[1cqw] py-[0.7cqw] ${i === 0 ? "bg-white/[0.07] font-semibold text-[#F2EDE5]" : ""}`}
              >
                {item}
              </div>
            ))}
          </div>
        </div>
        {/* path */}
        <div className="relative px-[2.4cqw] py-[2cqw]">
          <p className="font-mono text-[0.85cqw] uppercase tracking-[0.12em] text-[#FF4B1F]">Module 3</p>
          <p className="mt-[0.5cqw] font-display text-[2.1cqw] font-semibold tracking-[-0.03em] text-[#F2EDE5]">
            Making decisions
          </p>
          <div className="mt-[1.2cqw] h-[0.6cqw] w-[70%] overflow-hidden rounded-full bg-white/[0.08]">
            <div className="h-full w-[60%] rounded-full bg-gradient-to-r from-[#FF4B1F] to-[#FFB03B]" />
          </div>
          <div className="relative mt-[2.4cqw]">
            {nodes.map((node, i) => {
              const styles =
                node.state === "done"
                  ? "bg-[#FFC23D] border-[#D99A00]"
                  : node.state === "current"
                    ? "bg-[#FF4B1F] border-[#C0300B] shadow-[0_0_0_1cqw_rgba(255,75,31,0.18)]"
                    : "bg-[#26231F] border-[#3A3631]";
              return (
                <div
                  key={i}
                  className={`absolute flex h-[4cqw] w-[4cqw] items-center justify-center rounded-full border-[0.3cqw] border-b-[0.6cqw] ${styles}`}
                  style={{ left: `${12 + node.x}cqw`, top: `${i * 5.1}cqw` }}
                >
                  {node.state === "done" && <Check size="2cqw" color="#4A3300" />}
                  {node.state === "current" && (
                    <svg viewBox="0 0 24 24" style={{ width: "1.8cqw", height: "1.8cqw" }} aria-hidden="true">
                      <path fill="#fff" d="M8 5.5v13a1 1 0 0 0 1.55.83l10-6.5a1 1 0 0 0 0-1.66l-10-6.5A1 1 0 0 0 8 5.5Z" />
                    </svg>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        {/* goal */}
        <div className="border-l border-white/[0.07] px-[1.6cqw] py-[2cqw]">
          <p className="font-mono text-[0.85cqw] uppercase tracking-[0.12em] text-[#8B8F96]">Daily goal</p>
          <div className="relative mt-[1.4cqw] h-[9cqw] w-[9cqw]">
            <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(242,237,229,0.08)" strokeWidth="8" />
              <circle cx="40" cy="40" r="32" fill="none" stroke="#FF4B1F" strokeWidth="8" strokeLinecap="round" strokeDasharray="201" strokeDashoffset="40" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-[1.8cqw] font-semibold text-[#F2EDE5]">40</span>
              <span className="text-[0.8cqw] text-[#8B8F96]">of 50 XP</span>
            </div>
          </div>
          <div className="mt-[1.6cqw] space-y-[0.7cqw]">
            <div className="flex items-center gap-[0.6cqw] rounded-full bg-white/[0.05] px-[1cqw] py-[0.6cqw] text-[1cqw] font-semibold text-[#F2EDE5]">
              <Flame size="1.4cqw" /> 7-day streak
            </div>
            <div className="flex items-center gap-[0.6cqw] rounded-full bg-white/[0.05] px-[1cqw] py-[0.6cqw] text-[1cqw] font-semibold text-[#F2EDE5]">
              <span className="h-[1cqw] w-[1cqw] rounded-full bg-[#C7CBD1]" /> Silver league
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


/** The dark stage itself: grid, glows, and separate desktop and phone compositions. */
export function StageFrame({
  label,
  desktop,
  mobile,
  glow = "rgba(255,75,31,0.32)",
}: {
  label: string;
  desktop: ReactNode;
  mobile: ReactNode;
  glow?: string;
}) {
  return (
    <figure aria-label={label} className="relative">
      <div
        className="relative hidden aspect-[16/9.4] overflow-hidden rounded-stage border border-white/10 bg-forge sm:block"
        style={{ containerType: "inline-size" }}
      >
        <div aria-hidden="true" className="mk-grid-dark mk-fade-y absolute inset-0 opacity-70" />
        <div aria-hidden="true" className="absolute -right-[10%] -top-[30%] h-[90%] w-[60%] rounded-full" style={{ background: `radial-gradient(closest-side, ${glow}, transparent)` }} />
        <div aria-hidden="true" className="absolute -bottom-[40%] left-[10%] h-[80%] w-[50%] rounded-full bg-[radial-gradient(closest-side,rgba(255,176,59,0.12),transparent)]" />
        {desktop}
      </div>
      <div className="relative aspect-[4/4.9] overflow-hidden rounded-[28px] border border-white/10 bg-forge sm:hidden">
        <div aria-hidden="true" className="mk-grid-dark mk-fade-y absolute inset-0 opacity-70" />
        <div aria-hidden="true" className="absolute -right-1/4 -top-1/4 h-3/4 w-3/4 rounded-full" style={{ background: `radial-gradient(closest-side, ${glow}, transparent)` }} />
        {mobile}
      </div>
    </figure>
  );
}

/** A phone shell; contents are sized against the phone's own width. */
export function PhoneShell({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className={className} style={{ containerType: "inline-size" }}>
      <div className="aspect-[1/2.05] overflow-hidden rounded-[13cqw] border-[1.6cqw] border-[#2C2925] bg-[#0E0D0C] shadow-[0_18cqw_40cqw_rgba(0,0,0,0.6)]">
        <div className="mx-auto mt-[4.5cqw] h-[7cqw] w-[32cqw] rounded-full bg-[#1D1B18]" />
        {children}
      </div>
    </div>
  );
}

/** A floating card; contents are sized against the card's own width. */
export function FloatCard({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div className={className} style={{ containerType: "inline-size" }}>
      <div className="rounded-[6cqw] border border-white/10 bg-[#161412]/95 p-[7cqw] shadow-[0_14cqw_30cqw_rgba(0,0,0,0.55)] backdrop-blur">
        {children}
      </div>
    </div>
  );
}

/** Hephan Academy lesson, answered correctly (inside a PhoneShell). */
export function AcademyLessonScreen() {
  return (
    <div className="px-[7cqw] pt-[7cqw]">
      <div className="flex items-center gap-[3cqw]">
        <span className="text-[5cqw] leading-none text-[#8B8F96]">×</span>
        <div className="h-[3.4cqw] flex-1 overflow-hidden rounded-full bg-white/[0.08]">
          <div className="h-full w-[72%] rounded-full bg-[#FF4B1F]" />
        </div>
        <span className="text-[4.4cqw] text-[#FF6B6B]">♥♥♥</span>
      </div>
      <p className="mt-[8cqw] font-display text-[7.6cqw] font-semibold leading-[1.15] tracking-[-0.03em] text-[#F2EDE5]">
        What does an <span className="text-[#FF4B1F]">if</span> statement check?
      </p>
      <div className="mt-[6cqw] space-y-[3cqw]">
        {["A condition", "A file name", "A loop count"].map((option, i) => (
          <div
            key={option}
            className={`flex items-center gap-[3cqw] rounded-[4cqw] border-[0.8cqw] border-b-[1.6cqw] px-[3.5cqw] py-[3cqw] text-[4.4cqw] font-semibold ${
              i === 0 ? "border-[#3DDC84] bg-[#3DDC84]/10 text-[#F2EDE5]" : "border-[#3A3631] text-[#C9C4BB]"
            }`}
          >
            <span
              className={`flex h-[7cqw] w-[7cqw] items-center justify-center rounded-[2cqw] border-[0.7cqw] text-[3.6cqw] ${
                i === 0 ? "border-[#3DDC84] text-[#3DDC84]" : "border-[#3A3631] text-[#8B8F96]"
              }`}
            >
              {i === 0 ? "✓" : i + 1}
            </span>
            {option}
          </div>
        ))}
      </div>
      <div className="mt-[8cqw] rounded-[4cqw] bg-[#10281A] p-[4.5cqw]">
        <p className="text-[4.8cqw] font-semibold text-[#B8F5CD]">Brilliant! +50 XP</p>
        <div className="mt-[3.5cqw] flex h-[11cqw] items-center justify-center rounded-[3.5cqw] bg-[#3DDC84] text-[4cqw] font-bold uppercase tracking-wide text-[#0E1B13]">
          Continue
        </div>
      </div>
    </div>
  );
}

/** Today's progress: daily goal, streak, league (inside a FloatCard). */
export function ProgressCardBody() {
  return (
    <>
      <div className="flex items-center justify-between">
        <p className="font-mono text-[3.8cqw] uppercase tracking-[0.12em] text-[#8B8F96]">Today</p>
        <span className="rounded-full bg-[#FFB03B]/15 px-[4cqw] py-[1.6cqw] text-[3.8cqw] font-semibold text-[#FFB03B]">+50 XP</span>
      </div>
      <p className="mt-[5cqw] text-[4.6cqw] font-semibold text-[#F2EDE5]">Daily goal</p>
      <div className="mt-[2.5cqw] h-[3cqw] overflow-hidden rounded-full bg-white/[0.08]">
        <div className="h-full w-[80%] rounded-full bg-gradient-to-r from-[#FF4B1F] to-[#FFB03B]" />
      </div>
      <p className="mt-[2cqw] font-mono text-[3.6cqw] text-[#8B8F96]">40 of 50 XP</p>
      <div className="mt-[5cqw] flex items-center justify-between border-t border-white/[0.08] pt-[4.5cqw] text-[4.4cqw] text-[#F2EDE5]">
        <span className="flex items-center gap-[2cqw]">
          <Flame size="5.5cqw" /> 7-day streak
        </span>
        <span className="flex items-center gap-[2cqw] text-[#C7CBD1]">
          <span className="h-[3.6cqw] w-[3.6cqw] rounded-full bg-[#C7CBD1]" /> Silver
        </span>
      </div>
    </>
  );
}

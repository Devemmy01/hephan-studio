import { HephanSymbol } from "@/components/Logo";

/* Small, static illustrations for the homepage. Dark panels in both themes. */

export function WebsiteVisual() {
  return (
    <div className="w-[86%] max-w-[300px] overflow-hidden rounded-2xl border border-white/10 bg-[#161412] shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
      <div className="flex h-8 items-center gap-1.5 border-b border-white/[0.08] px-3">
        <span className="h-2 w-2 rounded-full bg-[#FF5F57]" />
        <span className="h-2 w-2 rounded-full bg-[#FEBC2E]" />
        <span className="h-2 w-2 rounded-full bg-[#28C840]" />
      </div>
      <div className="grid grid-cols-[1.2fr_1fr] gap-3 p-4">
        <div>
          <div className="h-2 w-10 rounded-full bg-[#FF4B1F]" />
          <div className="mt-3 h-3.5 w-full rounded bg-[#F2EDE5]" />
          <div className="mt-1.5 h-3.5 w-3/4 rounded bg-[#F2EDE5]" />
          <div className="mt-3 h-1.5 w-full rounded-full bg-white/15" />
          <div className="mt-1.5 h-1.5 w-5/6 rounded-full bg-white/15" />
          <div className="mt-4 h-6 w-20 rounded-full bg-[#FF4B1F]" />
        </div>
        <div className="rounded-xl bg-gradient-to-br from-[#FF4B1F] to-[#FFB03B]" />
      </div>
    </div>
  );
}

export function WebAppVisual() {
  const bars = [38, 56, 44, 70, 62, 88];
  return (
    <div className="w-[86%] max-w-[300px] overflow-hidden rounded-2xl border border-white/10 bg-[#161412] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
      <div className="grid grid-cols-3 gap-2">
        {["Orders", "Active", "Revenue"].map((label, i) => (
          <div key={label} className="rounded-lg bg-white/[0.05] p-2">
            <div className="h-1.5 w-8 rounded-full bg-white/20" />
            <div className={`mt-2 h-2.5 rounded ${i === 2 ? "w-10 bg-[#4FD8C4]" : "w-8 bg-[#F2EDE5]"}`} />
          </div>
        ))}
      </div>
      <div className="mt-4 flex h-24 items-end gap-2">
        {bars.map((h, i) => (
          <div key={i} className={`flex-1 rounded-t ${i === bars.length - 1 ? "bg-[#FF4B1F]" : "bg-white/[0.12]"}`} style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  );
}

export function MobileVisual() {
  return (
    <div className="h-[220px] w-[118px] overflow-hidden rounded-[26px] border-[3px] border-[#2C2925] bg-[#0E0D0C] p-3 shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
      <div className="mx-auto h-1.5 w-10 rounded-full bg-[#26231F]" />
      <div className="mt-3 h-14 rounded-xl bg-gradient-to-br from-[#FF4B1F] to-[#FFB03B]" />
      <div className="mt-3 space-y-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-2 rounded-lg bg-white/[0.05] p-1.5">
            <span className={`h-5 w-5 rounded-md ${["bg-[#4FD8C4]", "bg-[#FFB03B]", "bg-[#FF4B1F]"][i]}`} />
            <span className="h-1.5 flex-1 rounded-full bg-white/20" />
          </div>
        ))}
      </div>
      <div className="mt-3 h-6 rounded-full bg-[#FF4B1F]" />
    </div>
  );
}

/** The studio model as a loop: partner work and our own products feed each other. */
export function ModelDiagram() {
  const steps = [
    { label: "Build for partners", sub: "Websites, web apps, mobile apps", pos: "left-1/2 top-0 -translate-x-1/2 -translate-y-1/2" },
    { label: "Learn what works", sub: "Real users, real numbers", pos: "right-0 top-1/2 translate-x-[8%] -translate-y-1/2" },
    { label: "Ship our own products", sub: "Academy, MindFuel, Chapread", pos: "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2" },
    { label: "Bring it back to you", sub: "Proven patterns, fewer surprises", pos: "left-0 top-1/2 -translate-x-[8%] -translate-y-1/2" },
  ];
  return (
    <>
    {/* phones: the loop as a numbered list */}
    <ol className="space-y-3 sm:hidden">
      {steps.map((step, i) => (
        <li key={step.label} className="mk-card flex items-start gap-4 rounded-2xl p-4">
          <span className="font-mono text-label uppercase text-accent-text">0{i + 1}</span>
          <div>
            <p className="text-body-sm font-semibold text-fg">{step.label}</p>
            <p className="mt-0.5 text-[13px] leading-5 text-muted">{step.sub}</p>
          </div>
          {i < steps.length - 1 ? (
            <span aria-hidden="true" className="ml-auto self-center text-muted">↓</span>
          ) : (
            <span aria-hidden="true" className="ml-auto self-center text-ember">↺</span>
          )}
        </li>
      ))}
    </ol>
    <div className="relative mx-auto hidden aspect-square w-full max-w-[440px] sm:block">
      <svg viewBox="0 0 400 400" className="absolute inset-[12%] h-[76%] w-[76%] overflow-visible text-muted" aria-hidden="true">
        <circle cx="200" cy="200" r="190" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" />
        {[45, 135, 225, 315].map((deg) => {
          const r = (deg * Math.PI) / 180;
          const x = 200 + 190 * Math.cos(r);
          const y = 200 + 190 * Math.sin(r);
          // arrowheads point clockwise along the ring
          return (
            <g key={deg} transform={`translate(${x} ${y}) rotate(${deg + 90})`}>
              <circle r="13" style={{ fill: "color-mix(in srgb, var(--surface-2) 45%, var(--bg))" }} />
              <path d="M-4 -6 L5 0 L-4 6 Z" fill="#FF4B1F" />
            </g>
          );
        })}
      </svg>
      <div className="absolute left-1/2 top-1/2 flex h-[30%] w-[30%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-fg shadow-[0_20px_60px_rgba(0,0,0,0.12)]">
        <HephanSymbol className="h-[44%] w-[44%]" />
      </div>
      {steps.map((step, i) => (
        <div key={step.label} className={`absolute w-[46%] max-w-[190px] ${step.pos}`}>
          <div className="mk-card rounded-2xl px-4 py-3 text-center">
            <p className="font-mono text-label uppercase text-accent-text">0{i + 1}</p>
            <p className="mt-1 text-body-sm font-semibold text-fg">{step.label}</p>
            <p className="mt-0.5 text-[12px] leading-4 text-muted">{step.sub}</p>
          </div>
        </div>
      ))}
    </div>
    </>
  );
}

/** A lesson question from Hephan Academy, answered correctly. */
export function AcademyQuestVisual() {
  return (
    <div className="w-full max-w-[420px] rounded-[22px] border border-white/10 bg-[#141210] p-5 shadow-[0_30px_80px_rgba(0,0,0,0.5)]">
      <div className="flex items-center gap-3">
        <span className="text-[#8B8F96]">×</span>
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
          <div className="h-full w-[72%] rounded-full bg-[#FF4B1F]" />
        </div>
        <span className="text-[13px] text-[#FF6B6B]">♥♥♥</span>
      </div>
      <p className="mt-5 font-display text-[22px] font-semibold leading-7 tracking-[-0.02em] text-[#F2EDE5]">
        What does an <span className="text-[#FF4B1F]">if</span> statement check?
      </p>
      <div className="mt-4 space-y-2">
        {["A condition", "A file name", "A loop count"].map((option, i) => (
          <div
            key={option}
            className={`flex items-center gap-3 rounded-xl border-2 border-b-4 px-3 py-2.5 text-[14px] font-semibold ${
              i === 0 ? "border-[#3DDC84] bg-[#3DDC84]/10 text-[#F2EDE5]" : "border-[#3A3631] text-[#C9C4BB]"
            }`}
          >
            <span className={`flex h-6 w-6 items-center justify-center rounded-md border-2 text-[12px] ${i === 0 ? "border-[#3DDC84] text-[#3DDC84]" : "border-[#3A3631] text-[#8B8F96]"}`}>
              {i === 0 ? "✓" : i + 1}
            </span>
            {option}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between rounded-xl bg-[#10281A] px-4 py-3">
        <span className="text-[14px] font-semibold text-[#B8F5CD]">Brilliant! +50 XP</span>
        <span className="rounded-full bg-[#3DDC84] px-3 py-1 text-[12px] font-bold uppercase tracking-wide text-[#0E1B13]">Continue</span>
      </div>
    </div>
  );
}

/** Monochrome wordmarks of the products Hephan has built. */
export function ProductWordmarks() {
  const items = [
    { name: "Hephan Academy", glyph: <HephanSymbol className="h-5 w-5" /> },
    { name: "MindFuel", glyph: <span className="flex h-5 w-5 items-center justify-center rounded-md border border-current text-[11px] font-bold">M</span> },
    { name: "Chapread", glyph: <span className="flex h-5 w-5 items-center justify-center rounded-md border border-current text-[11px] font-bold">C</span> },
  ];
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-muted md:gap-x-16">
      {items.map((item) => (
        <li key={item.name} className="flex items-center gap-2.5 font-display text-[19px] font-semibold tracking-[-0.02em]">
          {item.glyph}
          {item.name}
        </li>
      ))}
    </ul>
  );
}

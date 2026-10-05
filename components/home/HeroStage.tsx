// The dark hero stage: a phone running a Hephan app beside the device it
// controls, a small code panel, and a slow ember glow behind. Pure markup,
// dark in both themes, announced to screen readers as a single image.

function Phone() {
  return (
    <div className="relative h-[480px] w-[230px] shrink-0 rounded-[40px] border border-white/10 bg-[#0b0a09] p-2.5 shadow-[0_40px_80px_rgba(0,0,0,0.55)] md:h-[520px] md:w-[260px]">
      <div className="flex h-full flex-col overflow-hidden rounded-[31px] bg-coal px-4 pb-4 pt-3">
        <div className="mx-auto h-5 w-20 rounded-full bg-forge" />
        <div className="mt-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-label text-steel">
          <span>Devices</span>
          <span>1 online</span>
        </div>

        <div className="mt-3 rounded-2xl bg-graphite p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-label text-steel">HPN-H-001</span>
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-label text-signal">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" />
              Live
            </span>
          </div>
          <p className="mt-4 font-display text-[44px] font-semibold leading-none tracking-display text-ash">
            21.4<span className="text-[18px] text-steel">°C</span>
          </p>
          <p className="mt-1 text-[12px] text-steel">Workshop, steady</p>
          <div className="mt-4 flex h-12 items-end gap-1">
            {[38, 52, 44, 60, 56, 70, 64, 78, 72, 84, 80, 90].map((h, i) => (
              <span
                key={i}
                className={i === 11 ? "flex-1 rounded-sm bg-ember" : "flex-1 rounded-sm bg-white/15"}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>

        <div className="mt-3 space-y-2">
          {[
            ["Auto mode", true],
            ["Night schedule", false],
          ].map(([label, on]) => (
            <div key={label as string} className="flex items-center justify-between rounded-xl bg-graphite/60 px-3 py-2.5">
              <span className="text-[12px] text-ash">{label}</span>
              <span className={`flex h-5 w-9 items-center rounded-full px-0.5 ${on ? "justify-end bg-ember" : "bg-white/15"}`}>
                <span className="h-4 w-4 rounded-full bg-ash" />
              </span>
            </div>
          ))}
        </div>

        <div className="mt-auto rounded-full bg-ash py-2.5 text-center text-[12px] font-medium text-forge">Sync device</div>
      </div>
    </div>
  );
}

function Device() {
  return (
    <div className="relative h-[220px] w-[220px] shrink-0 rounded-[36px] bg-gradient-to-b from-[#34302a] to-[#1c1a17] p-[3px] shadow-[0_50px_90px_rgba(0,0,0,0.6)] md:h-[280px] md:w-[280px]">
      <div className="relative flex h-full flex-col justify-between rounded-[33px] bg-gradient-to-b from-[#2a2723] to-[#171513] p-6">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-label text-steel">Hephan</span>
          <span className="h-2.5 w-2.5 rounded-full bg-ember shadow-[0_0_14px_rgba(255,75,31,0.9)]" />
        </div>
        <div className="grid grid-cols-6 gap-2 self-center">
          {Array.from({ length: 24 }).map((_, i) => (
            <span key={i} className="h-2 w-2 rounded-full bg-black/50 shadow-[inset_0_1px_1px_rgba(0,0,0,0.6)]" />
          ))}
        </div>
        <div className="rounded-lg border border-white/10 bg-black/25 px-3 py-2 font-mono text-[10px] uppercase tracking-label text-steel">
          HPN-H-001
        </div>
      </div>
    </div>
  );
}

function CodePanel() {
  return (
    <div className="w-[300px] rounded-2xl border border-white/10 bg-forge/90 p-4 font-mono text-[12px] leading-[20px] shadow-[0_30px_60px_rgba(0,0,0,0.5)] backdrop-blur">
      <div className="mb-3 flex gap-1.5">
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
      </div>
      <p className="text-steel">
        <span className="text-molten">const</span> <span className="text-ash">unit</span> ={" "}
        <span className="text-ash">device</span>(<span className="text-signal">&quot;HPN-H-001&quot;</span>);
      </p>
      <p className="text-steel">
        <span className="text-molten">await</span> <span className="text-ash">unit</span>.sync();
      </p>
      <p className="text-steel/70">{"// firmware 0.4 · all checks pass"}</p>
    </div>
  );
}

export default function HeroStage() {
  return (
    <div
      role="img"
      aria-label="A Hephan app on a phone, controlling a Hephan device beside it, with the code that connects them."
      className="relative isolate overflow-hidden rounded-[24px] bg-forge ring-1 ring-inset ring-transparent dark:bg-coal dark:ring-white/[0.06] md:rounded-stage"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[520px] w-[720px] -translate-x-1/2 -translate-y-1/2 animate-ember-drift rounded-full bg-[radial-gradient(closest-side,rgba(255,75,31,0.42),rgba(255,176,59,0.08)_55%,transparent)] blur-2xl motion-reduce:animate-none"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgba(242,237,229,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(242,237,229,0.035)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />

      <div className="relative flex min-h-[520px] items-center justify-center gap-6 px-6 py-12 md:min-h-[640px] md:gap-16 md:py-16">
        <Phone />
        <div className="hidden sm:block">
          <Device />
        </div>
        <div className="absolute right-8 top-8 hidden xl:block">
          <CodePanel />
        </div>
      </div>
    </div>
  );
}

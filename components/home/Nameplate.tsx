// Machined nameplate for the first Hephan hardware unit. Decorative; the
// surrounding spec list carries the same information as text.

function Screw({ className }: { className: string }) {
  return (
    <span
      className={`absolute h-3 w-3 rounded-full bg-gradient-to-br from-[#5b564e] to-[#1f1d1a] shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] ${className}`}
    >
      <span className="absolute left-1/2 top-1/2 h-px w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-black/60" />
    </span>
  );
}

export default function Nameplate() {
  return (
    <div
      aria-hidden="true"
      className="relative w-full max-w-[460px] rounded-control bg-gradient-to-br from-[#3a362f] via-[#26231f] to-[#171513] p-[2px] shadow-[0_40px_80px_rgba(0,0,0,0.5)]"
    >
      <div className="relative overflow-hidden rounded-[14px] bg-[linear-gradient(115deg,#2c2924_0%,#211f1b_45%,#2e2a25_55%,#1d1b18_100%)] px-8 pb-8 pt-10 md:px-10 md:pb-10 md:pt-12">
        <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.018)_0px,rgba(255,255,255,0.018)_1px,transparent_1px,transparent_3px)]" />
        <Screw className="left-3 top-3" />
        <Screw className="right-3 top-3" />
        <Screw className="bottom-3 left-3" />
        <Screw className="bottom-3 right-3" />

        <div className="relative flex items-center justify-between font-mono text-[11px] uppercase tracking-label text-steel">
          <span>Hephan</span>
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-ember shadow-[0_0_10px_rgba(255,75,31,0.8)]" />
            Unit 001
          </span>
        </div>
        <p className="relative mt-8 font-mono text-[40px] font-medium leading-none tracking-[0.02em] text-ash md:text-[52px]">
          HPN-H-001
        </p>
        <div className="relative mt-8 h-px bg-white/10" />
        <p className="relative mt-4 font-mono text-[11px] uppercase tracking-label text-steel">
          Designed and built by Hephan
        </p>
      </div>
    </div>
  );
}

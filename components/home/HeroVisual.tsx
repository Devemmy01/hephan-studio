import { Check, Dot, FloatCard, PhoneShell, StageFrame } from "@/components/stage/StageParts";

/**
 * Homepage hero: the studio at work. A shared design canvas (with Hephan and
 * the client working side by side), the mobile app taking shape, and the
 * project moving through the method: Spec, Prototype, Field test, Ship.
 * Labels say "Your product" on purpose: the picture is the visitor's project.
 */

function Cursor({ name, color, className }: { name: string; color: string; className: string }) {
  return (
    <div className={`absolute ${className}`}>
      <svg viewBox="0 0 24 24" style={{ width: "1.7cqw", height: "1.7cqw" }} aria-hidden="true">
        <path d="M4 2.5 19 11l-6.2 1.6L9.6 19 4 2.5Z" fill={color} stroke="#100F0E" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
      <span
        className="ml-[1.2cqw] mt-[-0.2cqw] inline-block rounded-[0.5cqw] px-[0.7cqw] py-[0.25cqw] text-[0.85cqw] font-semibold text-[#100F0E]"
        style={{ background: color }}
      >
        {name}
      </span>
    </div>
  );
}

function DesignWindow() {
  return (
    <div className="absolute left-[4%] top-[8%] h-[84%] w-[64%] overflow-hidden rounded-[1.6cqw] border border-white/10 bg-[#141210] shadow-[0_4cqw_8cqw_rgba(0,0,0,0.55)]">
      {/* toolbar */}
      <div className="flex h-[3.8cqw] items-center gap-[0.7cqw] border-b border-white/[0.08] px-[1.6cqw]">
        <Dot color="#FF5F57" />
        <Dot color="#FEBC2E" />
        <Dot color="#28C840" />
        <p className="ml-[2cqw] font-mono text-[0.95cqw] text-[#8B8F96]">Your product / Design</p>
        <div className="ml-auto flex items-center gap-[1cqw]">
          <div className="flex">
            <span className="flex h-[2.1cqw] w-[2.1cqw] items-center justify-center rounded-full border-[0.2cqw] border-[#141210] bg-[#FF4B1F] text-[0.85cqw] font-bold text-[#100F0E]">H</span>
            <span className="-ml-[0.6cqw] flex h-[2.1cqw] w-[2.1cqw] items-center justify-center rounded-full border-[0.2cqw] border-[#141210] bg-[#4FD8C4] text-[0.85cqw] font-bold text-[#100F0E]">Y</span>
          </div>
          <span className="rounded-full bg-[#F2EDE5] px-[1.1cqw] py-[0.45cqw] text-[0.85cqw] font-semibold text-[#100F0E]">Share</span>
        </div>
      </div>

      <div className="grid h-[calc(100%-3.8cqw)] grid-cols-[11cqw_1fr_11.5cqw]">
        {/* layers */}
        <div className="border-r border-white/[0.07] px-[1.2cqw] py-[1.6cqw] text-[0.9cqw]">
          <p className="font-mono text-[0.75cqw] uppercase tracking-[0.12em] text-[#8B8F96]">Pages</p>
          <div className="mt-[0.8cqw] space-y-[0.3cqw]">
            {["Home", "Dashboard", "Checkout"].map((page, i) => (
              <div key={page} className={`rounded-[0.6cqw] px-[0.8cqw] py-[0.5cqw] ${i === 0 ? "bg-white/[0.07] font-semibold text-[#F2EDE5]" : "text-[#8B8F96]"}`}>
                {page}
              </div>
            ))}
          </div>
          <p className="mt-[1.8cqw] font-mono text-[0.75cqw] uppercase tracking-[0.12em] text-[#8B8F96]">Layers</p>
          <div className="mt-[0.8cqw] space-y-[0.3cqw] text-[#8B8F96]">
            {["Navigation", "Hero", "Button / Primary", "Features", "Footer"].map((layer) => (
              <div
                key={layer}
                className={`rounded-[0.6cqw] px-[0.8cqw] py-[0.45cqw] ${layer === "Button / Primary" ? "bg-[#4FD8C4]/15 text-[#4FD8C4]" : ""}`}
              >
                {layer}
              </div>
            ))}
          </div>
        </div>

        {/* canvas */}
        <div className="relative overflow-hidden bg-[radial-gradient(rgba(242,237,229,0.08)_1px,transparent_1px)] [background-size:1.4cqw_1.4cqw]">
          <p className="absolute left-[2.2cqw] top-[1.8cqw] font-mono text-[0.75cqw] text-[#8B8F96]">Home / Desktop</p>
          <div className="absolute left-[2.2cqw] right-[2.2cqw] top-[3.4cqw] rounded-[0.8cqw] bg-[#FAF8F4] p-[1.6cqw] shadow-[0_2cqw_4cqw_rgba(0,0,0,0.4)]">
            {/* artboard: a client website */}
            <div className="flex items-center gap-[1cqw]">
              <div className="h-[1.3cqw] w-[4.5cqw] rounded-[0.3cqw] bg-[#100F0E]" />
              <div className="ml-auto h-[0.6cqw] w-[2.8cqw] rounded-full bg-[#C9C2B6]" />
              <div className="h-[0.6cqw] w-[2.8cqw] rounded-full bg-[#C9C2B6]" />
              <div className="h-[0.6cqw] w-[2.8cqw] rounded-full bg-[#C9C2B6]" />
            </div>
            <div className="mt-[2.2cqw] grid grid-cols-[1.25fr_1fr] gap-[1.6cqw]">
              <div>
                <div className="h-[1.9cqw] w-full rounded-[0.3cqw] bg-[#100F0E]" />
                <div className="mt-[0.7cqw] h-[1.9cqw] w-[72%] rounded-[0.3cqw] bg-[#100F0E]" />
                <div className="mt-[1.3cqw] h-[0.6cqw] w-[92%] rounded-full bg-[#D3CABB]" />
                <div className="mt-[0.5cqw] h-[0.6cqw] w-[78%] rounded-full bg-[#D3CABB]" />
                {/* the selected button */}
                <div className="relative mt-[1.8cqw] inline-block">
                  <div className="flex h-[2.8cqw] w-[10cqw] items-center justify-center rounded-full bg-[#FF4B1F] text-[0.9cqw] font-semibold text-[#100F0E]">
                    Get started
                  </div>
                  <div className="pointer-events-none absolute -inset-[0.45cqw] border-[0.12cqw] border-[#4FD8C4]">
                    {["-left-[0.4cqw] -top-[0.4cqw]", "-right-[0.4cqw] -top-[0.4cqw]", "-bottom-[0.4cqw] -left-[0.4cqw]", "-bottom-[0.4cqw] -right-[0.4cqw]"].map((pos) => (
                      <span key={pos} className={`absolute h-[0.7cqw] w-[0.7cqw] border-[0.12cqw] border-[#4FD8C4] bg-white ${pos}`} />
                    ))}
                  </div>
                  <span className="absolute -bottom-[2.4cqw] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[0.4cqw] bg-[#4FD8C4] px-[0.6cqw] py-[0.15cqw] font-mono text-[0.7cqw] text-[#100F0E]">
                    168 × 48
                  </span>
                </div>
              </div>
              <div className="rounded-[0.8cqw] bg-gradient-to-br from-[#FF4B1F] via-[#FF7A3D] to-[#FFB03B]" />
            </div>
            <div className="mt-[3cqw] grid grid-cols-3 gap-[1cqw]">
              {[0, 1, 2].map((i) => (
                <div key={i} className="rounded-[0.6cqw] border border-[#E4DDD1] bg-white p-[0.9cqw]">
                  <div className="h-[1.3cqw] w-[1.3cqw] rounded-[0.3cqw] bg-[#100F0E]" />
                  <div className="mt-[0.8cqw] h-[0.55cqw] w-[80%] rounded-full bg-[#C9C2B6]" />
                  <div className="mt-[0.4cqw] h-[0.55cqw] w-[60%] rounded-full bg-[#E4DDD1]" />
                </div>
              ))}
            </div>
          </div>
          <Cursor name="Hephan" color="#FF4B1F" className="left-[33%] top-[50%]" />
          <Cursor name="You" color="#4FD8C4" className="left-[12%] top-[24%]" />
        </div>

        {/* inspector */}
        <div className="border-l border-white/[0.07] px-[1.3cqw] py-[1.6cqw] text-[0.9cqw]">
          <p className="font-mono text-[0.75cqw] uppercase tracking-[0.12em] text-[#8B8F96]">Button / Primary</p>
          <div className="mt-[1.4cqw] space-y-[1.1cqw]">
            {[
              ["Fill", <span key="f" className="flex items-center gap-[0.5cqw]"><span className="h-[1.1cqw] w-[1.1cqw] rounded-[0.3cqw] bg-[#FF4B1F]" />Ember</span>],
              ["Radius", "Full"],
              ["Padding", "16 · 28"],
              ["Type", "Semibold"],
            ].map(([label, value]) => (
              <div key={String(label)} className="flex items-center justify-between gap-[0.6cqw]">
                <span className="text-[#8B8F96]">{label}</span>
                <span className="text-[#F2EDE5]">{value}</span>
              </div>
            ))}
          </div>
          <div className="mt-[1.8cqw] rounded-[0.8cqw] border border-white/[0.08] bg-white/[0.04] p-[1cqw]">
            <p className="text-[0.8cqw] font-semibold text-[#F2EDE5]">Comment</p>
            <p className="mt-[0.4cqw] text-[0.8cqw] leading-[1.35] text-[#8B8F96]">Can the button say “Book a call”?</p>
            <p className="mt-[0.6cqw] font-mono text-[0.7cqw] text-[#4FD8C4]">You · now</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A generic client app, mid-build. */
function AppScreen() {
  return (
    <div className="px-[8cqw] pt-[7cqw]">
      <p className="text-[4cqw] text-[#8B8F96]">Welcome back</p>
      <p className="mt-[1.5cqw] font-display text-[8.4cqw] font-semibold tracking-[-0.03em] text-[#F2EDE5]">Overview</p>
      <div className="mt-[5cqw] rounded-[6cqw] bg-gradient-to-br from-[#FF4B1F] to-[#FFB03B] p-[5.5cqw]">
        <p className="text-[3.8cqw] font-semibold text-[#100F0E]/70">This week</p>
        <svg viewBox="0 0 100 32" className="mt-[3cqw] w-full" aria-hidden="true">
          <path d="M0 26 C 12 22, 18 24, 28 18 S 46 20, 56 12 S 76 14, 86 6 L 100 4" fill="none" stroke="#100F0E" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
      <div className="mt-[5cqw] space-y-[3cqw]">
        {[
          ["#4FD8C4", "Paid"],
          ["#FFB03B", "Packed"],
          ["#C7CBD1", "Shipped"],
        ].map(([color, status]) => (
          <div key={status} className="flex items-center gap-[3cqw] rounded-[4cqw] bg-white/[0.05] p-[3cqw]">
            <span className="h-[8cqw] w-[8cqw] rounded-[2.5cqw]" style={{ background: color }} />
            <span className="flex-1 space-y-[1.6cqw]">
              <span className="block h-[2.2cqw] w-[70%] rounded-full bg-white/25" />
              <span className="block h-[2cqw] w-[45%] rounded-full bg-white/10" />
            </span>
            <span className="text-[3.4cqw] font-semibold" style={{ color }}>{status}</span>
          </div>
        ))}
      </div>
      <div className="mt-[6cqw] flex justify-around border-t border-white/[0.08] pt-[4cqw]">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-[6.5cqw] w-[6.5cqw] rounded-[2cqw] ${i === 0 ? "bg-[#FF4B1F]" : "bg-white/[0.1]"}`} />
        ))}
      </div>
    </div>
  );
}

/** The project moving through Hephan's method. */
function ProjectBody() {
  const steps = [
    { label: "Spec", state: "done" },
    { label: "Prototype", state: "done" },
    { label: "Field test", state: "now" },
    { label: "Ship", state: "next" },
  ] as const;
  return (
    <>
      <div className="flex items-center justify-between">
        <p className="font-mono text-[3.6cqw] uppercase tracking-[0.12em] text-[#8B8F96]">Project</p>
        <span className="flex items-center gap-[1.8cqw] rounded-full bg-[#4FD8C4]/10 px-[3.6cqw] py-[1.4cqw] text-[3.6cqw] font-semibold text-[#4FD8C4]">
          <span className="h-[2.6cqw] w-[2.6cqw] rounded-full bg-[#4FD8C4]" /> On track
        </span>
      </div>
      <p className="mt-[3cqw] font-display text-[6.4cqw] font-semibold tracking-[-0.03em] text-[#F2EDE5]">Your product</p>
      <div className="relative mt-[6cqw]">
        <div className="absolute left-[6%] right-[6%] top-[3cqw] h-[0.7cqw] rounded-full bg-white/[0.1]" />
        <div className="absolute left-[6%] top-[3cqw] h-[0.7cqw] w-[58%] rounded-full bg-gradient-to-r from-[#4FD8C4] to-[#FF4B1F]" />
        <div className="relative grid grid-cols-4">
          {steps.map((step) => (
            <div key={step.label} className="flex flex-col items-center text-center">
              <span
                className={`flex h-[6.6cqw] w-[6.6cqw] items-center justify-center rounded-full border-[0.8cqw] ${
                  step.state === "done"
                    ? "border-[#4FD8C4] bg-[#4FD8C4]"
                    : step.state === "now"
                      ? "border-[#FF4B1F] bg-[#161412] shadow-[0_0_0_2cqw_rgba(255,75,31,0.18)]"
                      : "border-white/20 bg-[#161412]"
                }`}
              >
                {step.state === "done" && <Check size="4cqw" color="#100F0E" />}
                {step.state === "now" && <span className="h-[2.4cqw] w-[2.4cqw] rounded-full bg-[#FF4B1F]" />}
              </span>
              <span className={`mt-[2.4cqw] text-[3.4cqw] ${step.state === "next" ? "text-[#8B8F96]" : "text-[#F2EDE5]"}`}>{step.label}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-[5.5cqw] border-t border-white/[0.08] pt-[4cqw] text-[3.8cqw] text-[#8B8F96]">
        Next: <span className="text-[#F2EDE5]">ship to production</span>
      </p>
    </>
  );
}

export default function HeroVisual() {
  return (
    <StageFrame
      label="The studio at work: designing, building and shipping a client's product"
      desktop={
        <>
          <DesignWindow />
          <PhoneShell className="mk-float absolute right-[5%] top-[7%] w-[22%]">
            <AppScreen />
          </PhoneShell>
          <FloatCard className="mk-float-slow absolute bottom-[7%] right-[21%] w-[29%]">
            <ProjectBody />
          </FloatCard>
        </>
      }
      mobile={
        <>
          <PhoneShell className="absolute left-[7%] top-[6%] w-[46%]">
            <AppScreen />
          </PhoneShell>
          <FloatCard className="absolute bottom-[6%] right-[5%] w-[64%]">
            <ProjectBody />
          </FloatCard>
        </>
      }
    />
  );
}

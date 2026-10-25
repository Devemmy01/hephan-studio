"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { ForgeReadout } from "./ForgeCore";

// The canvas loads after the page so it never delays first paint; a static
// ember core stands in until then (and for anyone without JavaScript).
const ForgeCore = dynamic(() => import("./ForgeCore"), {
  ssr: false,
  loading: () => <StaticCore />,
});

function StaticCore() {
  return (
    <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
      <div className="h-40 w-40 rounded-full bg-[radial-gradient(closest-side,rgba(242,237,229,0.95),rgba(255,176,59,0.8)_35%,rgba(255,75,31,0.35)_60%,transparent)]" />
    </div>
  );
}

function Corner({ className }: { className: string }) {
  return <span aria-hidden="true" className={`pointer-events-none absolute h-6 w-6 border-ember/70 ${className}`} />;
}

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6">
      <span className="text-steel">{label}</span>
      <span className="tabular-nums text-ash">{value}</span>
    </div>
  );
}

/** Hero stage: the interactive Forge Core inside a JARVIS-style HUD. Dark in both themes. */
export default function HeroStage() {
  const [pulseKey, setPulseKey] = useState(0);
  const [readout, setReadout] = useState<ForgeReadout | null>(null);

  return (
    <div
      role="group"
      aria-label="Forge Core: an interactive 3D model of a glowing core inside a network of connected nodes. Drag to spin it, click a node to send a pulse."
      className="relative isolate overflow-hidden rounded-[24px] bg-forge ring-1 ring-inset ring-transparent dark:bg-coal dark:ring-white/[0.06] md:rounded-stage"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgba(242,237,229,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(242,237,229,0.035)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />

      <div className="relative h-[520px] md:h-[640px]">
        <ForgeCore pulseKey={pulseKey} onReadout={setReadout} />

        <Corner className="left-5 top-5 border-l-2 border-t-2 md:left-8 md:top-8" />
        <Corner className="right-5 top-5 border-r-2 border-t-2 md:right-8 md:top-8" />
        <Corner className="bottom-5 left-5 border-b-2 border-l-2 md:bottom-8 md:left-8" />
        <Corner className="bottom-5 right-5 border-b-2 border-r-2 md:bottom-8 md:right-8" />

        <div className="pointer-events-none absolute left-9 top-9 font-mono text-[11px] uppercase tracking-label md:left-14 md:top-14">
          <p className="text-ash">Hephan · Forge core</p>
          <p className="mt-1 text-steel">Interactive model</p>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-9 top-9 hidden w-52 space-y-1.5 font-mono text-[11px] uppercase tracking-label sm:block md:right-14 md:top-14"
        >
          <Readout label="Nodes" value={readout ? String(readout.nodes) : "—"} />
          <Readout label="Links" value={readout ? String(readout.links) : "—"} />
          <Readout label="Spin" value={readout ? `${readout.spin.toFixed(1)}°/s` : "—"} />
          <Readout label="Frame" value={readout ? `${readout.fps} fps` : "—"} />
        </div>

        <div className="pointer-events-none absolute bottom-9 left-9 space-y-1.5 font-mono text-[11px] uppercase tracking-label md:bottom-14 md:left-14">
          <p className="flex items-center gap-2 text-ash">
            <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
            Software · live
          </p>
          <p className="flex items-center gap-2 text-steel">
            <span className="h-1.5 w-1.5 rounded-full border border-steel" aria-hidden="true" />
            Hardware · later
          </p>
        </div>

        <div className="absolute bottom-9 right-9 flex flex-col items-end gap-2 md:bottom-14 md:right-14">
          <p aria-hidden="true" className="hidden font-mono text-[11px] uppercase tracking-label text-steel sm:block">
            Drag to spin · Click to pulse
          </p>
          <button
            type="button"
            onClick={() => setPulseKey((key) => key + 1)}
            className="rounded-full border border-ember/50 bg-forge/60 px-4 py-2 font-mono text-[11px] uppercase tracking-label text-ash backdrop-blur transition-colors duration-200 hover:border-ember hover:bg-ember hover:text-forge focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            Pulse the core
          </button>
        </div>
      </div>
    </div>
  );
}

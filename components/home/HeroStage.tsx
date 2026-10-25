"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ForgeReadout } from "./ForgeCore";
import type { HandInput, HandStatus } from "./handTracking";

// The canvas loads after the page so it never delays first paint; a static
// ember core stands in until then (and for anyone without JavaScript).
const ForgeCore = dynamic(() => import("./ForgeCore"), {
  ssr: false,
  loading: () => <StaticCore />,
});

const STATUS_TEXT: Record<HandStatus, string> = {
  loading: "Starting camera and hand model…",
  searching: "Show your hand to the camera",
  tracking: "Tracking",
  denied: "Camera blocked. Allow it in your browser to steer by hand.",
  unsupported: "This browser can't share its camera here.",
  error: "Hand tracking couldn't start. Try again in a moment.",
};

const GESTURES = [
  ["Point", "aim"],
  ["Pinch + move", "spin"],
  ["Quick pinch", "pulse a node"],
  ["Fist", "ignite the core"],
  ["Pinch both hands, pull apart", "zoom"],
];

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

function HandIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11m0-6.5V4a1.5 1.5 0 0 1 3 0v7m0-5.5a1.5 1.5 0 0 1 3 0V13m0-4.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1.2a6 6 0 0 1-4.6-2.2L3.5 15.5a1.6 1.6 0 0 1 2.4-2.1L8 15" />
    </svg>
  );
}

/** Hero stage: the interactive Forge Core inside a JARVIS-style HUD. Dark in both themes. */
export default function HeroStage() {
  const [pulseKey, setPulseKey] = useState(0);
  const [readout, setReadout] = useState<ForgeReadout | null>(null);
  const [handOn, setHandOn] = useState(false);
  const [handStatus, setHandStatus] = useState<HandStatus | null>(null);
  const handInput = useRef<HandInput>({ hands: [], fists: 0, taps: 0 });
  const stopTracking = useRef<(() => void) | null>(null);
  const wantHand = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);

  const stopHand = useCallback(() => {
    wantHand.current = false;
    stopTracking.current?.();
    stopTracking.current = null;
    setHandOn(false);
  }, []);

  async function startHand() {
    const video = videoRef.current;
    if (!video) return;
    wantHand.current = true;
    setHandOn(true);
    const { startHandTracking } = await import("./handTracking");
    const stop = await startHandTracking({
      video,
      preview: previewRef.current,
      input: handInput.current,
      onStatus: setHandStatus,
    });
    // Turned off (or scrolled away) while the camera was still starting.
    if (!wantHand.current) stop();
    else stopTracking.current = stop;
  }

  // Failed starts turn the toggle back off but leave the reason on screen.
  useEffect(() => {
    if (handStatus === "denied" || handStatus === "unsupported" || handStatus === "error") stopHand();
  }, [handStatus, stopHand]);

  // The camera goes off when the stage scrolls away or the page closes; nobody
  // should leave a camera light on by scrolling down to read.
  useEffect(() => {
    const stage = stageRef.current;
    if (!handOn || !stage) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stopHand();
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [handOn, stopHand]);
  useEffect(() => () => stopTracking.current?.(), []);

  // Hovering or focusing a "Start a project" button sends a pulse through the core.
  useEffect(() => {
    let last = 0;
    const onEnter = (event: Event) => {
      const target = event.target instanceof Element ? event.target.closest("[data-forge-pulse]") : null;
      const from = "relatedTarget" in event && event.relatedTarget instanceof Element ? event.relatedTarget : null;
      if (!target || (from && target.contains(from))) return;
      const now = performance.now();
      if (now - last < 1200) return;
      last = now;
      setPulseKey((key) => key + 1);
    };
    document.addEventListener("pointerover", onEnter);
    document.addEventListener("focusin", onEnter);
    return () => {
      document.removeEventListener("pointerover", onEnter);
      document.removeEventListener("focusin", onEnter);
    };
  }, []);

  const tracking = handOn && handStatus === "tracking";
  const showPreview = handOn && handStatus !== "loading";
  const message = handStatus && (handOn || handStatus === "denied" || handStatus === "unsupported" || handStatus === "error")
    ? STATUS_TEXT[handStatus]
    : null;

  return (
    <div
      ref={stageRef}
      role="group"
      aria-label="Forge Core: an interactive 3D model of a glowing core inside a network of connected nodes. Drag to spin it, click a node to send a pulse, or turn on hand control to steer it with your hand through the camera."
      className="relative isolate overflow-hidden rounded-[24px] bg-forge ring-1 ring-inset ring-transparent dark:bg-coal dark:ring-white/[0.06] md:rounded-stage"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgba(242,237,229,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(242,237,229,0.035)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />

      <div className="relative h-[520px] md:h-[640px]">
        <ForgeCore pulseKey={pulseKey} onReadout={setReadout} hand={handInput} handEnabled={handOn} />

        <Corner className="left-5 top-5 border-l-2 border-t-2 md:left-8 md:top-8" />
        <Corner className="right-5 top-5 border-r-2 border-t-2 md:right-8 md:top-8" />
        <Corner className="bottom-5 left-5 border-b-2 border-l-2 md:bottom-8 md:left-8" />
        <Corner className="bottom-5 right-5 border-b-2 border-r-2 md:bottom-8 md:right-8" />

        <div className="pointer-events-none absolute left-9 top-9 font-mono text-[11px] uppercase tracking-label md:left-14 md:top-14">
          <p className="text-ash">Hephan · Forge core</p>
          <p className="mt-1 text-steel">{handOn ? "Hand control" : "Interactive model"}</p>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-9 top-9 hidden w-52 space-y-1.5 font-mono text-[11px] uppercase tracking-label sm:block md:right-14 md:top-14"
        >
          <Readout label="Nodes" value={readout ? String(readout.nodes) : "—"} />
          <Readout label="Links" value={readout ? String(readout.links) : "—"} />
          <Readout label="Spin" value={readout ? `${readout.spin.toFixed(1)}°/s` : "—"} />
          <Readout label="Frame" value={readout ? `${readout.fps} fps` : "—"} />
          {handOn && (
            <>
              <Readout label="Hands" value={readout ? String(readout.hands) : "—"} />
              <Readout label="Zoom" value={readout ? `${readout.zoom.toFixed(2)}×` : "—"} />
            </>
          )}
        </div>

        <div className="pointer-events-none absolute bottom-9 left-9 space-y-3 font-mono text-[11px] uppercase tracking-label md:bottom-14 md:left-14">
          {/* Camera preview: mirrored so it moves the way your hand does. Stays on this device. */}
          <div className={showPreview ? "block" : "hidden"}>
            <div className="relative w-28 overflow-hidden rounded-chip border border-ember/40 bg-coal sm:w-40">
              <video ref={videoRef} aria-hidden="true" muted playsInline className="block aspect-[4/3] w-full -scale-x-100 object-cover opacity-60" />
              <canvas ref={previewRef} width={320} height={240} aria-hidden="true" className="absolute inset-0 h-full w-full" />
              <span className="absolute left-1.5 top-1.5 flex items-center gap-1 text-[9px] text-ash">
                <span className={`h-1.5 w-1.5 rounded-full ${tracking ? "bg-signal" : "bg-molten"}`} aria-hidden="true" />
                {tracking ? "Lock" : "Scan"}
              </span>
            </div>
          </div>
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
          <p role="status" aria-live="polite" className="max-w-[16rem] text-right font-mono text-[11px] uppercase tracking-label text-ash empty:hidden">
            {message && !tracking ? message : ""}
          </p>
          {handOn ? (
            <ul aria-label="Hand gestures" className="hidden space-y-1 text-right font-mono text-[11px] uppercase tracking-label sm:block">
              {GESTURES.map(([gesture, effect]) => (
                <li key={gesture}>
                  <span className="text-ash">{gesture}</span> <span className="text-steel">· {effect}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p aria-hidden="true" className="hidden font-mono text-[11px] uppercase tracking-label text-steel sm:block">
              Drag to spin · Click to pulse
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              aria-pressed={handOn}
              onClick={() => (handOn ? stopHand() : void startHand())}
              title={handOn ? "Turn off the camera" : "Steer the core with your hand. The camera feed stays on this device."}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-label backdrop-blur transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${
                handOn
                  ? "border-ember bg-ember text-forge hover:bg-molten"
                  : "border-steel/50 bg-forge/60 text-ash hover:border-ember"
              }`}
            >
              <HandIcon />
              {handOn ? "Camera off" : "Hand control"}
            </button>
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
    </div>
  );
}

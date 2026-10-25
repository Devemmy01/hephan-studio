"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import type { HandInput } from "./handTracking";

// The Forge Core: an arc-reactor core inside a sphere of connected nodes,
// drawn in 3D on a 2D canvas (no WebGL, no 3D library). Move to tilt,
// drag to spin, click a node to send a pulse across the mesh, click the
// core (or press the HUD button) to ignite it. With hand control on, the
// same moves work from the camera: point to aim, pinch and move to spin,
// pinch quickly to pulse, make a fist to ignite, pinch with both hands and
// pull apart to zoom.

export type ForgeReadout = { nodes: number; links: number; spin: number; fps: number; hands: number; zoom: number };

type Vec = { x: number; y: number; z: number };
type Projected = { x: number; y: number; z: number; s: number };
type Pulse = { origin: Vec; t0: number };
type Ripple = { x: number; y: number; t0: number };

const EMBER = "255,75,31";
const MOLTEN = "255,176,59";
const ASH = "242,237,229";
const STEEL = "139,143,150";

const NODE_LABELS = [
  { at: 0.12, text: "UI" },
  { at: 0.34, text: "API" },
  { at: 0.55, text: "DATA" },
  { at: 0.74, text: "AI" },
  { at: 0.9, text: "FIRMWARE · LATER" },
];

function fibonacciSphere(count: number): Vec[] {
  const points: Vec[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = golden * i;
    points.push({ x: Math.cos(theta) * radius, y, z: Math.sin(theta) * radius });
  }
  return points;
}

/** Yaw around Y, then pitch around X. Positive yaw turns the front face to the right. */
function rotate(p: Vec, yaw: number, pitch: number): Vec {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = p.x * cy - p.z * sy;
  const z1 = p.x * sy + p.z * cy;
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  return { x: x1, y: p.y * cp - z1 * sp, z: p.y * sp + z1 * cp };
}

function rotateInverse(p: Vec, yaw: number, pitch: number): Vec {
  const cp = Math.cos(-pitch);
  const sp = Math.sin(-pitch);
  const y1 = p.y * cp - p.z * sp;
  const z1 = p.y * sp + p.z * cp;
  const cy = Math.cos(-yaw);
  const sy = Math.sin(-yaw);
  return { x: p.x * cy - z1 * sy, y: y1, z: p.x * sy + z1 * cy };
}

/** Local ring point: circle in its own plane, tilted by (ax around X, ay around Y). */
function ringPoint(radius: number, theta: number, ax: number, ay: number): Vec {
  const p = { x: Math.cos(theta) * radius, y: Math.sin(theta) * radius, z: 0 };
  const y1 = p.y * Math.cos(ax);
  const z1 = p.y * Math.sin(ax);
  return { x: p.x * Math.cos(ay) + z1 * Math.sin(ay), y: y1, z: -p.x * Math.sin(ay) + z1 * Math.cos(ay) };
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const easeOut = (value: number) => 1 - Math.pow(1 - clamp01(value), 3);

export default function ForgeCore({
  pulseKey = 0,
  onReadout,
  hand,
  handEnabled = false,
}: {
  pulseKey?: number;
  onReadout?: (readout: ForgeReadout) => void;
  /** Live hand positions from the camera, written by startHandTracking. */
  hand?: MutableRefObject<HandInput>;
  handEnabled?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pulseRequest = useRef<() => void>(() => undefined);
  const wakeRequest = useRef<() => void>(() => undefined);
  const readoutRef = useRef(onReadout);
  readoutRef.current = onReadout;
  const handRef = useRef(hand);
  handRef.current = hand;
  const handEnabledRef = useRef(handEnabled);
  handEnabledRef.current = handEnabled;

  useEffect(() => {
    if (pulseKey > 0) pulseRequest.current();
  }, [pulseKey]);

  useEffect(() => {
    if (handEnabled) wakeRequest.current();
  }, [handEnabled]);

  useEffect(() => {
    const element = canvasRef.current;
    if (!element) return;
    const canvas: HTMLCanvasElement = element;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const monoFamily = getComputedStyle(canvas).fontFamily || "ui-monospace, monospace";

    let width = 0;
    let height = 0;
    let nodes: Vec[] = [];
    let links: Array<[number, number]> = [];
    let labelIndexes: Array<{ index: number; text: string }> = [];

    let yaw = 0.6;
    let pitch = -0.32;
    let spinVelocity = 0;
    let pitchVelocity = 0;
    let tiltX = 0;
    let tiltY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let coreHover = 0;
    let coreHoverTarget = 0;
    let dragging = false;
    let moved = false;
    let lastPointer = { x: 0, y: 0, t: 0 };
    let downPointer = { x: 0, y: 0, touch: false };
    let pulses: Pulse[] = [];
    let ripples: Ripple[] = [];
    let ignite = 0;
    let frame = 0;
    let running = false;
    let lastTime = 0;
    let fpsFrames = 0;
    let fpsSince = 0;
    let fps = 60;
    let lastReadout = 0;
    let projected: Projected[] = [];
    // Drops to 1x resolution and fewer nodes if the device can't keep up.
    let lowPower = false;
    let slowSince = 0;
    // Power-on: nodes stream out of the core and the rings draw in, once.
    let boot = reduceMotion ? 1 : 0;
    let ringReveal = 1;
    let reveal: number[] = [];

    // Hand control state.
    let zoom = 1;
    let zoomTarget = 1;
    let handGrab: { x: number; y: number; t: number } | null = null;
    let spreadStart: { spread: number; zoom: number } | null = null;
    let seenFists = 0;
    let seenTaps = 0;
    let handsGoneSince = 0;
    let hadHands = false;
    let lockIndex = -1;

    const autoSpin = reduceMotion ? 0 : 0.18;

    function build() {
      const small = width < 640;
      const count = Math.round((small ? 96 : 168) * (lowPower ? 0.6 : 1));
      nodes = fibonacciSphere(count);
      // Link distance scales with density so the mesh looks the same at any node count.
      const threshold = 4.9 / Math.sqrt(count);
      links = [];
      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dz = nodes[i].z - nodes[j].z;
          if (dx * dx + dy * dy + dz * dz < threshold * threshold) links.push([i, j]);
        }
      }
      labelIndexes = NODE_LABELS.map((label) => ({ index: Math.floor(label.at * (count - 1)), text: label.text }));
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      // Phones are 3x screens with small GPUs; 1.5x is sharp enough and far cheaper.
      const dpr = lowPower ? 1 : Math.min(rect.width < 640 ? 1.5 : 2, window.devicePixelRatio || 1);
      const previousWidth = width;
      width = rect.width;
      height = rect.height;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!nodes.length || (previousWidth < 640) !== (width < 640)) build();
      if (!running) draw(performance.now());
    }

    const geometry = () => {
      const small = width < 640;
      const radius = Math.min(width, height) * (small ? 0.34 : 0.32) * zoom;
      // The core leans toward the pointer (or hand) as well as tilting to face it.
      const cx = width / 2 + tiltX * width * 0.1;
      // On phones the controls sit along the bottom, so the core rides a little higher.
      const cy = height * (small ? 0.44 : 0.5) + tiltY * height * 0.08;
      return { cx, cy, radius, camera: radius * 3.2 };
    };

    function project(v: Vec, g: ReturnType<typeof geometry>): Projected {
      const s = g.camera / (g.camera + v.z * g.radius);
      return { x: g.cx + v.x * g.radius * s, y: g.cy + v.y * g.radius * s, z: v.z, s };
    }

    function pulseFrom(origin: Vec, time: number) {
      pulses.push({ origin, t0: time });
      if (pulses.length > 6) pulses.shift();
    }

    function igniteCore(time: number) {
      ignite = 1;
      pulseFrom(rotateInverse({ x: 0, y: 0, z: -1 }, yaw, pitch), time);
      const g = geometry();
      ripples.push({ x: g.cx, y: g.cy, t0: time });
      wake();
    }
    pulseRequest.current = () => igniteCore(performance.now());

    function nodeIntensity(n: Vec, time: number) {
      let intensity = 0;
      for (const pulse of pulses) {
        const age = (time - pulse.t0) / 1000;
        const front = age * 2.4;
        const angle = Math.acos(Math.max(-1, Math.min(1, n.x * pulse.origin.x + n.y * pulse.origin.y + n.z * pulse.origin.z)));
        const band = Math.max(0, 1 - Math.abs(angle - front) / 0.38);
        intensity = Math.max(intensity, band * Math.max(0, 1 - age / 1.6));
      }
      return intensity;
    }

    function strokeRing(
      g: ReturnType<typeof geometry>,
      radius: number,
      ax: number,
      ay: number,
      spin: number,
      Y: number,
      P: number,
      arcs: Array<[number, number]>,
      color: string,
      alpha: number,
      lineWidth: number,
    ) {
      for (const [start, fullEnd] of arcs) {
        const end = start + (fullEnd - start) * ringReveal;
        if (end - start < 0.01) continue;
        const steps = Math.max(6, Math.ceil((end - start) * 14));
        ctx!.beginPath();
        let depth = 0;
        for (let k = 0; k <= steps; k += 1) {
          const theta = spin + start + ((end - start) * k) / steps;
          const p = project(rotate(ringPoint(radius, theta, ax, ay), Y, P), g);
          depth += p.s;
          if (k === 0) ctx!.moveTo(p.x, p.y);
          else ctx!.lineTo(p.x, p.y);
        }
        const s = depth / (steps + 1);
        ctx!.strokeStyle = `rgba(${color},${alpha * Math.min(1, s)})`;
        ctx!.lineWidth = lineWidth * s;
        ctx!.lineCap = "round";
        ctx!.stroke();
      }
    }

    function draw(time: number) {
      const g = geometry();
      const t = reduceMotion ? 0 : time / 1000;
      const Y = yaw + tiltX * 0.9;
      const P = pitch + tiltY * 0.6;
      ctx!.clearRect(0, 0, width, height);

      const hudReveal = easeOut(boot / 0.5);
      ringReveal = easeOut((boot - 0.2) / 0.55);
      // Nodes leave the core in spiral order, each over ~0.35 of the boot.
      reveal = nodes.map((_, index) => (boot >= 1 ? 1 : easeOut((boot * 1.55 - (index / nodes.length) * 0.9) / 0.35)));

      // HUD ring, ticks and radar sweep (screen space).
      const hud = g.radius * 1.26;
      const hudStart = -Math.PI / 2;
      ctx!.lineWidth = 1;
      ctx!.strokeStyle = `rgba(${STEEL},0.22)`;
      ctx!.beginPath();
      ctx!.arc(g.cx, g.cy, hud, hudStart, hudStart + Math.PI * 2 * hudReveal);
      ctx!.stroke();
      const longTicks = new Path2D();
      const shortTicks = new Path2D();
      for (let deg = 0; deg < 360 * hudReveal; deg += 6) {
        const a = hudStart + (deg * Math.PI) / 180;
        const long = deg % 30 === 0;
        const inner = hud - (long ? 9 : 4);
        const path = long ? longTicks : shortTicks;
        path.moveTo(g.cx + Math.cos(a) * inner, g.cy + Math.sin(a) * inner);
        path.lineTo(g.cx + Math.cos(a) * hud, g.cy + Math.sin(a) * hud);
      }
      ctx!.strokeStyle = `rgba(${STEEL},0.45)`;
      ctx!.stroke(longTicks);
      ctx!.strokeStyle = `rgba(${STEEL},0.22)`;
      ctx!.stroke(shortTicks);
      const sweep = t * 0.7;
      ctx!.lineWidth = 2;
      for (let i = 0; i < (boot >= 1 ? 8 : 0); i += 1) {
        const a0 = sweep - (i + 1) * 0.09;
        ctx!.strokeStyle = `rgba(${EMBER},${0.5 * (1 - i / 8)})`;
        ctx!.beginPath();
        ctx!.arc(g.cx, g.cy, hud + 5, a0, a0 + 0.09);
        ctx!.stroke();
      }

      // Nodes, projected and lit by pulses.
      projected = nodes.map((n, index) => {
        const r = reveal[index];
        return project(rotate(r === 1 ? n : { x: n.x * r, y: n.y * r, z: n.z * r }, Y, P), g);
      });
      const lit = nodes.map((n) => nodeIntensity(n, time));

      // Links: back links faint, front links brighter, pulse-lit links glow ember.
      // Batched into a few paths keyed by colour and quantised alpha:
      // ~500 separate strokes per frame is what makes canvas slow.
      ctx!.lineWidth = 1;
      const linkPaths = new Map<string, Path2D>();
      for (const [i, j] of links) {
        const a = projected[i];
        const b = projected[j];
        const depth = (a.z + b.z) / 2; // -1 front .. 1 back
        const glow = Math.max(lit[i], lit[j]);
        const base = 0.05 + (1 - (depth + 1) / 2) * 0.22;
        const shown = Math.min(reveal[i], reveal[j]);
        if (shown < 0.05) continue;
        const alpha = Math.round((glow > 0.05 ? base + glow * 0.6 : base) * shown * 20) / 20;
        const key = `${glow > 0.05 ? EMBER : ASH}|${alpha}`;
        let path = linkPaths.get(key);
        if (!path) linkPaths.set(key, (path = new Path2D()));
        path.moveTo(a.x, a.y);
        path.lineTo(b.x, b.y);
      }
      for (const [key, path] of linkPaths) {
        const [color, alpha] = key.split("|");
        ctx!.strokeStyle = `rgba(${color},${alpha})`;
        ctx!.stroke(path);
      }

      const order = projected.map((_, index) => index).sort((a, b) => projected[b].z - projected[a].z);
      const drawNodes = (back: boolean) => {
        const paths = new Map<string, Path2D>();
        for (const index of order) {
          const p = projected[index];
          if (back ? p.z <= 0 : p.z > 0) continue;
          if (reveal[index] < 0.02) continue;
          const front = 1 - (p.z + 1) / 2;
          const size = (1.1 + front * 1.9) * p.s * (1 + lit[index] * 1.6) * (index === lockIndex ? 1.8 : 1);
          const key =
            lit[index] > 0.05
              ? `${EMBER}|${Math.round((0.5 + lit[index] * 0.5) * 10) / 10}`
              : `${ASH}|${Math.round((0.25 + front * 0.6) * 10) / 10}`;
          let path = paths.get(key);
          if (!path) paths.set(key, (path = new Path2D()));
          path.moveTo(p.x + size, p.y);
          path.arc(p.x, p.y, size, 0, Math.PI * 2);
        }
        for (const [key, path] of paths) {
          const [color, alpha] = key.split("|");
          ctx!.fillStyle = `rgba(${color},${alpha})`;
          ctx!.fill(path);
        }
      };

      // Back half of the sphere, behind the core.
      drawNodes(true);

      // Core glow and reactor coils.
      const breathe = reduceMotion ? 0 : Math.sin(t * 2.1) * 0.08;
      const intensity = (0.9 + breathe + coreHover * 0.35 + ignite * 0.9) * (0.35 + 0.65 * easeOut(boot / 0.4));
      const glow = ctx!.createRadialGradient(g.cx, g.cy, 0, g.cx, g.cy, g.radius * 0.78);
      glow.addColorStop(0, `rgba(${EMBER},${0.42 * intensity})`);
      glow.addColorStop(0.45, `rgba(${EMBER},${0.12 * intensity})`);
      glow.addColorStop(1, `rgba(${EMBER},0)`);
      ctx!.fillStyle = glow;
      ctx!.beginPath();
      ctx!.arc(g.cx, g.cy, g.radius * 0.78, 0, Math.PI * 2);
      ctx!.fill();

      const segments: Array<[number, number]> = Array.from({ length: 10 }, (_, k) => {
        const start = (k / 10) * Math.PI * 2;
        return [start, start + (Math.PI * 2) / 10 - 0.16];
      });
      strokeRing(g, 0.3, 0, 0, t * 0.5, Y, P, segments, MOLTEN, 0.85, 7);
      strokeRing(g, 0.42, Math.PI / 2.4, 0, -t * 0.35, Y, P, [[0, Math.PI * 2]], ASH, 0.35, 1.2);
      const ticks: Array<[number, number]> = Array.from({ length: 36 }, (_, k) => {
        const start = (k / 36) * Math.PI * 2;
        return [start, start + 0.04];
      });
      strokeRing(g, 0.42, Math.PI / 2.4, 0, -t * 0.35, Y, P, ticks, ASH, 0.6, 3);
      strokeRing(g, 0.56, -Math.PI / 3, Math.PI / 5, t * 0.22, Y, P, [[0, 1.2], [2.1, 3.3], [4.2, 5.4]], EMBER, 0.9, 2.4);

      const core = ctx!.createRadialGradient(g.cx, g.cy, 0, g.cx, g.cy, g.radius * 0.2);
      core.addColorStop(0, `rgba(${ASH},${Math.min(1, 0.95 * intensity)})`);
      core.addColorStop(0.35, `rgba(${MOLTEN},${Math.min(1, 0.85 * intensity)})`);
      core.addColorStop(1, `rgba(${EMBER},0)`);
      ctx!.fillStyle = core;
      ctx!.beginPath();
      ctx!.arc(g.cx, g.cy, g.radius * 0.2, 0, Math.PI * 2);
      ctx!.fill();

      // Front half of the sphere.
      drawNodes(false);

      // Labels on front-facing nodes.
      ctx!.font = `500 10px ${monoFamily}`;
      ctx!.textBaseline = "middle";
      for (const label of labelIndexes) {
        const p = projected[label.index];
        if (!p || p.z > -0.05) continue;
        const alpha = Math.min(1, (-p.z - 0.05) * 3) * clamp01((boot - 0.85) / 0.15);
        if (alpha <= 0) continue;
        const textWidth = ctx!.measureText(label.text).width;
        const right = p.x >= g.cx ? p.x + 38 + textWidth < width - 8 : p.x - 38 - textWidth < 8;
        const lx = p.x + (right ? 26 : -26);
        const ly = p.y - 14;
        ctx!.strokeStyle = `rgba(${STEEL},${0.6 * alpha})`;
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.moveTo(p.x, p.y);
        ctx!.lineTo(lx, ly);
        ctx!.lineTo(lx + (right ? 8 : -8), ly);
        ctx!.stroke();
        ctx!.fillStyle = `rgba(${ASH},${0.85 * alpha})`;
        ctx!.textAlign = right ? "left" : "right";
        ctx!.fillText(label.text, lx + (right ? 12 : -12), ly);
      }

      // Screen ripples from clicks.
      ripples = ripples.filter((ripple) => time - ripple.t0 < 900);
      for (const ripple of ripples) {
        const age = (time - ripple.t0) / 900;
        ctx!.strokeStyle = `rgba(${EMBER},${0.6 * (1 - age)})`;
        ctx!.lineWidth = 1.5;
        ctx!.beginPath();
        ctx!.arc(ripple.x, ripple.y, 8 + age * 120, 0, Math.PI * 2);
        ctx!.stroke();
      }

      drawHands(g, t);
    }

    /** Reticles for tracked hands, a target lock on the nearest node, and the zoom span. */
    function drawHands(g: ReturnType<typeof geometry>, t: number) {
      const hands = handEnabledRef.current ? handRef.current?.current.hands ?? [] : [];
      lockIndex = -1;
      if (!hands.length) return;
      const points = hands.map((h) => ({ x: h.x * width, y: h.y * height, pinching: h.pinching }));
      const primary = points[0];

      if (points.length === 2 && points[0].pinching && points[1].pinching) {
        const [a, b] = points;
        ctx!.setLineDash([4, 6]);
        ctx!.strokeStyle = `rgba(${MOLTEN},0.7)`;
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.moveTo(a.x, a.y);
        ctx!.lineTo(b.x, b.y);
        ctx!.stroke();
        ctx!.setLineDash([]);
        ctx!.font = `500 10px ${monoFamily}`;
        ctx!.textAlign = "center";
        ctx!.textBaseline = "bottom";
        ctx!.fillStyle = `rgba(${ASH},0.9)`;
        ctx!.fillText(`ZOOM ${zoom.toFixed(2)}×`, (a.x + b.x) / 2, (a.y + b.y) / 2 - 8);
      } else if (Math.hypot(primary.x - g.cx, primary.y - g.cy) > g.radius * 0.24) {
        // Lock onto the nearest front-facing node; a quick pinch pulses from it.
        let bestDistance = 70;
        projected.forEach((p, index) => {
          if (p.z > 0.1) return;
          const distance = Math.hypot(p.x - primary.x, p.y - primary.y);
          if (distance < bestDistance) {
            lockIndex = index;
            bestDistance = distance;
          }
        });
        if (lockIndex >= 0) {
          const p = projected[lockIndex];
          const s = 9;
          ctx!.strokeStyle = `rgba(${EMBER},0.95)`;
          ctx!.lineWidth = 1.5;
          ctx!.beginPath();
          for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
            ctx!.moveTo(p.x + sx * s, p.y + sy * (s - 4));
            ctx!.lineTo(p.x + sx * s, p.y + sy * s);
            ctx!.lineTo(p.x + sx * (s - 4), p.y + sy * s);
          }
          ctx!.stroke();
          ctx!.strokeStyle = `rgba(${EMBER},0.35)`;
          ctx!.lineWidth = 1;
          ctx!.beginPath();
          ctx!.moveTo(primary.x, primary.y);
          ctx!.lineTo(p.x, p.y);
          ctx!.stroke();
        }
      }

      for (const point of points) {
        const color = point.pinching ? MOLTEN : EMBER;
        const r = point.pinching ? 10 : 16;
        ctx!.strokeStyle = `rgba(${color},0.95)`;
        ctx!.lineWidth = 1.5;
        ctx!.beginPath();
        ctx!.arc(point.x, point.y, r, 0, Math.PI * 2);
        ctx!.stroke();
        const ticks = new Path2D();
        for (let k = 0; k < 4; k += 1) {
          const a = t * 1.6 + (k * Math.PI) / 2;
          ticks.moveTo(point.x + Math.cos(a) * (r + 3), point.y + Math.sin(a) * (r + 3));
          ticks.lineTo(point.x + Math.cos(a) * (r + 9), point.y + Math.sin(a) * (r + 9));
        }
        ctx!.stroke(ticks);
        ctx!.fillStyle = `rgba(${color},${point.pinching ? 0.9 : 0.6})`;
        ctx!.beginPath();
        ctx!.arc(point.x, point.y, point.pinching ? 3.5 : 2, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    /** Turns the latest hand positions and gestures into spin, tilt, zoom, pulses and ignition. */
    function applyHands(time: number, dt: number) {
      const input = handEnabledRef.current ? handRef.current?.current : undefined;
      const hands = input?.hands ?? [];
      if (!input || !hands.length) {
        handGrab = null;
        spreadStart = null;
        if (hadHands) {
          hadHands = false;
          handsGoneSince = time;
          targetTiltX = 0;
          targetTiltY = 0;
          coreHoverTarget = 0;
        }
        if (handsGoneSince && time - handsGoneSince > 1500) zoomTarget = 1;
        return;
      }
      hadHands = true;
      handsGoneSince = 0;
      const primary = hands[0];
      targetTiltX = primary.x - 0.5;
      targetTiltY = primary.y - 0.5;
      const g = geometry();
      const onCore = Math.hypot(primary.x * width - g.cx, primary.y * height - g.cy) < g.radius * 0.24;
      coreHoverTarget = onCore ? 1 : 0;

      if (input.fists !== seenFists) {
        seenFists = input.fists;
        igniteCore(time);
      }
      if (input.taps !== seenTaps) {
        seenTaps = input.taps;
        if (onCore) igniteCore(time);
        else {
          if (lockIndex >= 0) pulseFrom(nodes[lockIndex], time);
          ripples.push({ x: primary.x * width, y: primary.y * height, t0: time });
        }
      }

      if (hands.length === 2 && hands[0].pinching && hands[1].pinching) {
        handGrab = null;
        const spread = Math.hypot(hands[0].x - hands[1].x, hands[0].y - hands[1].y);
        if (!spreadStart) spreadStart = { spread: Math.max(0.05, spread), zoom: zoomTarget };
        zoomTarget = Math.max(0.7, Math.min(1.45, spreadStart.zoom * (spread / spreadStart.spread)));
        return;
      }
      spreadStart = null;

      if (!primary.pinching) {
        handGrab = null;
        return;
      }
      if (!handGrab) {
        handGrab = { x: primary.x, y: primary.y, t: time };
        spinVelocity = 0;
        pitchVelocity = 0;
        return;
      }
      const dx = (primary.x - handGrab.x) * width;
      const dy = (primary.y - handGrab.y) * height;
      if (dx === 0 && dy === 0) return;
      const elapsed = Math.max(dt, (time - handGrab.t) / 1000);
      yaw += dx * 0.007;
      pitch += dy * 0.005;
      // Camera frames arrive slower than animation frames, so smooth the release speed.
      spinVelocity = spinVelocity * 0.5 + ((dx * 0.007) / elapsed - autoSpin) * 0.5;
      pitchVelocity = pitchVelocity * 0.5 + ((dy * 0.005) / elapsed) * 0.5;
      handGrab = { x: primary.x, y: primary.y, t: time };
    }

    function step(time: number) {
      if (!running) return;
      const dt = Math.min(0.05, (time - (lastTime || time)) / 1000);
      lastTime = time;

      if (boot < 1) {
        boot = Math.min(1, boot + dt / 2.2);
        if (boot === 1) igniteCore(time);
      }
      applyHands(time, dt);

      if (!dragging && !handGrab) {
        yaw += (autoSpin + spinVelocity) * dt;
        pitch += pitchVelocity * dt;
        spinVelocity *= Math.pow(0.12, dt);
        pitchVelocity *= Math.pow(0.12, dt);
      }
      pitch = Math.max(-1.1, Math.min(0.7, pitch));
      const ease = Math.min(1, dt * 4);
      tiltX += (targetTiltX - tiltX) * ease;
      tiltY += (targetTiltY - tiltY) * ease;
      coreHover += (coreHoverTarget - coreHover) * ease;
      zoom += (zoomTarget - zoom) * Math.min(1, dt * 6);
      ignite = Math.max(0, ignite - dt * 1.4);
      pulses = pulses.filter((pulse) => time - pulse.t0 < 1600);

      draw(time);

      fpsFrames += 1;
      if (time - fpsSince > 500) {
        fps = Math.round((fpsFrames * 1000) / (time - fpsSince));
        if (!lowPower && fps < 30) {
          slowSince = slowSince || time;
          if (time - slowSince > 2500) {
            lowPower = true;
            nodes = [];
            resize();
          }
        } else {
          slowSince = 0;
        }
        fpsFrames = 0;
        fpsSince = time;
      }
      if (time - lastReadout > 300 && readoutRef.current) {
        lastReadout = time;
        readoutRef.current({
          nodes: nodes.length,
          links: links.length,
          spin: Math.round((autoSpin + spinVelocity) * (180 / Math.PI) * 10) / 10,
          fps,
          hands: handEnabledRef.current ? handRef.current?.current.hands.length ?? 0 : 0,
          zoom: Math.round(zoom * 100) / 100,
        });
      }

      // With reduced motion, only animate while something is actually changing.
      const settling =
        dragging ||
        handEnabledRef.current ||
        Math.abs(zoomTarget - zoom) > 0.005 ||
        pulses.length > 0 ||
        ripples.length > 0 ||
        ignite > 0 ||
        Math.abs(spinVelocity) > 0.01;
      if (reduceMotion && !settling) {
        running = false;
        return;
      }
      frame = requestAnimationFrame(step);
    }

    let visible = true;
    function wake() {
      if (running || !visible || document.hidden) return;
      running = true;
      lastTime = 0;
      fpsSince = performance.now();
      frame = requestAnimationFrame(step);
    }
    wakeRequest.current = wake;
    function sleep() {
      running = false;
      cancelAnimationFrame(frame);
    }

    const pointerPosition = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };

    function onPointerMove(event: PointerEvent) {
      const { x, y } = pointerPosition(event);
      const g = geometry();
      targetTiltX = x / width - 0.5;
      targetTiltY = y / height - 0.5;
      coreHoverTarget = Math.hypot(x - g.cx, y - g.cy) < g.radius * 0.24 ? 1 : 0;
      canvas.style.cursor = dragging ? "grabbing" : coreHoverTarget ? "pointer" : "grab";
      if (dragging) {
        const now = performance.now();
        const dx = x - lastPointer.x;
        const dy = y - lastPointer.y;
        const dt = Math.max(0.008, (now - lastPointer.t) / 1000);
        yaw += dx * 0.008;
        pitch += dy * 0.006;
        spinVelocity = (dx * 0.008) / dt - autoSpin;
        pitchVelocity = (dy * 0.006) / dt;
        // Fingers wobble more than mice, so a touch needs more travel before a tap becomes a drag.
        if (Math.hypot(x - downPointer.x, y - downPointer.y) > (downPointer.touch ? 10 : 4)) moved = true;
        lastPointer = { x, y, t: now };
      }
      wake();
    }

    function onPointerDown(event: PointerEvent) {
      const { x, y } = pointerPosition(event);
      dragging = true;
      moved = false;
      downPointer = { x, y, touch: event.pointerType === "touch" };
      spinVelocity = 0;
      pitchVelocity = 0;
      lastPointer = { x, y, t: performance.now() };
      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = "grabbing";
      wake();
    }

    function onPointerUp(event: PointerEvent) {
      const { x, y } = pointerPosition(event);
      dragging = false;
      canvas.style.cursor = "grab";
      if (moved) return;
      const time = performance.now();
      const g = geometry();
      if (Math.hypot(x - g.cx, y - g.cy) < g.radius * 0.24) {
        igniteCore(time);
        return;
      }
      // Pulse from the nearest front-facing node.
      let best = -1;
      let bestDistance = 44;
      projected.forEach((p, index) => {
        if (p.z > 0.1) return;
        const distance = Math.hypot(p.x - x, p.y - y);
        if (distance < bestDistance) {
          best = index;
          bestDistance = distance;
        }
      });
      if (best >= 0) pulseFrom(nodes[best], time);
      ripples.push({ x, y, t0: time });
      wake();
    }

    // A finger that lands inside the HUD ring steers the core and must not
    // scroll the page; outside the ring the page scrolls as usual. Pinch-zoom
    // (two fingers) is always left to the browser.
    function onTouchStart(event: TouchEvent) {
      const touch = event.touches[0];
      if (!touch || event.touches.length > 1) return;
      const rect = canvas.getBoundingClientRect();
      const g = geometry();
      if (Math.hypot(touch.clientX - rect.left - g.cx, touch.clientY - rect.top - g.cy) < g.radius * 1.26) {
        event.preventDefault();
      }
    }

    // The browser cancels a touch when it takes over to scroll the page; that is not a tap.
    function onPointerCancel() {
      dragging = false;
      canvas.style.cursor = "grab";
    }

    function onPointerLeave() {
      targetTiltX = 0;
      targetTiltY = 0;
      coreHoverTarget = 0;
      wake();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const intersection = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake();
        else sleep();
      },
      { threshold: 0.05 },
    );
    intersection.observe(canvas);

    const onVisibility = () => (document.hidden ? sleep() : wake());
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerCancel);
    canvas.addEventListener("touchstart", onTouchStart, { passive: false });
    canvas.addEventListener("pointerleave", onPointerLeave);
    wake();

    return () => {
      sleep();
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerCancel);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full cursor-grab font-mono [touch-action:pan-y]"
    />
  );
}

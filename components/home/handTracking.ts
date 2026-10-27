import type { HandLandmarker, NormalizedLandmark } from "@mediapipe/tasks-vision";

// Camera hand tracking for the Forge Core. Everything runs in the browser:
// MediaPipe's hand model reads the camera frames on this device and only
// fingertip positions leave this module. No frame is uploaded anywhere.

const MEDIAPIPE_VERSION = "1.0.1";
const WASM_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`;
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

export type HandPoint = { x: number; y: number; pinching: boolean };

/** What the Forge Core reads each frame. Positions are 0..1 across the stage, mirrored like a mirror. */
export type HandInput = {
  hands: HandPoint[];
  /** Increments when a closed fist forms. */
  fists: number;
  /** Increments on a quick pinch and release. */
  taps: number;
};

export type HandStatus = "loading" | "searching" | "tracking" | "denied" | "insecure" | "unsupported" | "error";

type TrackedHand = {
  x: number;
  y: number;
  pinching: boolean;
  pinchStart: number;
  pinchTravel: number;
  fist: boolean;
  fistSince: number;
  seen: number;
};

const FINGER_CONNECTIONS: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

/** "GPU" on a software WebGL renderer is far slower than plain CPU, so only use it on real hardware. */
function hasHardwareWebGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

const distance = (a: NormalizedLandmark, b: NormalizedLandmark) => Math.hypot(a.x - b.x, a.y - b.y);

// The camera's edges are hard to reach, so the middle 70% of the frame spans the whole stage.
const toStage = (value: number) => Math.max(0, Math.min(1, (value - 0.15) / 0.7));

function readHand(landmarks: NormalizedLandmark[]) {
  const palm = distance(landmarks[0], landmarks[9]) || 0.001;
  const pinchRatio = distance(landmarks[4], landmarks[8]) / palm;
  // A finger is curled when its tip is closer to the wrist than its middle joint.
  const curled = [
    [8, 6],
    [12, 10],
    [16, 14],
    [20, 18],
  ].filter(([tip, joint]) => distance(landmarks[tip], landmarks[0]) < distance(landmarks[joint], landmarks[0])).length;
  return { pinchRatio, fist: curled >= 4, index: landmarks[8], thumb: landmarks[4] };
}

export async function startHandTracking({
  video,
  preview,
  input,
  onStatus,
}: {
  video: HTMLVideoElement;
  preview: HTMLCanvasElement | null;
  input: HandInput;
  onStatus: (status: HandStatus) => void;
}): Promise<() => void> {
  let stopped = false;
  let stream: MediaStream | null = null;
  let landmarker: HandLandmarker | null = null;
  let frame = 0;

  const stop = () => {
    stopped = true;
    cancelAnimationFrame(frame);
    stream?.getTracks().forEach((track) => track.stop());
    video.srcObject = null;
    landmarker?.close();
    landmarker = null;
    input.hands = [];
  };

  if (!navigator.mediaDevices?.getUserMedia) {
    // Browsers hide the camera entirely on plain-http pages other than localhost.
    onStatus(window.isSecureContext ? "unsupported" : "insecure");
    return stop;
  }

  onStatus("loading");
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    });
  } catch (error) {
    onStatus(error instanceof DOMException && error.name === "NotAllowedError" ? "denied" : "error");
    return stop;
  }
  if (stopped) return stop;

  // iOS Safari only plays camera video inline if these are set before the stream.
  video.muted = true;
  video.playsInline = true;
  video.srcObject = stream;

  try {
    const [{ FilesetResolver, HandLandmarker }] = await Promise.all([import("@mediapipe/tasks-vision"), video.play()]);
    const fileset = await FilesetResolver.forVisionTasks(WASM_BASE);
    const options = (delegate: "GPU" | "CPU") => ({
      baseOptions: { modelAssetPath: MODEL_URL, delegate },
      runningMode: "VIDEO" as const,
      numHands: 2,
      minHandDetectionConfidence: 0.6,
      minTrackingConfidence: 0.5,
    });
    landmarker = hasHardwareWebGL()
      ? await HandLandmarker.createFromOptions(fileset, options("GPU")).catch(() =>
          HandLandmarker.createFromOptions(fileset, options("CPU")),
        )
      : await HandLandmarker.createFromOptions(fileset, options("CPU"));
  } catch (error) {
    console.error("[hand tracking]", error);
    stop();
    onStatus("error");
    return stop;
  }
  if (stopped) {
    stop();
    return stop;
  }

  const ctx = preview?.getContext("2d") ?? null;
  let tracked: TrackedHand[] = [];
  let lastVideoTime = -1;
  let lastDetect = 0;
  let interval = 33;
  let lastStatus: HandStatus | null = null;
  const setStatus = (status: HandStatus) => {
    if (status !== lastStatus) onStatus((lastStatus = status));
  };
  setStatus("searching");

  const loop = (now: number) => {
    if (stopped) return;
    frame = requestAnimationFrame(loop);
    // Up to ~30 detections a second is plenty for steering.
    if (!landmarker || document.hidden || now - lastDetect < interval || video.readyState < 2) return;
    if (video.currentTime === lastVideoTime) return;
    lastVideoTime = video.currentTime;
    lastDetect = now;

    const result = landmarker.detectForVideo(video, now);
    // On slow devices, space detections out so they take at most ~40% of the
    // main thread and the core keeps animating smoothly.
    const cost = performance.now() - now;
    interval = Math.max(33, interval * 0.8 + cost * 2.5 * 0.2);
    const found = result.landmarks.map(readHand);

    // Match each detected hand to the closest hand from the last frame so
    // positions stay smooth and the "primary" hand never swaps mid-gesture.
    const next: TrackedHand[] = [];
    const unclaimed = [...tracked];
    for (const hand of found) {
      const pinchOn = hand.pinchRatio < 0.32;
      const pinchOff = hand.pinchRatio > 0.48;
      // Point with the index fingertip; as the thumb closes in, slide toward the
      // pinch midpoint so closing a pinch doesn't jerk the reticle.
      const blend = Math.max(0, Math.min(1, (0.7 - hand.pinchRatio) / 0.4)) * 0.5;
      const x = toStage(1 - (hand.index.x + (hand.thumb.x - hand.index.x) * blend));
      const y = toStage(hand.index.y + (hand.thumb.y - hand.index.y) * blend);

      let previous: TrackedHand | undefined;
      let best = 0.35;
      for (const candidate of unclaimed) {
        const d = Math.hypot(candidate.x - x, candidate.y - y);
        if (d < best) {
          best = d;
          previous = candidate;
        }
      }
      if (previous) unclaimed.splice(unclaimed.indexOf(previous), 1);

      const smoothing = previous ? 0.45 : 1;
      const current: TrackedHand = previous
        ? { ...previous }
        : { x, y, pinching: false, pinchStart: 0, pinchTravel: 0, fist: false, fistSince: 0, seen: now };
      const dx = (x - current.x) * smoothing;
      const dy = (y - current.y) * smoothing;
      current.x += dx;
      current.y += dy;
      current.seen = now;

      const fist = hand.fist;
      if (fist && !current.fist) current.fistSince = now;
      if (fist && current.fist && current.fistSince && now - current.fistSince > 140) {
        input.fists += 1;
        current.fistSince = 0; // one ignite per fist
      }
      current.fist = fist;

      const wasPinching = current.pinching;
      if (!fist && !wasPinching && pinchOn) {
        current.pinching = true;
        current.pinchStart = now;
        current.pinchTravel = 0;
      } else if (wasPinching && (pinchOff || fist)) {
        current.pinching = false;
        if (!fist && now - current.pinchStart < 450 && current.pinchTravel < 0.04) input.taps += 1;
      }
      if (current.pinching) current.pinchTravel += Math.hypot(dx, dy);
      next.push(current);
    }
    // Keep a hand alive briefly through a dropped frame so a pinch-drag isn't cut short.
    for (const hand of unclaimed) if (now - hand.seen < 180) next.push(hand);
    tracked = next.slice(0, 2);
    input.hands = tracked.map((hand) => ({ x: hand.x, y: hand.y, pinching: hand.pinching }));
    setStatus(tracked.length ? "tracking" : "searching");

    if (ctx && preview) drawPreview(ctx, preview, result.landmarks, tracked);
  };
  frame = requestAnimationFrame(loop);

  return stop;
}

function drawPreview(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  hands: NormalizedLandmark[][],
  tracked: TrackedHand[],
) {
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  const pinching = tracked.some((hand) => hand.pinching);
  for (const landmarks of hands) {
    // Mirrored to match the mirrored video underneath.
    const px = (point: NormalizedLandmark) => (1 - point.x) * width;
    const py = (point: NormalizedLandmark) => point.y * height;
    ctx.strokeStyle = "rgba(242,237,229,0.75)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const [a, b] of FINGER_CONNECTIONS) {
      ctx.moveTo(px(landmarks[a]), py(landmarks[a]));
      ctx.lineTo(px(landmarks[b]), py(landmarks[b]));
    }
    ctx.stroke();
    ctx.fillStyle = "rgba(255,75,31,0.95)";
    for (const point of landmarks) {
      ctx.beginPath();
      ctx.arc(px(point), py(point), 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = pinching ? "rgba(255,176,59,1)" : "rgba(255,75,31,0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px(landmarks[4]), py(landmarks[4]));
    ctx.lineTo(px(landmarks[8]), py(landmarks[8]));
    ctx.stroke();
  }
}

/** Tiny WebAudio sound effects (no audio files). Only plays after a user gesture and when not muted. */

export type Sfx = "tap" | "correct" | "wrong" | "complete" | "heart-lost";

let ctx: AudioContext | null = null;

function audio() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
    } catch {
      return null;
    }
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(c: AudioContext, freq: number, start: number, duration: number, type: OscillatorType, volume = 0.12) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + start);
  gain.gain.setValueAtTime(0.0001, c.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(volume, c.currentTime + start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + duration);
  osc.connect(gain).connect(c.destination);
  osc.start(c.currentTime + start);
  osc.stop(c.currentTime + start + duration + 0.02);
}

export function playSfx(sfx: Sfx, enabled: boolean) {
  if (!enabled) return;
  const c = audio();
  if (!c) return;
  switch (sfx) {
    case "tap":
      tone(c, 520, 0, 0.06, "triangle", 0.06);
      break;
    case "correct":
      tone(c, 659, 0, 0.14, "triangle");
      tone(c, 880, 0.1, 0.22, "triangle");
      break;
    case "wrong":
      tone(c, 220, 0, 0.18, "sawtooth", 0.07);
      tone(c, 165, 0.12, 0.26, "sawtooth", 0.07);
      break;
    case "heart-lost":
      tone(c, 196, 0, 0.3, "square", 0.05);
      break;
    case "complete":
      [523, 659, 784, 1047].forEach((f, i) => tone(c, f, i * 0.11, 0.3, "triangle", 0.13));
      break;
  }
}

export function haptic(pattern: number | number[], enabled: boolean) {
  if (!enabled || typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* unsupported */
  }
}

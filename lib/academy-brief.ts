/** Beginner-friendly shortening of long assignment text (client-safe, pure). */

/** One short sentence: cut at a natural pause (colon, dash, "then") and never mid-word. */
export function shortMission(text: string, max = 130): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (!flat) return "";
  // First sentence, ignoring dots inside code or abbreviations like "e.g."
  const sentence = flat.split(/(?<=[.!?])\s+(?=[A-Z])/)[0] ?? flat;
  if (sentence.length <= max) return sentence.replace(/[:;,]$/, ".");

  const window = sentence.slice(0, max);
  const pause = Math.max(window.lastIndexOf(": "), window.lastIndexOf(" - "), window.lastIndexOf("; "));
  const earlyColon = sentence.indexOf(": ");
  const cut = earlyColon >= 30 && earlyColon <= max ? earlyColon : pause >= 30 ? pause : -1;
  if (cut > 0) return `${sentence.slice(0, cut).trim()}.`;

  const lastSpace = window.lastIndexOf(" ");
  return `${window.slice(0, lastSpace > 30 ? lastSpace : max).trim()}…`;
}

/** A checklist line: trimmed, no trailing period, capped in length. */
export function shortStep(text: string, max = 100): string {
  const flat = text.replace(/\s+/g, " ").trim().replace(/\.$/, "");
  if (flat.length <= max) return flat;
  const lastSpace = flat.lastIndexOf(" ", max);
  return `${flat.slice(0, lastSpace > 30 ? lastSpace : max).trim()}…`;
}

/** The short brief that goes at the top of a starter file: mission + a few numbered steps. */
export function beginnerBrief(assignment: string, deliverables: string[] = [], maxSteps = 4): string {
  const lines = [`Your mission: ${shortMission(assignment)}`];
  const steps = deliverables.map((d) => shortStep(d)).filter(Boolean).slice(0, maxSteps);
  if (steps.length) {
    lines.push("", "Steps:", ...steps.map((step, i) => `${i + 1}. ${step}`));
  }
  lines.push("", 'Write your code below, then press "Run code" to try it.');
  return lines.join("\n");
}

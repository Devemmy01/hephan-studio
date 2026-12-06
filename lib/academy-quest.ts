import type { GeneratedLesson } from "@/lib/academy";

/**
 * Quest engine: turns an existing lesson (takeaways, concept text, code
 * example, lesson check) into a short run of Duolingo-style cards. Pure and
 * client-safe, so no new course content has to be authored.
 */

export type QuestStep =
  | { id: string; kind: "learn"; emoji: string; eyebrow: string; title: string; body: string; code?: { language: string; code: string } }
  | {
      id: string;
      kind: "choice";
      /** Plain-text question (used for accessibility and as the fallback). */
      prompt: string;
      /** When the question embeds code: the intro line, the code block, and the closing question. */
      lead?: string;
      code?: string;
      ask?: string;
      options: string[];
      answerIndex: number;
      explanation: string;
    }
  | { id: string; kind: "fill"; prompt: string; before: string; after: string; options: string[]; answerIndex: number; explanation: string }
  | { id: string; kind: "order"; prompt: string; lines: string[]; solution: string[]; explanation: string };

export type QuestPlan = {
  steps: QuestStep[];
  /** Number of cards that are scored (everything except `learn`). */
  scoredCount: number;
};

const KEYWORDS: Record<string, string[]> = {
  python: ["if", "elif", "else", "for", "while", "def", "return", "print", "in", "import", "True", "False", "len", "range", "input"],
  javascript: ["if", "else", "for", "while", "function", "return", "const", "let", "console", "log", "true", "false", "length", "new"],
  typescript: ["if", "else", "for", "while", "function", "return", "const", "let", "interface", "type", "string", "number", "boolean", "console"],
  default: ["if", "else", "for", "while", "return", "print", "true", "false", "function"],
};

const ENCOURAGEMENTS = ["🌱", "💡", "🧩", "🚀", "🔭", "🎯", "🛠️", "✨"];

/**
 * Course text sometimes carries literal "\\n" / "\\t" sequences instead of real line
 * breaks. Turn those into real ones, but leave escapes inside quoted strings alone
 * (e.g. print("a\\nb") must stay as written). Apostrophes inside words are not quotes.
 */
function unescape(text?: string) {
  const src = text ?? "";
  let out = "";
  let quote: string | null = null;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === "\\" && !quote && (src[i + 1] === "n" || src[i + 1] === "t")) {
      out += src[i + 1] === "n" ? "\n" : "  ";
      i++;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      const isApostrophe = ch === "'" && /[A-Za-z]/.test(src[i - 1] ?? "") && /[A-Za-z]/.test(src[i + 1] ?? "");
      if (!isApostrophe) {
        if (quote === ch) quote = null;
        else if (!quote) quote = ch;
      }
    }
    out += ch;
  }
  return out;
}

function clean(text?: string) {
  return unescape(text).replace(/\s+/g, " ").trim();
}

/** Put each statement of a collapsed one-line snippet on its own line ("x = 3 x = x + 1" -> two lines). */
function expandInlineCode(code: string) {
  if (code.includes("\n")) return code;
  return code
    .replace(/;\s+/g, ";\n")
    .replace(/(?<=[\w)\]"'])\s+(?=[A-Za-z_][\w.]*\s*[-+*/%]?=(?!=))/g, "\n")
    .replace(/(?<=[\w)\]"'])\s+(?=(?:print|console\.log|return|if|elif|else|for|while|def|function)\b)/g, "\n");
}

const CODE_START = /^[A-Za-z_][\w.\[\]]*\s*(?:[-+*/%]?=(?!=)|\()/;

/**
 * Questions often jam code into a sentence, which confuses beginners:
 *   "After running: x = 5\nx = 10\nprint(x). What is printed?"
 *   "What happens to x after this code runs? x = 3 x = x + 1"
 * Split them into an intro, a proper code block, and (when present) the closing question.
 */
export function splitCodeQuestion(raw: string): { lead: string; code?: string; ask?: string } {
  const text = unescape(raw).trim();

  const fence = text.match(/```[a-z+#]*\n?([\s\S]*?)```/i);
  if (fence && fence.index !== undefined) {
    const lead = text.slice(0, fence.index).trim();
    const after = text.slice(fence.index + fence[0].length).trim();
    return { lead: lead || "Look at this code:", code: fence[1].replace(/\s+$/g, ""), ask: after || undefined };
  }

  // "Intro: code. Question?"
  const colon = text.indexOf(":");
  // The intro before the colon must be plain prose; a colon inside code ({ x: 1 }, f"Score: {n}") is not a split point.
  const introText = colon > 0 ? text.slice(0, colon) : "";
  const proseIntro =
    colon > 0 &&
    colon <= 80 &&
    !/[(){}\[\]"'`=?<>]/.test(introText) &&
    !/\b(?:const|let|var|def|function|class|interface|type|import|return)\b/.test(introText);
  if (proseIntro) {
    const rest = text.slice(colon + 1).trim();
    const looksLikeCode =
      /[=()]/.test(rest) && (/\n/.test(rest) || /[;{}]/.test(rest) || /\b\w+\s*=\s*\S/.test(rest) || /\w\([^)]*\)/.test(rest));
    if (looksLikeCode) {
      const m = rest.match(/^([\s\S]*?)[.\s]\s*([A-Z][^.!?\n]*\?)\s*$/);
      const codePart = (m ? m[1] : rest).replace(/[.\s]+$/g, "");
      if (codePart) {
        const lead = `${text.slice(0, colon).trim()}:`;
        return { lead, code: expandInlineCode(codePart), ask: m ? m[2].trim() : undefined };
      }
    }
  }

  // "Question? code": the first sentence break that is followed by something that starts like code.
  for (const match of text.matchAll(/\?\s+/g)) {
    const at = (match.index ?? 0) + match[0].length;
    const rest = text.slice(at).trim();
    if (CODE_START.test(rest) && /[=()]/.test(rest)) {
      const lead = text.slice(0, at).trim();
      if (lead.length < 12) continue;
      return { lead, code: expandInlineCode(rest.replace(/[.\s]+$/g, "")) };
    }
  }

  return { lead: clean(text) };
}

/** Split into sentences without breaking on dots inside code like `console.log` or `Promise.then`. */
function sentences(text: string) {
  return clean(text)
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"'`(\u2022])/)
    .filter(Boolean);
}

/** Trim a paragraph to a bite-sized card (whole sentences, at most ~maxChars). */
function bite(text: string, maxChars = 230) {
  let out = "";
  for (const sentence of sentences(text)) {
    if (out && (out + " " + sentence).length > maxChars) break;
    out = out ? `${out} ${sentence}` : sentence;
  }
  if (out.length > maxChars + 80) out = `${out.slice(0, maxChars).trimEnd()}…`;
  return out;
}

/** Deterministic pseudo-shuffle so a card's options don't move between renders. */
function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function hash(text: string) {
  let h = 7;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

function languageKey(language?: string) {
  const l = (language ?? "").toLowerCase();
  if (l.includes("python")) return "python";
  if (l.includes("typescript")) return "typescript";
  if (l.includes("javascript") || l === "js") return "javascript";
  return "default";
}

function stripFence(code: string) {
  return code.replace(/^```[a-z+#]*\n?/i, "").replace(/\n?```$/i, "").replace(/\s+$/g, "");
}

function buildFill(code: string, language: string, seed: number): QuestStep | null {
  const keywords = KEYWORDS[languageKey(language)];
  const lines = code.split("\n");
  const tokenRe = /[A-Za-z_][A-Za-z0-9_]*|\d+(?:\.\d+)?/g;

  type Candidate = { line: number; start: number; end: number; token: string; score: number };
  const candidates: Candidate[] = [];
  lines.forEach((line, lineIndex) => {
    if (/^\s*(#|\/\/)/.test(line)) return; // skip comments
    for (const match of line.matchAll(tokenRe)) {
      const token = match[0];
      const start = match.index ?? 0;
      const insideString = ((line.slice(0, start).match(/["'`]/g) ?? []).length % 2) === 1;
      if (insideString) continue;
      const isKeyword = keywords.includes(token);
      const isNumber = /^\d/.test(token);
      const score = isKeyword ? 3 : isNumber ? 2 : token.length > 2 ? 1 : 0;
      if (score > 0) candidates.push({ line: lineIndex, start, end: start + token.length, token, score });
    }
  });
  if (!candidates.length) return null;

  const best = Math.max(...candidates.map((c) => c.score));
  const pool = candidates.filter((c) => c.score === best);
  const pick = pool[seed % pool.length];

  // Distractors: other tokens from the snippet first, then language keywords.
  const sameKind = (t: string) => (/^\d/.test(pick.token) ? /^\d/.test(t) : !/^\d/.test(t));
  const fromCode = [...new Set(candidates.map((c) => c.token))].filter((t) => t !== pick.token && sameKind(t));
  const filler = /^\d/.test(pick.token)
    ? ["0", "1", "2", "5", "10"].filter((t) => t !== pick.token)
    : keywords.filter((t) => t !== pick.token);
  // Prefer look-alikes from the snippet itself so wrong answers feel plausible.
  const distractors = [
    ...seededShuffle(fromCode, seed),
    ...seededShuffle(
      filler.filter((t) => !fromCode.includes(t)),
      seed + 1,
    ),
  ].slice(0, 3);
  if (distractors.length < 2) return null;

  const options = seededShuffle([pick.token, ...distractors], seed + 3);
  const before = [...lines.slice(0, pick.line), lines[pick.line].slice(0, pick.start)].join("\n");
  const after = [lines[pick.line].slice(pick.end), ...lines.slice(pick.line + 1)].join("\n");
  return {
    id: `fill-${seed}`,
    kind: "fill",
    prompt: "Fill in the missing piece",
    before,
    after,
    options,
    answerIndex: options.indexOf(pick.token),
    explanation: `The missing piece is “${pick.token}”. Read the code out loud and it should make sense.`,
  };
}

function buildOrder(code: string): QuestStep | null {
  const lines = code
    .split("\n")
    .map((l) => l.replace(/\s+$/g, ""))
    .filter((l) => l.trim().length > 0);
  if (lines.length < 3 || lines.length > 7) return null;
  const trimmed = lines.map((l) => l.trim());
  if (new Set(trimmed).size !== trimmed.length) return null; // duplicate lines make the order ambiguous
  if (lines.some((l) => l.length > 70)) return null;
  const seed = hash(trimmed.join("|"));
  let shuffled = seededShuffle(lines, seed);
  if (shuffled.join("\n") === lines.join("\n")) shuffled = [...shuffled].reverse();
  return {
    id: `order-${seed}`,
    kind: "order",
    prompt: "Put the code in the right order",
    lines: shuffled,
    solution: lines,
    explanation: "Code runs from top to bottom, so each line has to set things up for the next one.",
  };
}

export function buildQuest(lesson: GeneratedLesson, language?: string): QuestPlan {
  const steps: QuestStep[] = [];
  const seed = hash(lesson.title);
  const takeaways = (lesson.keyTakeaways ?? []).map(clean).filter(Boolean);
  const concept = clean(lesson.conceptExplanation || lesson.explanation || lesson.notes);
  const code = lesson.codeExample?.code ? stripFence(lesson.codeExample.code) : "";

  // 1. Warm-up: why this matters, then the concept in bite-sized pieces.
  const intro = clean(lesson.goal || lesson.whyItMatters);
  if (intro) {
    steps.push({ id: "intro", kind: "learn", emoji: "🎯", eyebrow: "Your goal", title: "Here's what you'll learn", body: bite(intro) });
  }
  if (concept) {
    steps.push({
      id: "concept",
      kind: "learn",
      emoji: ENCOURAGEMENTS[seed % ENCOURAGEMENTS.length],
      eyebrow: "The idea",
      title: lesson.title,
      body: bite(concept, 280),
    });
  }
  if (code) {
    steps.push({
      id: "example",
      kind: "learn",
      emoji: "👀",
      eyebrow: "See it in action",
      title: "Read this example",
      body: bite(lesson.codeExample?.explanation ?? "Read it slowly, one line at a time.", 200),
      code: { language: lesson.codeExample?.language ?? language ?? "", code },
    });
  }

  // 2. Interleave practice: quick checks, a fill-in-the-blank and an ordering puzzle.
  const checks: QuestStep[] = [];
  (lesson.lessonAssessment ?? []).forEach((q, i) => {
    if (!q || typeof q === "string" || !q.options?.length) return;
    const parts = splitCodeQuestion(q.question);
    checks.push({
      id: `check-${i}`,
      kind: "choice",
      prompt: clean(q.question),
      ...(parts.code ? { lead: parts.lead, code: parts.code, ask: parts.ask } : {}),
      options: q.options.map(clean),
      answerIndex: q.correctAnswerIndex,
      explanation: clean(q.explanation),
    });
  });
  const fill = code ? buildFill(code, lesson.codeExample?.language ?? language ?? "", seed) : null;
  const order = code ? buildOrder(code) : null;

  const practice: QuestStep[] = [];
  const [first, ...restChecks] = checks;
  if (first) practice.push(first);
  if (fill) practice.push(fill);
  if (restChecks.length) practice.push(restChecks.shift()!);
  if (order) practice.push(order);
  practice.push(...restChecks);

  // 3. A takeaway recap card halfway through so long lessons breathe.
  if (takeaways.length && practice.length > 3) {
    practice.splice(Math.ceil(practice.length / 2), 0, {
      id: "recap",
      kind: "learn",
      emoji: "📌",
      eyebrow: "Quick recap",
      title: "Remember this",
      body: takeaways.slice(0, 3).map((t) => `• ${bite(t, 110)}`).join("\n"),
    });
  } else if (takeaways.length && !checks.length) {
    steps.push({
      id: "recap",
      kind: "learn",
      emoji: "📌",
      eyebrow: "Key takeaways",
      title: "Remember this",
      body: takeaways.slice(0, 4).map((t) => `• ${bite(t, 110)}`).join("\n"),
    });
  }
  steps.push(...practice);

  if (!steps.length) {
    steps.push({
      id: "fallback",
      kind: "learn",
      emoji: "📖",
      eyebrow: "Lesson",
      title: lesson.title,
      body: bite(lesson.practicalTask || "Open the full lesson to get started."),
    });
  }

  return { steps, scoredCount: steps.filter((s) => s.kind !== "learn").length };
}

/** Friendly feedback lines so every answer feels alive. */
export const CORRECT_LINES = ["Nice one!", "You got it!", "Spot on!", "Brilliant!", "Exactly right!", "That's the way!"];
export const WRONG_LINES = ["Not quite, you've got this.", "Close! Let's learn from it.", "Good try. Here's the trick.", "Almost! Mistakes help you learn."];
export const CHEERS = ["You're on fire!", "Unstoppable!", "Keep it going!", "Look at you go!"];

export function pickLine(lines: string[], seed: number) {
  return lines[Math.abs(seed) % lines.length];
}

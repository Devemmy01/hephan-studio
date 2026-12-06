import assert from "node:assert/strict";
import test from "node:test";
import { buildQuest } from "@/lib/academy-quest";
import { leagueForXp, weekKey } from "@/lib/academy-game-constants";
import type { GeneratedLesson } from "@/lib/academy";

const lesson: GeneratedLesson = {
  title: "The if Statement",
  goal: "Make your program choose between two paths.",
  conceptExplanation: "An if statement checks a condition. When it is true the block runs. Otherwise it is skipped.",
  notes: "",
  practicalTask: "",
  completionStatus: "not_started",
  keyTakeaways: ["if runs a block when its condition is True.", "else covers every other case.", "Indentation groups lines.", "Conditions use comparison operators."],
  codeExample: {
    language: "python",
    code: 'score = 84\nif score >= 90:\n    print("A")\nelif score >= 80:\n    print("B")\nelse:\n    print("C")',
    explanation: "Python checks each condition from the top.",
  },
  lessonAssessment: [
    { question: "What does if check?", options: ["A condition", "A colour"], correctAnswerIndex: 0, explanation: "A condition." },
    { question: "Which handles the rest?", options: ["then", "else"], correctAnswerIndex: 1, explanation: "else." },
  ],
};

test("quest: builds learn, choice, fill and order cards from one lesson", () => {
  const kinds = buildQuest(lesson, "Python").steps.map((s) => s.kind);
  for (const kind of ["learn", "choice", "fill", "order"]) assert.ok(kinds.includes(kind as never), `missing ${kind}`);
});

test("quest: fill card has its answer among the options and blanks exactly one token", () => {
  const fill = buildQuest(lesson, "Python").steps.find((s) => s.kind === "fill");
  assert.ok(fill && fill.kind === "fill");
  const answer = fill.options[fill.answerIndex];
  assert.equal(new Set(fill.options).size, fill.options.length, "options must be unique");
  const rebuilt = `${fill.before}${answer}${fill.after}`;
  assert.equal(rebuilt, lesson.codeExample!.code);
});

test("quest: order card is solvable and never starts already solved", () => {
  const order = buildQuest(lesson, "Python").steps.find((s) => s.kind === "order");
  assert.ok(order && order.kind === "order");
  assert.deepEqual([...order.lines].sort(), [...order.solution].sort());
  assert.notDeepEqual(order.lines, order.solution);
});

test("quest: scored count excludes learn cards and a bare lesson still gets a card", () => {
  const plan = buildQuest(lesson, "Python");
  assert.equal(plan.scoredCount, plan.steps.filter((s) => s.kind !== "learn").length);
  const bare = buildQuest({ title: "Bare", notes: "", practicalTask: "Try it.", completionStatus: "not_started" }, "Python");
  assert.ok(bare.steps.length >= 1);
});

test("quest: sentence trimming never starts mid-code", () => {
  const plan = buildQuest({ ...lesson, conceptExplanation: "Promise.resolve().then(fn) queues a microtask. console.log runs first. It matters." }, "JavaScript");
  const concept = plan.steps.find((s) => s.id === "concept");
  assert.ok(concept && concept.kind === "learn");
  assert.ok(concept.body.startsWith("Promise.resolve()"));
});

test("game: leagues follow lifetime XP and expose the next tier", () => {
  assert.equal(leagueForXp(0).league.id, "bronze");
  assert.equal(leagueForXp(1000).league.id, "silver");
  assert.equal(leagueForXp(99999).league.id, "diamond");
  assert.equal(leagueForXp(99999).next, null);
  assert.equal(leagueForXp(10).next?.id, "silver");
});

test("game: weekKey uses ISO weeks (Mon-Sun) in UTC", () => {
  assert.equal(weekKey(new Date("2026-01-01T12:00:00Z")), "2026-W01");
  assert.equal(weekKey(new Date("2026-11-05T09:00:00Z")), "2026-W45");
  assert.equal(weekKey(new Date("2026-11-08T23:59:00Z")), weekKey(new Date("2026-11-02T00:00:00Z")));
  assert.notEqual(weekKey(new Date("2026-11-09T00:00:00Z")), weekKey(new Date("2026-11-08T23:59:00Z")));
});

import { splitCodeQuestion } from "@/lib/academy-quest";

test("quest: code embedded in a question is split into intro, code block and question", () => {
  const parts = splitCodeQuestion("After running: x = 5\\nx = 10\\nprint(x). What is printed?");
  assert.equal(parts.lead, "After running:");
  assert.equal(parts.code, "x = 5\nx = 10\nprint(x)");
  assert.equal(parts.ask, "What is printed?");
});

test("quest: plain questions are left alone and escapes inside string literals survive", () => {
  assert.deepEqual(splitCodeQuestion("Which keyword handles every other case?"), { lead: "Which keyword handles every other case?" });
  const parts = splitCodeQuestion('What does this print: print("a\\nb")?');
  assert.ok(parts.code?.includes('print("a\\nb")'), "the \\n inside quotes must not become a real newline");
});

test("quest: fenced code in a question becomes a code block", () => {
  const parts = splitCodeQuestion("Look at this:\n```python\nx = 1\nprint(x)\n```\nWhat prints?");
  assert.equal(parts.code, "x = 1\nprint(x)");
  assert.equal(parts.ask, "What prints?");
});

test("quest: a choice card carries lead, code and ask when the question embeds code", () => {
  const plan = buildQuest(
    {
      title: "Variables",
      notes: "",
      practicalTask: "",
      completionStatus: "not_started",
      lessonAssessment: [{ question: "After running: x = 5\\nx = 10\\nprint(x). What is printed?", options: ["5", "10", "5 10", "An error"], correctAnswerIndex: 1, explanation: "x is reassigned." }],
    },
    "Python",
  );
  const choice = plan.steps.find((s) => s.kind === "choice");
  assert.ok(choice && choice.kind === "choice");
  assert.equal(choice.code, "x = 5\nx = 10\nprint(x)");
  assert.equal(choice.ask, "What is printed?");
});

test("quest: 'Question? code' with collapsed whitespace becomes a multi-line code block", () => {
  const parts = splitCodeQuestion("What happens to the value of x after this code runs? x = 3 x = x + 1");
  assert.equal(parts.lead, "What happens to the value of x after this code runs?");
  assert.equal(parts.code, "x = 3\nx = x + 1");
});

test("quest: collapsed statements split before print/assignment but never inside an expression", () => {
  assert.equal(splitCodeQuestion("What is printed? x = 5 y = x * 2 print(y)").code, "x = 5\ny = x * 2\nprint(y)");
  assert.equal(splitCodeQuestion("What does this evaluate to? total = a + b").code, "total = a + b");
  assert.equal(splitCodeQuestion("Is x == 3 true after x = 3?").code, undefined);
});

test("quest: colons inside code (ternaries, type annotations, objects) are not split points", () => {
  for (const q of [
    "Why does safeFetch use error instanceof Error ? error : new Error(String(error)) inside its catch block?",
    "Given const roleCounts: Record<string, number> = { admin: 1 }, what would happen if the key is missing?",
    "What does JSON.stringify({ x: 1 }) return?",
    'What does the f-string f"Score: {score}" do when score = 90?',
    "What does {n: n * 2 for n in range(1, 4)} produce?",
  ]) {
    assert.equal(splitCodeQuestion(q).code, undefined, q);
  }
});

import { beginnerBrief, shortMission, shortStep } from "@/lib/academy-brief";

test("brief: a long assignment becomes one short mission sentence", () => {
  const long = "Build a short 'About Me' script in the Academy workspace: create at least five variables describing yourself (name, age, city, hobby, and one more of your choice), then use print() statements and comments to display a readable mini-profile combining those variables into full sentences.";
  const mission = shortMission(long);
  assert.equal(mission, "Build a short 'About Me' script in the Academy workspace.");
  assert.ok(mission.length <= 130);
  assert.equal(shortMission("Print your name."), "Print your name.");
});

test("brief: starter header has the mission and at most four numbered steps", () => {
  const brief = beginnerBrief("Make a greeting program: ask a name then greet.", ["A", "B", "C", "D", "E", "F"].map((x) => `Step ${x}.`));
  const lines = brief.split("\n");
  assert.ok(lines[0].startsWith("Your mission: Make a greeting program"));
  assert.equal(lines.filter((l) => /^\d\. /.test(l)).length, 4);
  assert.ok(lines.at(-1)!.includes("Run code"));
  assert.equal(shortStep("Output reads well."), "Output reads well");
});

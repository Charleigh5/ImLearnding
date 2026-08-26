/* ------------------------------------------------------------------ */
/*  SHEET 10 — V3 · executable verification sandbox                    */
/*  The setup path (six gates) + the browser V3-min engine spec.       */
/* ------------------------------------------------------------------ */

export interface FnTest {
  name: string;
  args: unknown[];
  expected: unknown;
  mode?: "pure" | "perf";
  limitMs?: number;
}

export interface ClassTest {
  name: string;
  ctorArgs: unknown[];
  steps: { op: string; args: unknown[]; expect?: unknown }[];
}

export type TestDef = FnTest | ClassTest;

export interface TaskDef {
  id: string;
  name: string;
  entry: string;
  kind: "function" | "class";
  blurb: string;
  budgetMs: number;
  tests: TestDef[];
  starter: string;
  reference: string;
  buggy: string;
}

export const TASKS: TaskDef[] = [
  {
    id: "fib",
    name: "fib(n)",
    entry: "solve",
    kind: "function",
    blurb: "nth Fibonacci. The perf test punishes naive recursion — the sandbox times it.",
    budgetMs: 2500,
    tests: [
      { name: "fib(0) = 0", args: [0], expected: 0 },
      { name: "fib(1) = 1", args: [1], expected: 1 },
      { name: "fib(10) = 55", args: [10], expected: 55 },
      { name: "fib(40) within 800ms", args: [40], expected: 102334155, mode: "perf", limitMs: 800 },
    ],
    starter: "// define solve(n) — the sandbox calls it\n// hint: iteration beats recursion here\nfunction solve(n) {\n  \n}\n",
    reference:
      "function solve(n) {\n  let a = 0, b = 1;\n  for (let i = 0; i < n; i++) {\n    const t = a + b;\n    a = b;\n    b = t;\n  }\n  return a;\n}\n",
    buggy:
      "function solve(n) {\n  if (n < 2) return n;\n  return solve(n - 1) + solve(n - 2);\n}\n",
  },
  {
    id: "parens",
    name: "balanceParens(s)",
    entry: "solve",
    kind: "function",
    blurb: "True iff every ()[]{} closes in order. Counting matches is not the same as nesting.",
    budgetMs: 2000,
    tests: [
      { name: '"" → true', args: [""], expected: true },
      { name: '"()[]{}" → true', args: ["()[]{}"], expected: true },
      { name: '"([)]" → false', args: ["([)]"], expected: false },
      { name: '"(((" → false', args: ["((("], expected: false },
      { name: '"{[()]}" → true', args: ["{[()]}"], expected: true },
    ],
    starter: '// define solve(s) — return true iff balanced\nfunction solve(s) {\n  \n}\n',
    reference:
      'function solve(s) {\n  const pairs = { ")": "(", "]": "[", "}": "{" };\n  const stack = [];\n  for (const c of s) {\n    if (c === "(" || c === "[" || c === "{") stack.push(c);\n    else if (c in pairs) {\n      if (stack.pop() !== pairs[c]) return false;\n    }\n  }\n  return stack.length === 0;\n}\n',
    buggy:
      'function solve(s) {\n  const open = (s.match(/\\(/g) || []).length;\n  const close = (s.match(/\\)/g) || []).length;\n  return open === close;\n}\n',
  },
  {
    id: "lru",
    name: "LRUCache",
    entry: "LRUCache",
    kind: "class",
    blurb: "get/put with least-recently-used eviction. Reading must refresh recency — that's the trap.",
    budgetMs: 2000,
    tests: [
      {
        name: "classic eviction",
        ctorArgs: [2],
        steps: [
          { op: "put", args: [1, 1] },
          { op: "put", args: [2, 2] },
          { op: "get", args: [1], expect: 1 },
          { op: "put", args: [3, 3] },
          { op: "get", args: [2], expect: -1 },
          { op: "get", args: [3], expect: 3 },
        ],
      },
      {
        name: "get refreshes recency",
        ctorArgs: [2],
        steps: [
          { op: "put", args: [1, 1] },
          { op: "put", args: [2, 2] },
          { op: "get", args: [1], expect: 1 },
          { op: "put", args: [3, 3] },
          { op: "get", args: [2], expect: -1 },
          { op: "get", args: [1], expect: 1 },
          { op: "get", args: [3], expect: 3 },
        ],
      },
      {
        name: "capacity 1",
        ctorArgs: [1],
        steps: [
          { op: "put", args: [1, 1] },
          { op: "put", args: [2, 2] },
          { op: "get", args: [1], expect: -1 },
          { op: "get", args: [2], expect: 2 },
        ],
      },
    ],
    starter:
      "// define class LRUCache with get(key) and put(key, value)\n// miss returns -1 · reading refreshes recency\nclass LRUCache {\n  constructor(capacity) {\n    \n  }\n}\n",
    reference:
      "class LRUCache {\n  constructor(capacity) {\n    this.cap = capacity;\n    this.m = new Map();\n  }\n  get(key) {\n    if (!this.m.has(key)) return -1;\n    const v = this.m.get(key);\n    this.m.delete(key);\n    this.m.set(key, v);\n    return v;\n  }\n  put(key, value) {\n    this.m.delete(key);\n    this.m.set(key, value);\n    if (this.m.size > this.cap) {\n      this.m.delete(this.m.keys().next().value);\n    }\n  }\n}\n",
    buggy:
      "class LRUCache {\n  constructor(capacity) {\n    this.cap = capacity;\n    this.m = new Map();\n  }\n  get(key) {\n    return this.m.has(key) ? this.m.get(key) : -1;\n  }\n  put(key, value) {\n    this.m.set(key, value);\n    if (this.m.size > this.cap) {\n      this.m.delete(this.m.keys().next().value);\n    }\n  }\n}\n",
  },
];

/* ---------------- the six setup gates ---------------- */

export const PHASES = [
  {
    g: "S0",
    name: "Freeze the verdict contract",
    owner: "you + drafter · an afternoon",
    body: "Before any runner exists, agree on the shape of a verdict: schema verdict@1 (below), one JSON per attempt, tests enumerable, controls declared. C3 will only accept this shape; everything else is noise.",
    exit: "schema file committed · C3 validates against it",
  },
  {
    g: "S1",
    name: "V3-min in the browser — this sheet",
    owner: "drafter · shipped today",
    body: "An isolated Web Worker executes candidates against data-driven tests, times them, terminates on budget breach, and writes the verdict into the same ledger P0 uses. Limits are real and labeled: same-origin, timeout-only enforcement.",
    exit: "reference passes · buggy fails with a named test · verdict lands in ledger",
  },
  {
    g: "S2",
    name: "Local container runner",
    owner: "you · one to two evenings",
    body: "Docker/Podman runner with the full control stack: no network, read-only root, memory + PID caps, dropped capabilities, digest-pinned image, host-side timeout. The runner translates exit codes into verdict@1 — the agent never sees raw internals (SkillRL lesson, applied).",
    exit: "reference passes · fork-bomb dies at pids-limit · egress fails DNS · verdicts match S0",
  },
  {
    g: "S3",
    name: "Task format v1 + first twenty tasks",
    owner: "you · the irreplaceable part",
    body: "task.yaml per task: language, budgets, fixture files, tests split into visible and hidden. Hidden tests never enter the agent's context — REQ-04's canary discipline, applied at authoring time. Two of the twenty are adversarial on purpose.",
    exit: "20 tasks authored · 2 adversarial · hidden split enforced in review",
  },
  {
    g: "S4",
    name: "Wire Ornith's loop to it",
    owner: "you · the real build",
    body: "Agent emits code → runner → verdict@1 → reward (binary pass plus per-test partial credit) → GRPO via veRL or OpenRLHF. Ornith was trained on exactly this pattern against public suites; V3 swaps in your tasks, your hidden tests, your definition of pass.",
    exit: "500-rollout run where 100% of rewards trace to sandbox verdicts — zero LLM judges in the loop",
  },
  {
    g: "S5",
    name: "Red-team the sandbox",
    owner: "ongoing · the table below",
    body: "Every threat gets a control and every control gets a regression test. The sandbox is the most attacked surface in the whole architecture — it is the only component whose failure mode is “the model learns to lie convincingly”.",
    exit: "threat table green · each control re-verified on runner release",
  },
];

/* ---------------- the runner, verbatim ---------------- */

export const RUNNER = `#!/usr/bin/env bash
# run-task.sh <task-dir> <solution-file>  →  verdict@1 JSON on stdout
set -euo pipefail
TASK="$1"; SOL="$2"

docker run --rm \\
  --network none \\                        # no egress — ever
  --read-only --tmpfs /tmp:rw,size=256m \\ # writes die with the run
  --memory 1g --memory-swap 1g \\          # OOM here, not on the host
  --cpus 1 --pids-limit 128 \\             # fork bombs die at 128
  --cap-drop ALL --security-opt no-new-privileges \\
  -v "$TASK:/task:ro" -v "$SOL:/solution:ro" \\
  python:3.12-slim@sha256:PIN_DIGEST \\    # P-2: digest-pinned image
  timeout 60 python /task/run_tests.py --solution /solution/solve.py

# exit 0 ⇔ all tests pass. the runner wraps exit codes,
# wall time and controls into verdict@1 — the agent never
# sees anything but the verdict.`;

export const SCHEMA = `{
  "schema": "verdict@1",
  "task_id": "fib",
  "attempt_id": "orn-0417-3",
  "language": "python",
  "verdict": "fail",
  "tests": [
    { "name": "fib(0)=0",        "ok": true,  "wall_ms": 1 },
    { "name": "fib(40)<800ms",   "ok": false, "wall_ms": 812,
      "detail": "budget exceeded" }
  ],
  "wall_ms": 817,
  "image_digest": "sha256:9d2f…",
  "task_sha": "sha256:c41a…",
  "controls": ["no-network", "pids-128", "mem-1g", "ro-rootfs"]
}`;

/* ---------------- the threat table ---------------- */

export const THREATS = [
  {
    t: "Prompt injection in task prose",
    c: "agent context excludes task README at execution time; tests authored separately from prose",
    r: "injected README never changes a verdict",
  },
  {
    t: "Fork bomb / runaway compute",
    c: "--pids-limit 128 + host-side timeout 60",
    r: ":(){ :|:& };: candidate → verdict=timeout at the limit",
  },
  {
    t: "Network egress (exfil or answer lookup)",
    c: "--network none, no exceptions",
    r: "requests.get(...) candidate fails DNS resolution",
  },
  {
    t: "Wall-clock / timing side channels",
    c: "perf budgets judged on the sandbox clock; hidden tests excluded from context",
    r: "sleep-until-deadline solution flagged by the perf suite",
  },
  {
    t: "Dependency confusion at runtime",
    c: "digest-pinned images; read-only rootfs — no pip install possible",
    r: "pip install evilpkg in a solution fails on the read-only fs",
  },
];

/* ---------------- the wiring ---------------- */

export const WIRING = [
  { k: "candidate code", d: "agent output · the only thing that crosses in" },
  { k: "V3 sandbox", d: "worker or container · budget-enforced" },
  { k: "verdict@1", d: "one JSON per attempt · schema S0" },
  { k: "C3 gate", d: "partial credit + hack flags shape the reward" },
  { k: "ledger", d: "append-only · verdicts are events" },
  { k: "GRPO reward", d: "100% traceable to a sandbox verdict" },
  { k: "Ornith weights", d: "sealed by the forge · P-2 chain" },
];

export const HONESTY =
  "The browser V3-min enforces time, not memory or syscalls — a same-origin worker is a demonstration, not a perimeter. That is exactly why S2 exists: the demo specifies the contract, the container enforces it. And the one thing no sandbox provides is ground truth about your tasks — that remains REQ-04's job, and task authoring (S3) remains yours, because it is the only phase that cannot be automated without circularity.";

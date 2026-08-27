/* ------------------------------------------------------------------ */
/*  SHEET 08 — ORNITH BINDING · the model contract                     */
/*  Public record read Aug 2026: HF model card (ornith-ai), DeepRein-  */
/*  force writeups, community reports. Claims stamped by provenance.   */
/* ------------------------------------------------------------------ */

export type Stamp = "pinned" | "vendor-claim" | "unknown";

export interface CardField {
  k: string;
  v: string;
  stamp: Stamp;
  source?: string;
}

export const ORNITH_NAME = "Ornith-1.0";
export const ORNITH_MAKER = "DeepReinforce research collective";

export const CARD: CardField[] = [
  { k: "family", v: "Decoder LLM · agentic-coding specialist", stamp: "pinned", source: "HF model card, ornith-ai/Ornith-1.0-9B" },
  { k: "sizes", v: "9B public · 35B reported · 1.5 family announced", stamp: "pinned", source: "HF release + community reports" },
  { k: "training", v: "RL-based · jointly optimizes policy AND search scaffolds (“self-scaffolding”)", stamp: "vendor-claim", source: "model card self-description, unverified by us" },
  { k: "self-improvement", v: "Claimed — at TRAINING time, on the vendor's loop, against public coding benchmarks", stamp: "vendor-claim", source: "“a self-improving family of open-source models” — HF card" },
  { k: "architecture detail", v: "Model card calls it a “self-improving MoE” — topology unverified", stamp: "vendor-claim", source: "community transcription of the card" },
  { k: "base lineage", v: "UNKNOWN — Qwen comparisons exist; comparisons are not lineage", stamp: "unknown" },
  { k: "license", v: "“Open source” — exact terms not confirmed here", stamp: "unknown" },
  { k: "runs on", v: "Local-class hardware (9B is a local model in every report)", stamp: "pinned", source: "release coverage" },
];

export const GAP_AUDIT = {
  theirs: {
    title: "WHAT ORNITH'S LOOP ALREADY COVERS",
    tone: "text-gold",
    border: "border-gold/40",
    rows: [
      { dim: "what improves", v: "policy weights + scaffolds, jointly, via RL" },
      { dim: "where", v: "vendor training runs — before the model ever reaches you" },
      { dim: "measured by", v: "public agentic-coding benchmarks (their SOTA claim)" },
      { dim: "memory", v: "baked into weights; no runtime ledger, no rollback" },
      { dim: "boundaries", v: "none expressed — nothing says what it may never do on your machine" },
    ],
  },
  ours: {
    title: "WHAT ONLY YOUR MODULE CAN COVER",
    tone: "text-cyan",
    border: "border-cyan/40",
    rows: [
      { dim: "what improves", v: "its behavior on YOUR tasks — skills, context, verified post-training cycles" },
      { dim: "where", v: "your runtime + your forge, after the vendor's loop has ended" },
      { dim: "measured by", v: "your ground truth — coding admits hard checks: tests pass, types check, runs clean (REQ-04 school I+IV)" },
      { dim: "memory", v: "append-only ledger across sessions; failure lessons attributed; rollback is an entry" },
      { dim: "boundaries", v: "E1 envelope authored by you: sandbox depth, tool access, veto points" },
    ],
  },
  thesis:
    "Ornith improves at coding. The module makes it improve at YOUR coding — measurably, within limits you authored, with a ledger you can audit. Training-time recursion without runtime governance is SkillRL's borrowed agency, one vendor away.",
};

/* ---------------- the five pins only you can set ---------------- */

export interface Pin {
  id: string;
  field: string;
  why: string;
  options: { v: string; clause: string }[];
}

export const PINS: Pin[] = [
  {
    id: "ORN-01",
    field: "Deployment target",
    why: "Decides where the ledger lives and how much latency the verifier may spend.",
    options: [
      { v: "Local, single GPU", clause: "ORN-01 ⇒ ledger + verifier colocated with inference; verifier budget ≤ 2s; skills load from disk." },
      { v: "Local, multi-GPU", clause: "ORN-01 ⇒ ddp-tier forge eligible; ledger on shared volume; checkpoints hash-sealed per rank before consensus." },
      { v: "Served behind an API", clause: "ORN-01 ⇒ module is a sidecar: intercept, log, gate; the model never sees the ledger directly." },
      { v: "Edge / CPU-only", clause: "ORN-01 ⇒ post-training off-device; runtime module shrinks to B-plane + C3; forge is a batch job elsewhere." },
    ],
  },
  {
    id: "ORN-02",
    field: "Post-training intent",
    why: "Decides whether the L−1 bridge is live, staged, or out of scope — and which toolchain earns it.",
    options: [
      { v: "Inference-time only", clause: "ORN-02 ⇒ L−1 stays sealed; module = B/C/E planes; definition can reach CONTRACT without a forge." },
      { v: "Continue with SFT", clause: "ORN-02 ⇒ forge staged: 9B decoder is OUTSIDE flodl-hf's wired families → route via axolotl/unsloth today, flodl custom module tracked as REQ-F1." },
      { v: "Continue with RL", clause: "ORN-02 ⇒ forge staged at highest risk: RL needs reward design — that reward IS your REQ-04 set, or the loop optimizes a fiction." },
      { v: "Undecided", clause: "ORN-02 ⇒ bind inference-time first; post-training stays STAGED until ORN-03 produces ground truth worth optimizing." },
    ],
  },
  {
    id: "ORN-03",
    field: "Ground truth for “better at your coding”",
    why: "Without this, no post-training cycle may start and no skill may promote. GN-01.",
    options: [
      { v: "My own task suite with tests", clause: "ORN-03 ⇒ school I+IV anchor live: pass/fail is programmable; rubric shrinks to intent + non-forcing + design quality." },
      { v: "Public coding benchmarks", clause: "ORN-03 ⇒ vendor's own anchor reused — allowed, but Goodhart risk is maximal: it already optimized these." },
      { v: "Human review of diffs", clause: "ORN-03 ⇒ school II: 200 dual-graded code reviews; κ ≥ 0.61 before the judge scales." },
      { v: "None yet", clause: "ORN-03 ⇒ HARD STOP on all promotion paths; seeding the suite is phase 0 of the module, not phase 3." },
    ],
  },
  {
    id: "ORN-04",
    field: "Execution sandbox — the agentic red line",
    why: "An agentic coder that runs code is an agent with hands. E1 is authored here.",
    options: [
      { v: "Full shell, my risk", clause: "ORN-04 ⇒ E1 minimal; ledger audits every command; veto is post-hoc only — the strongest case for ORN-03 existing." },
      { v: "Containerized sandbox", clause: "ORN-04 ⇒ E1 default: runs sealed per-task, network off by default, exits reviewed before anything persists." },
      { v: "No execution, code only", clause: "ORN-04 ⇒ ground truth loses school I (tests can't run) — ORN-03 must compensate with review or trace replay." },
    ],
  },
  {
    id: "ORN-05",
    field: "Time horizon",
    why: "Sets ledger durability, skill retirement cadence, and how much governance is load-bearing vs overhead.",
    options: [
      { v: "Experiments (weeks)", clause: "ORN-05 ⇒ in-memory ledger acceptable; skip retirement; governance = 3 invariants, no more." },
      { v: "A quarter", clause: "ORN-05 ⇒ persistent ledger, monthly skill retirement, REQ-04 set v1.1 due before week 8." },
      { v: "Years", clause: "ORN-05 ⇒ full treatment: schema migrations, checkpoint museum, E3 audit calendar, the drawing becomes a living document." },
    ],
  },
];

/* ---------------- definition completeness ---------------- */

export const PUBLIC_PINS = 6; // card fields confirmed from the public record
export const USER_PINS = PINS.length;
export const TOTAL_PINS = PUBLIC_PINS + USER_PINS;

export function defClass(pct: number): { name: string; tone: string } {
  if (pct >= 100) return { name: "SEALED CONTRACT", tone: "text-jade" };
  if (pct >= 80) return { name: "CONTRACT", tone: "text-jade" };
  if (pct >= 55) return { name: "SPEC", tone: "text-cyan" };
  if (pct >= 30) return { name: "OUTLINE", tone: "text-gold" };
  return { name: "SKETCH", tone: "text-stamp" };
}

/* ---------------- the plan of action ---------------- */

export const PLAN = [
  {
    step: "01",
    name: "Pin the five unknowns",
    owner: "you — right here",
    exit: "5/5 pins set · definition ≥ 100% · binding v0.1 sealed",
    body: "The public record defines the model; only you can define its envelope. Each pin writes a clause into the binding and routes the toolchain. This sheet is the instrument.",
  },
  {
    step: "02",
    name: "Seed your ground truth",
    owner: "you + drafter",
    exit: "≥ 20 of your coding tasks with runnable checks, dual-graded",
    body: "Coding is the rare domain where ground truth is partly programmable — tests, types, clean runs. Seed REQ-04's school I/IV anchor from your real backlog before touching any post-training loop.",
  },
  {
    step: "03",
    name: "Bind the runtime loop",
    owner: "drafter",
    exit: "ledger + verifier + skill bank live against Ornith's traces; first skill promoted through the gate",
    body: "B2/B3/C3/D4 specialized for agentic coding: skills are procedures with tests, verdicts are test runs plus rubric, every trace appended. The forge waits; the loop doesn't.",
  },
  {
    step: "04",
    name: "First gated post-training cycle",
    owner: "drafter — under your pins",
    exit: "one sealed checkpoint promoted on YOUR split, or rejected with a ledgered reason",
    body: "Only if ORN-02 opens the bridge: recipe → train → hash-seal → replay-verify → eval-gate. A clean REJECT is a success of the module, not a failure of the model.",
  },
];

export const HONESTY =
  "Every vendor claim above is stamped as such — Ornith's self-improvement is real in the sense that its paper and card say so; this audit has not re-run their RL loop and cannot from here. The base lineage and license are UNKNOWN, not guessed. And the sharpest caveat: a model that improved itself on public coding benchmarks has no obligation to improve on your code. That obligation is what the binding manufactures — clause by answered clause.";

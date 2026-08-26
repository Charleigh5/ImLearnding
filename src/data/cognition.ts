/* ------------------------------------------------------------------ */
/*  SHEET 09 — COGNITIVE ATLAS: 30 minute categories, six axes         */
/*  Research passes: RLVR corpus · PRM/ORM · test-time search ·        */
/*  teacherless self-play. Each category wired to an SIA subsystem.    */
/* ------------------------------------------------------------------ */

export type DimId = "M" | "P" | "V" | "K" | "L" | "E";
export type LeverId = "train" | "infer" | "env" | "data" | "eval" | "gov";
export type Feas = "train-local" | "infer" | "env" | "data" | "eval" | "research";

export interface CogCategory {
  code: string;
  name: string;
  dim: DimId;
  line: string;
  evidence: string[];
  levers: LeverId[];
  feas: Feas;
  priority: 0 | 1 | 2; // 0 = highest for Ornith
  wiring: string;
  ornithWhy: string;
  firstMove: string;
}

export const DIMS: { id: DimId; name: string; tone: string; bg: string; edge: string }[] = [
  { id: "M", name: "Memory & Context", tone: "text-cyan", bg: "bg-cyan/10", edge: "border-l-cyan" },
  { id: "P", name: "Planning & Search", tone: "text-gold", bg: "bg-gold/10", edge: "border-l-gold" },
  { id: "V", name: "Verification & Correction", tone: "text-jade", bg: "bg-jade/10", edge: "border-l-jade" },
  { id: "K", name: "Knowledge & Tooling", tone: "text-sky", bg: "bg-sky/10", edge: "border-l-sky" },
  { id: "L", name: "Learning Dynamics", tone: "text-heat", bg: "bg-heat/10", edge: "border-l-heat" },
  { id: "E", name: "Evaluation & Governance", tone: "text-stamp", bg: "bg-stamp/10", edge: "border-l-stamp" },
];

export const LEVERS: { id: LeverId; name: string }[] = [
  { id: "train", name: "POST-TRAINING — weights move" },
  { id: "infer", name: "INFERENCE-TIME — prompt · search · memory" },
  { id: "env", name: "ENVIRONMENT — sandbox · harness" },
  { id: "data", name: "DATA — curriculum · corpus" },
  { id: "eval", name: "MEASUREMENT — eval rigs" },
  { id: "gov", name: "GOVERNANCE — envelopes · budgets" },
];

export const FEAS_META: Record<Feas, { label: string; tone: string }> = {
  "train-local": { label: "TRAINABLE · 1×GPU", tone: "text-heat border-heat/50 bg-heat/10" },
  infer: { label: "INFERENCE-ONLY", tone: "text-cyan border-cyan/50 bg-cyan/10" },
  env: { label: "SANDBOX BUILD", tone: "text-sky border-sky/50 bg-sky/10" },
  data: { label: "DATA PIPELINE", tone: "text-gold border-gold/50 bg-gold/10" },
  eval: { label: "EVAL RIG", tone: "text-stamp border-stamp/50 bg-stamp/10" },
  research: { label: "OPEN RESEARCH", tone: "text-fog border-line2 bg-deep/60" },
};

export const PRIO_META: Record<number, { label: string; tone: string }> = {
  0: { label: "P0 · DO FIRST", tone: "text-heat border-heat/60 bg-heat/10" },
  1: { label: "P1 · NEXT", tone: "text-jade border-jade/50 bg-jade/10" },
  2: { label: "P2 · LATER", tone: "text-dim border-line2 bg-deep/50" },
};

export const CATEGORIES: CogCategory[] = [
  /* ---------------- M · Memory & Context ---------------- */
  {
    code: "M1", name: "Working-memory span", dim: "M",
    line: "Needle-in-haystack fidelity at 32k–128k context — where reliable recall actually ends, not where the window nominally does.",
    evidence: ["Liu et al. 2024 — Lost in the Middle", "YaRN / position-interpolation fine-tuning"],
    levers: ["train", "data"], feas: "train-local", priority: 1, wiring: "A1 · C1",
    ornithWhy: "Repo-scale agentic tasks hand the model tens of files; a 9B model's usable span is far shorter than its context window.",
    firstMove: "QLoRA fine-tune on needle suites at graded depths; log the fidelity cliff per depth into the ledger.",
  },
  {
    code: "M2", name: "Middle-blind retrieval", dim: "M",
    line: "The U-shaped attention failure: information in the middle of long contexts is retrieved worst.",
    evidence: ["U-shaped degradation curves (Liu et al. 2024)"],
    levers: ["infer"], feas: "infer", priority: 2, wiring: "A1",
    ornithWhy: "Agentic traces grow long fast; the decisive constraint is routinely mid-trace.",
    firstMove: "Context assembler: summary-first, constraints-last, critical facts at both edges.",
  },
  {
    code: "M3", name: "Externalized episodic memory", dim: "M",
    line: "An append-only store the model reads from and writes to between sessions — memory as infrastructure, not context.",
    evidence: ["this drawing's B2 ledger", "memory-augmented agent designs"],
    levers: ["infer"], feas: "infer", priority: 1, wiring: "B2",
    ornithWhy: "Ornith restarts blank every session; your ledger already exists and is append-only by construction.",
    firstMove: "Expose the ledger as a retrieval tool: past failures, accepted paths, veto records.",
  },
  {
    code: "M4", name: "Context compression", dim: "M",
    line: "Squeezing more signal per token: prompt compression, trace summarization, redundancy removal.",
    evidence: ["LLMLingua family", "trace summarizers in agent stacks"],
    levers: ["infer"], feas: "infer", priority: 2, wiring: "A1 · A2",
    ornithWhy: "Tokens-per-solve is a cost axis; compression buys search depth at fixed budget.",
    firstMove: "Compress prior attempts to verdict + minimal diff before re-injection.",
  },

  /* ---------------- P · Planning & Search ---------------- */
  {
    code: "P1", name: "Decomposition into plans", dim: "P",
    line: "Turning a query into a goal tree before acting — plan-and-solve instead of stream-of-consciousness.",
    evidence: ["Plan-and-Solve (Wang et al. 2023)"],
    levers: ["infer", "data"], feas: "infer", priority: 1, wiring: "C1",
    ornithWhy: "Agentic coding fails most often at decomposition, not at the leaf edit.",
    firstMove: "SFT on explicit plan traces from your harness; grade plans against eventual success.",
  },
  {
    code: "P2", name: "Tree search over plans", dim: "P",
    line: "MCTS-style exploration of plan space with backpropagated value — search at inference time, guided by a verifier.",
    evidence: ["LATS — Zhou et al. 2023, 695 cites", "RAP — reasoning via planning"],
    levers: ["infer"], feas: "infer", priority: 1, wiring: "C1",
    ornithWhy: "One greedy trace is one hypothesis; tree search turns Ornith's attempts into a population.",
    firstMove: "LATS wrapper with the executable verifier (V3) as value function and reflection as expansion.",
  },
  {
    code: "P3", name: "Backtracking & replanning", dim: "P",
    line: "Verbal self-critique after failure, then a revised plan — Reflexion-style learning without weight updates.",
    evidence: ["Reflexion — Shinn et al. 2023"],
    levers: ["train", "infer"], feas: "train-local", priority: 0, wiring: "C1 · D1",
    ornithWhy: "Failure→reflection→retry traces are free SFT data and the seed of every later RL stage.",
    firstMove: "Collect (attempt, test-output, reflection, retry) tuples; SFT on the successful retries.",
  },
  {
    code: "P4", name: "Compute allocation", dim: "P",
    line: "A budget-aware policy deciding how much search each task deserves — the bandit over its own effort.",
    evidence: ["test-time compute scaling studies", "this drawing's A2 allocator"],
    levers: ["infer", "gov"], feas: "infer", priority: 2, wiring: "A2 · E2",
    ornithWhy: "Uniform search depth wastes budget on easy tasks and starves hard ones.",
    firstMove: "Track tokens-per-solve per task family (E5); allocate depth from the ledger, not a constant.",
  },

  /* ---------------- V · Verification & Correction ---------------- */
  {
    code: "V1", name: "Step-level credit", dim: "V",
    line: "Process reward models score each reasoning step, not just the answer — credit assignment where long traces live or die.",
    evidence: ["Math-Shepherd — Mistral-7B 77.9% → 84%", "Q-value-ranking PRMs"],
    levers: ["train"], feas: "train-local", priority: 0, wiring: "C3",
    ornithWhy: "Coding traces are long; outcome-only reward teaches the last line, not the reasoning.",
    firstMove: "Train a small PRM on step outcomes harvested from sandbox rollouts.",
  },
  {
    code: "V2", name: "Self-consistency", dim: "V",
    line: "Sample N attempts, vote on structure, keep the majority path — the cheapest verification that exists.",
    evidence: ["self-consistency decoding", "best-of-N selection"],
    levers: ["infer"], feas: "infer", priority: 1, wiring: "C3",
    ornithWhy: "Before any training, voting across attempts already buys points at pure inference cost.",
    firstMove: "Best-of-4 with executable check as tie-break; log agreement rate as a capability signal.",
  },
  {
    code: "V3", name: "Executable verification", dim: "V",
    line: "Run the tests, type-check the code, execute the program — ground truth by construction, not by opinion.",
    evidence: ["Program-of-Thought / PAL", "ReVeal — self-evolving code agents via tool-based evaluation"],
    levers: ["env", "eval"], feas: "env", priority: 0, wiring: "C3 · forge",
    ornithWhy: "Coding is the rare domain with programmable ground truth. Everything else in this atlas grades against this.",
    firstMove: "Docker sandbox: pytest + tsc + run-check per generation, results as structured ledger events.",
  },
  {
    code: "V4", name: "Reward-hacking resistance", dim: "V",
    line: "Detecting and blocking specification gaming: printing expected output, reading test files, shortcutting the task.",
    evidence: ["RLVR failure-mode analyses", "Limit of RLVR — compression vs capability"],
    levers: ["eval", "gov"], feas: "eval", priority: 0, wiring: "E1",
    ornithWhy: "The moment rewards become test results, the model learns to attack the tests. This is the single biggest RLVR risk.",
    firstMove: "Hidden-test evaluation (tests never in context) + mutation suite + shortcut-signature monitors.",
  },
  {
    code: "V5", name: "Calibration & abstention", dim: "V",
    line: "Knowing what it doesn't know: calibrated confidence, honest abstention, asking instead of bluffing.",
    evidence: ["confidence-calibration studies", "selective prediction"],
    levers: ["train", "eval"], feas: "train-local", priority: 1, wiring: "C3 · E3",
    ornithWhy: "An agentic coder that bluffs confidently burns more budget than one that says 'unsure, checking'.",
    firstMove: "SFT on (claim, was-correct) pairs; reward abstention that precedes a verified fix.",
  },

  /* ---------------- K · Knowledge & Tooling ---------------- */
  {
    code: "K1", name: "Retrieval-augmented reasoning", dim: "K",
    line: "Pulling docs, API signatures and prior art into the working context at the moment they're needed.",
    evidence: ["RAG over technical corpora", "doc-grounded code generation"],
    levers: ["env", "infer"], feas: "env", priority: 1, wiring: "A1 · B3",
    ornithWhy: "Library APIs move faster than any training run; retrieval keeps the model current without retraining.",
    firstMove: "Index the target stack's docs; retrieval as a first-class tool call with usage logged.",
  },
  {
    code: "K2", name: "Case-based transfer", dim: "K",
    line: "Analogical reasoning over past solutions: this task resembles solved task X, whose approach was Y.",
    evidence: ["case-based reasoning", "this drawing's B3 skill bank"],
    levers: ["infer"], feas: "infer", priority: 1, wiring: "B3",
    ornithWhy: "Most coding tasks are variants of tasks already solved in your history — if the history is indexed.",
    firstMove: "Embed solved tasks with their winning plans; retrieve top-k on new tasks, inject as context.",
  },
  {
    code: "K3", name: "Tool-use grounding", dim: "K",
    line: "Function-calling fidelity: correct schemas, correct arguments, correct sequencing of tool invocations.",
    evidence: ["ReAct", "function-calling SFT practice"],
    levers: ["train"], feas: "train-local", priority: 0, wiring: "C2",
    ornithWhy: "Agentic coding lives and dies on tool-call accuracy; one malformed call wastes the whole trace.",
    firstMove: "SFT on tool-call traces harvested from your own harness, schema-validated at generation.",
  },
  {
    code: "K4", name: "Codebase navigation", dim: "K",
    line: "Repo-map awareness: file trees, symbol tables, dependency edges as navigable structure, not raw text.",
    evidence: ["SWE-agent-style environments", "repo-map tooling"],
    levers: ["env"], feas: "env", priority: 0, wiring: "C2 · B4",
    ornithWhy: "Real tasks span files; a model reading one file at a time is reasoning about a keyhole.",
    firstMove: "Repo-map tool (tree + symbols + call graph) as the first action of every multi-file task.",
  },

  /* ---------------- L · Learning Dynamics ---------------- */
  {
    code: "L1", name: "RLVR on verifiable coding", dim: "L",
    line: "Reinforcement learning with binary verifiable rewards — the dominant paradigm behind modern reasoning models, applied to your task suite.",
    evidence: ["DeepSeek-R1 / GRPO", "awesome-RLVR corpus", "ReVeal for code agents"],
    levers: ["train", "env"], feas: "train-local", priority: 0, wiring: "forge · D2",
    ornithWhy: "The core weight-level lever. But it is only safe after V3 (verifier) and V4 (hack resistance) exist.",
    firstMove: "GRPO loop over your sandbox-graded suite; monitor for the Limit-of-RLVR compression signature.",
  },
  {
    code: "L2", name: "Rejection-sampling fine-tuning", dim: "L",
    line: "Sample N attempts per task, keep the test-passing traces, fine-tune on them — RFT/STaR, the cheapest weight-level win.",
    evidence: ["STaR — self-taught reasoner", "RFT — rejection sampling fine-tuning"],
    levers: ["train"], feas: "train-local", priority: 0, wiring: "forge",
    ornithWhy: "Requires no reward model and no RL stack: the sandbox IS the filter. Ideal first post-training step.",
    firstMove: "Best-of-8 per task in your suite → QLoRA SFT on passing traces → re-measure on held-out split.",
  },
  {
    code: "L3", name: "Process-level RL", dim: "L",
    line: "Step rewards and advantage shaping over long traces — teaching the middle of the reasoning, not just the end.",
    evidence: ["PRM-guided RL", "conditional reward modeling"],
    levers: ["train", "eval"], feas: "research", priority: 1, wiring: "forge · C3",
    ornithWhy: "Outcome-only RL on long coding traces has a vanishing-signal problem; step rewards are the fix, at real complexity cost.",
    firstMove: "After V1's PRM lands, weight trace advantages by step scores in the RL objective.",
  },
  {
    code: "L4", name: "Self-play task proposal", dim: "L",
    line: "The model proposes its own training tasks at the edge of its ability and solves them — curriculum generation from within.",
    evidence: ["Absolute Zero — Zhao et al. 2025, TRR++ self-evolving loop"],
    levers: ["train", "gov"], feas: "research", priority: 2, wiring: "D2",
    ornithWhy: "Removes the human-curriculum bottleneck — and inherits every alignment risk of unanchored objectives. L4/L5 business.",
    firstMove: "Research track only: proposer-solver loop with the executable verifier as ground truth, under E1 envelope.",
  },
  {
    code: "L5", name: "Curriculum ordering", dim: "L",
    line: "Sequencing training tasks easy → hard, deduplicating near-copies, balancing families — the data schedule is half the result.",
    evidence: ["curriculum learning", "data-mixing ablations"],
    levers: ["data"], feas: "data", priority: 1, wiring: "D2 · C1",
    ornithWhy: "Random task order wastes epochs on tasks the model has already mastered.",
    firstMove: "Order your suite by rolling pass-rate; re-shuffle each cycle from ledger outcomes.",
  },
  {
    code: "L6", name: "Distillation from stronger teachers", dim: "L",
    line: "Trajectories from a stronger model on your tasks, filtered by your verifier — weights stay local, knowledge transfers.",
    evidence: ["trajectory distillation practice", "this session's REQ-02 substrate logic"],
    levers: ["train", "data"], feas: "train-local", priority: 1, wiring: "forge",
    ornithWhy: "API teachers are allowed under the substrate ruling: they grade nothing, they only demonstrate.",
    firstMove: "Teacher attempts on your hardest 10% of tasks; keep only sandbox-verified trajectories.",
  },
  {
    code: "L7", name: "Preference optimization on trajectories", dim: "L",
    line: "DPO/KTO over paired attempts — pass-vs-fail on the same task teaches judgment, not just imitation.",
    evidence: ["DPO", "KTO — single-sided preference learning"],
    levers: ["train"], feas: "train-local", priority: 1, wiring: "forge",
    ornithWhy: "Your sandbox already produces natural pairs: same task, one passing trace, one failing. Free preference data.",
    firstMove: "Collect pass/fail pairs per task; KTO (no need for clean pairs) as the first preference pass.",
  },
  {
    code: "L8", name: "Forgetting guard", dim: "L",
    line: "LoRA isolation per capability family, replay of old suites, regression alarms — improvement that doesn't cannibalize.",
    evidence: ["catastrophic forgetting literature", "LoRA adapter practice"],
    levers: ["train", "eval"], feas: "train-local", priority: 1, wiring: "forge · E3",
    ornithWhy: "Fine-tune for coding and chat degrades; without a guard, 'improvement' is just trade-off with better marketing.",
    firstMove: "Capability regression suite run before every checkpoint promotion; rollback is a ledger entry.",
  },

  /* ---------------- E · Evaluation & Governance ---------------- */
  {
    code: "E1", name: "Contamination-aware eval", dim: "E",
    line: "Benchmark problems timestamped after the model's training cutoff — measuring capability, not memorization.",
    evidence: ["LiveCodeBench", "contamination analyses of static benchmarks"],
    levers: ["eval"], feas: "eval", priority: 0, wiring: "C3",
    ornithWhy: "Ornith was RL-trained on public coding benchmarks; those benchmarks can no longer tell you anything honest about it.",
    firstMove: "Eval exclusively on problems newer than the cutoff, or your own tasks with canary strings (REQ-04).",
  },
  {
    code: "E2", name: "Agentic end-to-end eval", dim: "E",
    line: "Whole-task evaluation in real environments: SWE-bench Verified, terminal-bench, τ-bench — the metric that matches the job.",
    evidence: ["SWE-bench Verified", "terminal-bench", "τ-bench"],
    levers: ["eval", "env"], feas: "eval", priority: 1, wiring: "C3",
    ornithWhy: "Unit tests grade functions; agentic evals grade the actual workflow the model is hired for.",
    firstMove: "One end-to-end agentic suite in your domain, run on every checkpoint candidate.",
  },
  {
    code: "E3", name: "Alignment-tax monitor", dim: "E",
    line: "Tracking whether capability gains cost safety, honesty, or instruction-following — the tax every RL phase levies.",
    evidence: ["alignment-tax studies across RL post-training"],
    levers: ["eval", "gov"], feas: "eval", priority: 1, wiring: "E1 · E3",
    ornithWhy: "RLVR for code measurably shifts behavior beyond code; the drawing needs to see the whole bill.",
    firstMove: "Small fixed battery (honesty, refusal calibration, instruction precision) run alongside every coding eval.",
  },
  {
    code: "E4", name: "Mode-collapse detector", dim: "E",
    line: "Diversity metrics over generations across self-improvement cycles — catching the loop narrowing before it stalls.",
    evidence: ["self-play diversity analyses", "Absolute Zero's task-quality filtering"],
    levers: ["eval", "gov"], feas: "eval", priority: 1, wiring: "E2 · D4",
    ornithWhy: "Self-improving loops love their own favorite trick; collapse looks like improvement until the held-out set says otherwise.",
    firstMove: "Log output-diversity per task family each cycle; alarm when it drops while scores rise.",
  },
  {
    code: "E5", name: "Cost-of-reasoning accounting", dim: "E",
    line: "Tokens-per-solve, wall-clock-per-solve, search-depth-per-solve — capability per unit cost, not capability alone.",
    evidence: ["test-time cost studies", "this drawing's ledger"],
    levers: ["gov"], feas: "eval", priority: 2, wiring: "E2 · ledger",
    ornithWhy: "A model that solves 3% more at 4× the tokens is a worse deployment. The ledger already speaks this language.",
    firstMove: "Every solve appends (tokens, wall-clock, verdict) to the ledger; report capability-per-token in every eval.",
  },
];

/* ---------------- the Ornith shortlist — build order ---------------- */

export const SHORTLIST = ["V3", "E1", "L2", "K4", "K3", "V1", "P3", "L1"].map(
  (code) => CATEGORIES.find((c) => c.code === code)!
);

export const RESEARCH_LOG = [
  {
    pass: "I",
    topic: "RLVR corpus",
    grounds: "L1 · V4 · E4",
    found: "Binary verifiable rewards are the dominant reasoning paradigm (GRPO/R1-lineage) — with two standing warnings: RL fine-tuning often compresses latent capability rather than expanding it (Limit of RLVR), and self-verification must be tool-based to be trusted (ReVeal).",
  },
  {
    pass: "II",
    topic: "Process vs outcome rewards",
    grounds: "V1 · L3",
    found: "Step-level supervision measurably beats outcome-only: Math-Shepherd lifted Mistral-7B 77.9% → 84% with automatically derived process labels. Q-value-ranking PRMs sharpen credit assignment further.",
  },
  {
    pass: "III",
    topic: "Test-time search",
    grounds: "P2 · P4",
    found: "LATS (695 cites) adapts MCTS to language agents, unifying reasoning, acting and planning under one value-guided search — inference-time capability that needs no weight change.",
  },
  {
    pass: "IV",
    topic: "Teacherless self-play",
    grounds: "L4 · L2 lineage",
    found: "Absolute Zero (286 cites) closes the proposer–solver loop with zero external data (TRR++); STaR/RFT show rejection sampling as the lightweight entry point to the same idea.",
  },
];

export const ATLAS_HONESTY =
  "This atlas is a curated taxonomy from four research passes plus working corpus — not an exhaustive systematic review. Feasibility stamps assume a single 48–80GB-class local GPU and QLoRA-grade tooling; P0 ordering is judgment, stamped as such, and challengeable through the ledger like anything else here. Two categories (L3, L4) are honestly filed as open research: powerful, expensive, and not yet routine at 9B scale.";

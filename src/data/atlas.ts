export const ARC = {
  name: "RSI ATLAS",
  answer:
    "The most successful framework is not one paper. It is a stack — six levels of loop, from the context window to the mechanism that improves the mechanism — governed by a single law: nothing improves unless the improvement itself is measured.",
  core: "CoALA (the map) × Self-Rewarding LMs (the engine) × RLVR (the scaler) × Skill Libraries (the memory)",
};

export const TICKER = [
  { t: "SELF-REWARDING LMS", y: "2024" },
  { t: "RLVR", y: "2024–26" },
  { t: "ABSOLUTE ZERO", y: "2025" },
  { t: "ALPHAEVOLVE", y: "2025" },
  { t: "VOYAGER", y: "2023" },
  { t: "REFLEXION", y: "2023" },
  { t: "STaR", y: "2022" },
  { t: "SKILLRL", y: "2026" },
  { t: "ADAS", y: "2024" },
  { t: "GÖDEL AGENT", y: "2024" },
  { t: "CONSTITUTIONAL AI", y: "2022" },
  { t: "SPIN", y: "2024" },
  { t: "ReST-EM", y: "2024" },
  { t: "DSPy", y: "2023" },
  { t: "rSTAR-MATH", y: "2025" },
  { t: "FUNSEARCH", y: "2023" },
];

export interface Level {
  id: string;
  code: string;
  name: string;
  loop: string;
  changes: string;
  detail: string;
  frameworks: string[];
  evidence: string;
  failure: string;
  tone: "sky" | "jade" | "gold" | "coral";
}

export const LEVELS: Level[] = [
  {
    id: "l0",
    code: "L0",
    name: "Context",
    loop: "ms → s",
    changes: "what the model sees",
    detail:
      "The fastest loop there is, and the only one a deployed model fully controls. Retrieval, scratchpads, self-critique and prompt compilation all live here. Gains are real but evaporate with the session — unless something above them catches what falls.",
    frameworks: ["RAG", "CoALA working memory", "Self-Refine", "Tree of Thoughts", "LATS", "DSPy / TextGrad"],
    evidence: "Self-Refine: same model, ~+20% average absolute across 7 tasks via generate→feedback→refine.",
    failure: "Context rot — the improvement dies at end of turn if no higher level writes it down.",
    tone: "sky",
  },
  {
    id: "l1",
    code: "L1",
    name: "Skill & Procedure",
    loop: "min → hrs",
    changes: "external skill libraries",
    detail:
      "Experience is compressed into reusable procedures outside the weights. Voyager's skill library and SkillRL's SkillBank proved abstraction beats memorization — but only attribution turns a library into a learner, and most systems never add the ledger.",
    frameworks: ["Voyager", "ExpeL", "SkillRL", "ADAS"],
    evidence: "Voyager discovers 3.3× more unique items than the strongest baseline and transfers skills zero-shot to a new world.",
    failure: "Accumulation without attribution — the SkillRL² audit: union-only updates, no retirement, no measured utility.",
    tone: "jade",
  },
  {
    id: "l2",
    code: "L2",
    name: "Judgment & Preference",
    loop: "hrs → days",
    changes: "the judge itself",
    detail:
      "The pivotal level. If the model can judge outputs better than it produces them, it can bootstrap: generate, score, and keep the best. Self-Rewarding LMs made the judge and the policy the same learner — the most direct recursion ever run at scale.",
    frameworks: ["Constitutional AI", "RLAIF", "Self-Rewarding LMs", "SPIN"],
    evidence: "Meta's Self-Rewarding LMs: M0→M3 iterations lift both instruction-following and judging; M3 out-scores GPT-4 as a judge.",
    failure: "Judge drift and Goodhart — a corrupted judge poisons every level above it.",
    tone: "gold",
  },
  {
    id: "l3",
    code: "L3",
    name: "Reasoning Distillation",
    loop: "days",
    changes: "reasoning, from itself",
    detail:
      "The model generates rationales, filters them against outcomes, and trains on its own best thinking. STaR showed reasoning can be bootstrapped from almost nothing; ReST-EM showed the loop can be as simple as generate-filter-finetune, repeated.",
    frameworks: ["STaR", "Quiet-STaR", "ReST", "ReST-EM"],
    evidence: "STaR bootstraps GSM8k from ~16% to ~36% accuracy with zero new human-annotated data.",
    failure: "Self-consumption collapse — distilled from itself too long, variance dies and capability follows.",
    tone: "sky",
  },
  {
    id: "l4",
    code: "L4",
    name: "Verifiable-Reward RL",
    loop: "days → weeks",
    changes: "the weights",
    detail:
      "The current frontier engine. When the reward is executable — a unit test, a checked answer, a Python verifier — the model can scale improvement without human labels or a learned critic. Absolute Zero closes the last gap: the model proposes the tasks that maximize its own learning.",
    frameworks: ["RLVR / R1-lineage", "rStar-Math", "Absolute Zero"],
    evidence: "Absolute Zero (NeurIPS'25): zero external data — propose, solve, execute, keep. Reasoning rises on its own supply.",
    failure: "The verifier ceiling — you cannot out-learn your signal, and reward hacking lives exactly at that ceiling.",
    tone: "coral",
  },
  {
    id: "l5",
    code: "L5",
    name: "Mechanism Search",
    loop: "weeks +",
    changes: "the improvement process",
    detail:
      "Recursion applied to recursion: search over algorithms, agent architectures, and training pipelines themselves. AlphaEvolve improved the kernel scheduling of the model that runs AlphaEvolve. This is the level where 'self-improvement' stops being a metaphor.",
    frameworks: ["AlphaEvolve", "FunSearch", "Gödel Agent", "bilevel autoresearch", "ADAS meta-search"],
    evidence: "AlphaEvolve found a 48-multiplication algorithm for 4×4 complex matrix products — the first since Strassen 1969 — and improved Gemini's own training pipeline.",
    failure: "Unbounded cost and the anchoring question: who anchors the anchor?",
    tone: "gold",
  },
];

export interface Framework {
  rank: number;
  name: string;
  year: string;
  level: string;
  lift: string;
  loop: string;
}

export const FRAMEWORKS: Framework[] = [
  { rank: 1, name: "Self-Rewarding LMs", year: "2024", level: "L2", lift: "Judge and policy improve together — M3 out-scores GPT-4 as a judge", loop: "days" },
  { rank: 2, name: "RLVR · R1-lineage", year: "2024–26", level: "L4", lift: "The reasoning leap's engine: executable rewards, no critic", loop: "weeks" },
  { rank: 3, name: "Absolute Zero", year: "2025", level: "L4", lift: "Zero-resource: the model proposes the tasks that maximize its own learning", loop: "weeks" },
  { rank: 4, name: "AlphaEvolve", year: "2025", level: "L5", lift: "Discovered faster algorithms — then improved its own model's training pipeline", loop: "weeks+" },
  { rank: 5, name: "Voyager", year: "2023", level: "L1", lift: "The original skill-library recursion: 3.3× unique items, zero-shot transfer", loop: "hours" },
  { rank: 6, name: "Reflexion", year: "2023", level: "L0", lift: "Verbal RL: HumanEval 80 → 91% pass@1 with words, not gradients", loop: "minutes" },
  { rank: 7, name: "STaR", year: "2022", level: "L3", lift: "Self-taught reasoner: GSM8k ~16% → ~36% from its own rationales", loop: "days" },
  { rank: 8, name: "SkillRL", year: "2026", level: "L1·L4", lift: "Skills and policy co-evolve inside GRPO: +15.3% over memory baselines", loop: "hours" },
  { rank: 9, name: "ADAS", year: "2024", level: "L5", lift: "Meta agent search recursively discovers stronger agents than humans designed", loop: "days" },
  { rank: 10, name: "DSPy / TextGrad", year: "2023", level: "L0", lift: "Compile prompts and pipelines from a metric — gradients made of text", loop: "minutes" },
];

export interface Law {
  no: string;
  name: string;
  statement: string;
  body: string;
  source: string;
  tone: "coral" | "gold" | "jade" | "sky";
}

export const LAWS: Law[] = [
  {
    no: "01",
    name: "The Verifier Ceiling",
    statement: "No level climbs above the quality of its signal.",
    body:
      "Goodhart's law is not a footnote to recursive self-improvement — it is the operating system. Every level inherits the ceiling of the level that scores it: a hackable reward in L4 caps the weights; a drifting judge in L2 caps everything above it. Improve the verifier before you scale the loop.",
    source: "evidence: reward hacking in RLVR · the autoresearch val_bpb audit",
    tone: "coral",
  },
  {
    no: "02",
    name: "Attribution Before Accumulation",
    statement: "An unmeasured update is sediment, not learning.",
    body:
      "SkillRL's skill bank grew by union only — add_skills() everywhere, remove_skill() never called, no record of which skill helped which task. Libraries that cannot answer 'did you help, and how do you know?' are archives, not learners. Every entry needs a ledger: injected, task, outcome.",
    source: "evidence: the SkillRL² audit, finding W-01",
    tone: "gold",
  },
  {
    no: "03",
    name: "Forgetting Is an Operator",
    statement: "A library that only grows is a landfill.",
    body:
      "Retirement, merging and demotion must be first-class operations. Voyager's skills persist only while useful; the alternative — dyn_-prefixed skills crowding static ones out of top-k forever — is exactly how SkillRL's recursion stalled at append-only. Finite budgets force evolution; infinity excuses it.",
    source: "evidence: SkillRL's dyn_ prefix hack · Voyager's skill curation",
    tone: "jade",
  },
  {
    no: "04",
    name: "The Loop Must Eat Itself",
    statement: "The improver is subject to improvement.",
    body:
      "Bilevel recursion is the line between automation and self-improvement. Bilevel autoresearch optimizes program.md, not just train.py. AlphaEvolve improved the pipeline that trains the model inside AlphaEvolve. Any stack whose mechanism-search level is a manual step is one level short of recursive.",
    source: "evidence: bilevel autoresearch (arXiv 2603.23420) · AlphaEvolve's self-targeted kernels",
    tone: "sky",
  },
  {
    no: "05",
    name: "Anchor, Then Climb",
    statement: "Self-reward without an anchor drifts.",
    body:
      "Constitutional AI's insight survives every newer engine: the judge needs a fixed point outside itself — a constitution, a verifier suite, a human-held invariant. Alignment is not a constraint on the climb; it is what makes the climb recursive instead of runaway. The introspection threshold is a live research question, not a solved one.",
    source: "evidence: Constitutional AI · 'the introspection threshold for RSI' (arXiv 2607.04277)",
    tone: "coral",
  },
];

export const PROTOCOL = [
  {
    step: "A",
    name: "Decompose intent",
    what: "Rewrite the query into explicit success criteria before generating a single token of answer.",
    why: "Aligned and intent-driven by construction — the criteria, not the vibes, define done.",
    root: "Constitutional AI · intent decomposition",
  },
  {
    step: "B",
    name: "Ground before generating",
    what: "Tools first, memory second: fetch, read, cite. Every load-bearing claim gets a source it can be checked against.",
    why: "Knowledgeable and contextual — the response is anchored to the actual artifact, not a plausible reconstruction of it.",
    root: "RAG · ReAct · this site's primary-source rule",
  },
  {
    step: "C",
    name: "Critique inside the turn",
    what: "Draft → adversarial review against the criteria from step A → patch. Compress Reflexion into one context window.",
    why: "The cheapest recursion available: judge-and-revise before the user ever sees v1.",
    root: "Self-Refine · Reflexion",
  },
  {
    step: "D",
    name: "Crystallize the procedure",
    what: "When a method works twice, name it and write it down as a reusable skill with explicit inputs, outputs, and failure modes.",
    why: "L0 gains become L1 assets. A skill is just a context improvement that survived two uses.",
    root: "Voyager · SkillRL distillation",
  },
  {
    step: "E",
    name: "Keep a failure ledger",
    what: "Record what failed and why, in the open. Calibration beats confidence; honest negatives are training signal.",
    why: "Without it, the same failure is paid for twice. With it, failures compound like wins do.",
    root: "the SkillRL² retry-queue · honest calibration",
  },
];

export const LIVING_PROOF = [
  {
    turn: "turn 1",
    what: "autoresearch audit",
    delta: "secondary sources, overclaimed findings, dressed-up process",
    v: "v1",
    tone: "coral" as const,
  },
  {
    turn: "turn 2",
    what: "the rewrite",
    delta: "primary sources only, explicit calibration, named every hedge — 'don't force anything' became a law",
    v: "v2",
    tone: "gold" as const,
  },
  {
    turn: "turn 3",
    what: "SkillRL² audit",
    delta: "read two source files in full, cited commits and issues, labeled the simulation synthetic on the tin",
    v: "v3",
    tone: "jade" as const,
  },
  {
    turn: "turn 4",
    what: "this atlas",
    delta: "the audit method becomes the object of study — recursion depth increases on every iteration",
    v: "v4",
    tone: "sky" as const,
  },
];

export const FRONTIER = [
  {
    q: "Can verifiers bootstrap without ground truth?",
    body: "Absolute Zero proves it inside formal domains. Outside them — open-ended, aesthetic, social — the verifier must be manufactured, and manufacturing is where Goodhart enters.",
  },
  {
    q: "How do you contain reward over-optimization?",
    body: "Every level above L2 inherits its judge's blind spots. Active research: verifier ensembles, debate, debate-of-verifiers, and hard caps on KL from the anchored policy.",
  },
  {
    q: "Does self-consumption collapse?",
    body: "Models trained on their own outputs lose variance, then capability. The fixes so far: fresh entropy (environment rollouts, self-play opponents), and keeping a frozen reference generation.",
  },
  {
    q: "Do L1 skills transfer into L4 learning?",
    body: "SkillRL's ablation says yes, weakly (+5.5%). The open question is the transfer coefficient — and whether attributed skills (SkillRL²) raise it, which nobody has measured yet.",
  },
  {
    q: "When is autonomous improvement sustainable, not degenerative?",
    body: "The 'introspection threshold' question: bounded loops improve, unbounded ones drift. The threshold itself — how much self-reference a system tolerates — is unmapped.",
  },
];

export const SOURCES = [
  { label: "A Survey on Self-Evolution of Large Language Models (arXiv 2404.14387)", url: "https://arxiv.org/abs/2404.14387" },
  { label: "A Survey of Self-Evolving Agents — 251 citations (arXiv 2507.21046)", url: "https://arxiv.org/abs/2507.21046" },
  { label: "Recursive Self-Improvement in AI: From Bounded Loops… (arXiv 2607.07663)", url: "https://arxiv.org/html/2607.07663v1" },
  { label: "The Introspection Threshold for Recursive Self-Improvement (arXiv 2607.04277)", url: "https://arxiv.org/html/2607.04277v1" },
  { label: "awesome-rsi — curated research map of recursive self-improvement", url: "https://github.com/lobehub/awesome-rsi" },
  { label: "Self-Rewarding Language Models (Yuan et al., Meta · arXiv 2401.10020)", url: "https://arxiv.org/abs/2401.10020" },
  { label: "Absolute Zero: Reinforced Self-play Reasoning with Zero Data (NeurIPS 2025)", url: "https://neurips.cc/virtual/2025/poster/116121" },
  { label: "AlphaEvolve — a Gemini-powered coding agent for algorithmic discovery", url: "https://deepmind.google/discover/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/" },
  { label: "CoALA: Cognitive Architectures for Language Agents (Sumers et al.)", url: "https://arxiv.org/abs/2309.02427" },
  { label: "Recursive self-improvement, field guide (philschmid.de)", url: "https://www.philschmid.de/recursive-self-improvement" },
];

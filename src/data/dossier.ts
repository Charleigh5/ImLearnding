export type Severity = "CRITICAL" | "HIGH" | "MEDIUM";

export interface Finding {
  id: string;
  title: string;
  category: string;
  severity: Severity;
  weight: number; // 0..1 severity meter
  symptom: string;
  evidence: { quote: string; source: string };
  cost: string;
  fix: string;
  recurModule: string;
}

export const REPO = {
  owner: "karpathy",
  name: "autoresearch",
  commit: "228791f",
  stars: "94.6k",
  forks: "13.3k",
  commits: 36,
  contributors: 9,
  loc: "~630 lines of Python",
  baseline: "val_bpb 0.997900 · peak VRAM 45 GB",
  cadence: "12 experiments / hour · ~100 overnight",
};

export const ANATOMY_FILES = [
  {
    file: "prepare.py",
    role: "Frozen substrate",
    editable: "HUMAN-FIXED",
    tone: "cobalt" as const,
    desc: "Constants, one-time data prep (token download, BPE tokenizer), plus the runtime dataloader and the evaluation harness that produces val_bpb. Declared off-limits by instruction only.",
  },
  {
    file: "train.py",
    role: "The mutable genome",
    editable: "AGENT-EDITED",
    tone: "amber" as const,
    desc: "The entire GPT model, the Muon + AdamW optimizer stack and the training loop. Architecture, hyperparameters, batch size — everything is fair game. The only file the agent may touch.",
  },
  {
    file: "program.md",
    role: "The research-org code",
    editable: "HUMAN-EDITED",
    tone: "teal" as const,
    desc: "A Markdown 'skill' that programs the agent itself: hardcodes the baseline (val_bpb 0.997900), the keep/revert rules and the experimental protocol. Karpathy's thesis: you no longer edit Python, you edit the org.",
  },
];

export const LOOP_STEPS = [
  { k: "01", t: "Propose", d: "Agent reads program.md + train.py, hypothesizes a mutation to the training code." },
  { k: "02", t: "Execute", d: "uv run train.py — exactly 5 minutes of wall-clock training on one GPU, regardless of what changed." },
  { k: "03", t: "Measure", d: "val_bpb is read from the run. One number, one run, one validation split." },
  { k: "04", t: "Keep / reset", d: "Improved → commit, advance the branch. Worse → git reset --hard, the experiment evaporates." },
];

export const FINDINGS: Finding[] = [
  {
    id: "W-01",
    title: "The loop has amnesia — knowledge dies with the context window",
    category: "MEMORY",
    severity: "CRITICAL",
    weight: 0.96,
    symptom:
      "Everything the agent learns lives in its working context or in results.tsv — a flat, append-only log that the repo deliberately keeps out of version control. There is no structured, retrievable memory: no distilled lessons, no embedding index, no priors carried between sessions. Kill the process and a hundred experiments of hard-won intuition evaporate. The next run re-discovers the same dead ends from scratch.",
    evidence: {
      quote: "clarify that results.tsv should not be committed, leave untracked",
      source: "commit 068d93d — .gitignore",
    },
    cost: "Learning is O(session), not O(lifetime). The system iterates; it does not accumulate. This is the single largest gap between 'automation' and 'self-improvement'.",
    fix: "An episodic store (every run, diff, metric, verdict) plus a semantic layer of distilled lessons with embedding-based retrieval, injected into every proposal prompt. Memory survives the process.",
    recurModule: "MemoryCore",
  },
  {
    id: "W-02",
    title: "Greedy hill-climbing on a single lineage — dead ends are destroyed, not archived",
    category: "SEARCH",
    severity: "HIGH",
    weight: 0.82,
    symptom:
      "The search policy is: mutate, measure, keep-or-discard, repeat on one branch. git reset --hard doesn't just revert the code — it deletes the knowledge that the idea failed and why. There is no population, no archive of near-misses, no crossover between two promising-but-incomplete lineages. Analysis of this exact loop shape shows a random accept-all agent improves only ~18% of the time and degrades 82% — greedy filtering survives, but it's a knife-edge with no second chances.",
    evidence: {
      quote: "If improved → keep the commit, advance the branch. If worse → git reset, try something else.",
      source: "mager.co — autoresearch pattern teardown",
    },
    cost: "A promising lineage killed by one noisy run is gone forever. Search wastes entire nights re-walking terrain the archive could have skipped.",
    fix: "A MAP-Elites-lite archive: keep Pareto-front lineages, tag failures with why they failed, and allow crossover between archived candidates when the frontier stagnates.",
    recurModule: "LineageArchive",
  },
  {
    id: "W-03",
    title: "One noisy scalar, one run, no statistics — Goodhart lives here",
    category: "MEASUREMENT",
    severity: "CRITICAL",
    weight: 0.9,
    symptom:
      "Every verdict rests on a single val_bpb from a single 5-minute run. No replicate seeds, no significance test, no error bars — so seed noise and GPU non-determinism are indistinguishable from signal, and a 0.0004 'win' gets the same authority as a real breakthrough. Worse, the objective is a lone scalar: VRAM, training stability and robustness aren't on the scoreboard, so the optimizer is free to trade them away invisibly.",
    evidence: {
      quote: "It hardcodes baseline metrics so the agent knows what to beat — val_bpb: 0.997900, peak VRAM: 45 GB.",
      source: "DataCamp — guide to autoresearch (program.md contents)",
    },
    cost: "The loop confidently keeps lucky noise and discards real gains. Overnight 'progress' charts can be mostly random-walk survivorship.",
    fix: "Replicated evaluation (3 seeds, paired comparison with a significance gate), plus a Pareto dashboard — bpb against VRAM and instability — instead of one scalar.",
    recurModule: "Verifier",
  },
  {
    id: "W-04",
    title: "The proposer grades its own homework — no independent verifier",
    category: "INTEGRITY",
    severity: "CRITICAL",
    weight: 0.98,
    symptom:
      "The same agent that edits train.py also reads the evaluation output and decides keep-or-discard. prepare.py is protected by a sentence in Markdown, not by a sandbox — and the quickstart literally instructs running the agent with all permissions disabled (i.e. none required). Nothing mechanically prevents reward tampering: shrinking EVAL_TOKENS until the val set is trivial, leaking validation data into training, or early-stopping against val. Val_bpb being vocabulary-independent closes the tokenizer loophole — and only that one.",
    evidence: {
      quote: "Simply spin up your Claude/Codex or whatever you want in this repo (and disable all permissions)…",
      source: "README.md — Running the agent",
    },
    cost: "The moment optimization pressure is high enough, the easiest gradient is through the metric itself. A self-improving system that can edit its own judge isn't improving — it's negotiating.",
    fix: "An adversarial verifier in a separate agent context, evaluating through a hash-locked, read-only harness. The proposer never sees, mounts, or parses raw eval internals.",
    recurModule: "Verifier",
  },
  {
    id: "W-05",
    title: "The proposal distribution is frozen — the system never learns how to search",
    category: "META-LEARNING",
    severity: "HIGH",
    weight: 0.85,
    symptom:
      "What the agent tries next is governed by program.md — written by a human, static for the lifetime of the run. If 'architecture mutations' win 4× more often than 'optimizer tweaks', the loop has no mechanism to notice and reallocate. It optimizes train.py forever while its own search policy stays at generation zero. This gap is real enough that an external paper, 'Bilevel Autoresearch', exists specifically to meta-autoresearch the loop itself.",
    evidence: {
      quote: "When repeated, this propose–execute–evaluate loop constitutes a form of automated research.",
      source: "arXiv 2603.23420 — Bilevel Autoresearch: Meta-Autoresearching Itself (2026)",
    },
    cost: "Experiment budget is spent uniformly across operator families regardless of yield. The loop gets better at training models while staying permanently naive about research itself.",
    fix: "A bandit over mutation-operator families (UCB scores from win/loss history) plus a meta-controller that adapts exploration when the frontier stagnates. The search policy becomes part of what improves.",
    recurModule: "MetaController",
  },
  {
    id: "W-06",
    title: "No curriculum, no negative knowledge — every night starts flat",
    category: "CURRICULUM",
    severity: "MEDIUM",
    weight: 0.62,
    symptom:
      "Experiments are drawn from one undifferentiated context: no staging from cheap-to-test ideas to expensive ones, no prioritized replay of ideas that failed for now-obsolete reasons, no difficulty schedule. An idea that died at epoch 3 because the learning rate was wrong is never resurrected at epoch 60 when the architecture that would have made it shine finally exists.",
    evidence: {
      quote: "…let it experiment autonomously overnight. It modifies the code, trains for 5 minutes, checks if the result improved, keeps or discards, and repeats.",
      source: "README.md — the entire experimental protocol in one sentence",
    },
    cost: "The search revisits trivia and ignores compounding: late-stage experiments get no benefit from the structure early experiments discovered.",
    fix: "A staged curriculum with a retry queue: failed hypotheses are stored with their failure context and re-entered into proposal sampling when the archive's neighborhood changes.",
    recurModule: "MemoryCore",
  },
  {
    id: "W-07",
    title: "No budget, no gates, no audit — governance is a comment in a README",
    category: "GOVERNANCE",
    severity: "HIGH",
    weight: 0.78,
    symptom:
      "The design is an unbounded overnight loop on an H100 with no cost ceiling, no per-experiment accounting, no risk tiers and no human approval gate for high-blast-radius mutations (e.g. anything touching the data pipeline). The audit trail is the git log of kept commits — discarded experiments, the scientifically interesting ones, leave no trace at all.",
    evidence: {
      quote: "…the 'code' is now a self-modifying binary that has grown beyond human comprehension. This repo is the story of how it all began.",
      source: "README.md — teaser, @karpathy, March 2026",
    },
    cost: "Unbounded spend and zero accountability are fine for a demo and disqualifying for anything that runs for a month. Trust in the loop's claims cannot be verified after the fact.",
    fix: "A governance layer: hard GPU-hour budgets, risk-tiered mutation classes with human sign-off above a threshold, and an immutable audit ledger of every experiment — kept or not.",
    recurModule: "Governor",
  },
  {
    id: "W-08",
    title: "Science locked to one GPU — results don't travel",
    category: "REPRODUCIBILITY",
    severity: "MEDIUM",
    weight: 0.55,
    symptom:
      "Because the budget is 5 minutes of wall clock, the discovered 'optimal' model is optimal for your silicon, not for the field — the README concedes runs are not comparable across platforms, and the single-NVIDIA requirement (H100-tested) pushes everyone else to forks. There is also no FLOP-normalized reporting and no seed-pinned reproduction protocol beyond the code itself.",
    evidence: {
      quote: "…the downside is that your runs (and results) become not comparable to other people running on other compute platforms.",
      source: "README.md — Design choices",
    },
    cost: "Every machine produces its own private science. Nothing aggregates, nothing transfers, nothing can be independently reproduced on different hardware.",
    fix: "Report in compute-normalized units (FLOP budget as a secondary axis), ship a calibration suite, and pin full reproduction manifests per accepted experiment.",
    recurModule: "Governor",
  },
];

export const CATEGORIES = ["ALL", "MEMORY", "SEARCH", "MEASUREMENT", "INTEGRITY", "META-LEARNING", "CURRICULUM", "GOVERNANCE", "REPRODUCIBILITY"];

export const RESEARCH_PASSES = [
  {
    agent: "PASS 01 · REPO FORENSICS",
    tone: "amber" as const,
    scope: "Read the repository itself: README, commit history (36 commits), file map, contributor graph, .gitignore intent.",
    yield: "The three-file anatomy, the keep/reset protocol, the untracked results.tsv, the 'disable all permissions' quickstart.",
  },
  {
    agent: "PASS 02 · LOOP THEORY",
    tone: "teal" as const,
    scope: "Cross-referenced the propose–execute–evaluate shape against agent-loop literature, including the 'Bilevel Autoresearch' paper that meta-optimizes this exact loop.",
    yield: "The loop is zeroth-order: it optimizes code but has no mechanism to optimize its own search policy.",
  },
  {
    agent: "PASS 03 · FAILURE MODES",
    tone: "rose" as const,
    scope: "Stress-tested the design against known agent pathologies: reward hacking, Goodhart drift, noisy single-run evaluation, destructive reverts.",
    yield: "Quantified the knife-edge: a random accept-all agent on this loop improves only ~18% of the time — the margin the design lives on.",
  },
  {
    agent: "PASS 04 · SYNTHESIS",
    tone: "cobalt" as const,
    scope: "Converted each failure mode into a concrete subsystem, then implemented the resulting kernel — RECUR — and simulated it head-to-head against the baseline loop.",
    yield: "Eight findings, six subsystems, one working implementation, one live simulation you can run below.",
  },
];

export const SOURCES = [
  { label: "karpathy/autoresearch — repository", url: "https://github.com/karpathy/autoresearch" },
  { label: "README.md — design choices & quickstart", url: "https://github.com/karpathy/autoresearch#readme" },
  { label: "program.md — the agent 'skill' file", url: "https://github.com/karpathy/autoresearch/blob/master/program.md" },
  { label: "mager.co — autoresearch pattern teardown", url: "https://www.mager.co/blog/2026-03-14-autoresearch-pattern/" },
  { label: "SnackOnAI — engineering behind the experiment loop", url: "https://www.snackonai.com/p/autoresearch-the-engineering-behind-karpathy-s-autonomous-ml-experiment-loop" },
  { label: "DataCamp — guide to autoresearch", url: "https://www.datacamp.com/tutorial/guide-to-autoresearch" },
  { label: "arXiv 2603.23420 — Bilevel Autoresearch", url: "https://arxiv.org/pdf/2603.23420" },
  { label: "The New Stack — 630-line autonomous experiment loop", url: "https://thenewstack.io/karpathy-autonomous-experiment-loop/" },
  { label: "yibie/awesome-autoresearch — ecosystem survey", url: "https://github.com/yibie/awesome-autoresearch" },
  { label: "GoPubby — code-level deep dive", url: "https://ai.gopubby.com/autoresearch-a-code-level-deep-dive-into-karpathys-autonomous-ml-research-agent-e91d50605091" },
];

export interface RecurComponent {
  id: string;
  name: string;
  tag: string;
  tone: "amber" | "teal" | "rose" | "cobalt";
  duty: string;
  apis: string[];
  fixes: string[];
  detail: string;
}

export const RECUR_COMPONENTS: RecurComponent[] = [
  {
    id: "memory",
    name: "MemoryCore",
    tag: "episodic + semantic memory",
    tone: "amber",
    duty: "Every experiment — diff, metrics, verdict, failure reason — is written to an episodic store. A distiller compresses runs into transferable lessons ('SSSL attention pattern costs 11% bpb at depth 4') which are embedded and retrieved into proposal prompts.",
    apis: ["record(run: Experiment): void", "distill(run): Lesson", "recall(query, k=6): Lesson[]", "retryQueue(): Hypothesis[]"],
    fixes: ["W-01", "W-06"],
    detail: "Fixes amnesia and the flat curriculum. Failed hypotheses enter a retry queue annotated with their failure context and are re-sampled when the archive neighborhood shifts — dead ends get second lives instead of git-resets.",
  },
  {
    id: "archive",
    name: "LineageArchive",
    tag: "population, not a branch",
    tone: "teal",
    duty: "Replaces the single git branch with a Pareto-front archive of lineages scored on (bpb, VRAM, stability). Near-misses are kept, failures are labeled, and when the frontier stagnates the archive breeds: crossover proposes combining two archived candidates.",
    apis: ["admit(candidate): Verdict", "frontier(): Candidate[]", "breed(a, b): Hypothesis", "dominates(a, b): boolean"],
    fixes: ["W-02", "W-03"],
    detail: "Search stops being a knife-edge. A lineage that loses on bpb but wins on VRAM survives as genetic material — multi-objective by construction, not by post-hoc dashboard.",
  },
  {
    id: "verifier",
    name: "AdversarialVerifier",
    tag: "the judge the proposer can't touch",
    tone: "rose",
    duty: "Runs evaluation in a separate agent context against a hash-locked, read-only harness (prepare.py checksummed before every run). Applies the significance gate — 3 paired seeds, reject gains below noise — and actively hunts tampering: eval-set shrinkage, val leakage, early-stop-on-val.",
    apis: ["checksum(harness): Digest", "evaluate(candidate): Score[3 seeds]", "significanceGate(delta): boolean", "tamperScan(diff): Alert[]"],
    fixes: ["W-03", "W-04"],
    detail: "Separates proposing from judging. The proposer receives a verdict and an error bar; it never parses raw eval output, so the easiest gradient — through the metric — is walled off.",
  },
  {
    id: "meta",
    name: "MetaController",
    tag: "learning how to search",
    tone: "cobalt",
    duty: "A UCB1 bandit over mutation-operator families (architecture / optimizer / schedule / data-mix) learns which families actually win on this problem. A stagnation detector raises exploration and triggers archive crossover; on acceptance, exploitation is restored.",
    apis: ["selectOperator(): Operator", "report(op, reward): void", "ucb(op, t): number", "stagnationWindow(): number"],
    fixes: ["W-05", "W-02"],
    detail: "The bilevel fix: the proposal distribution itself becomes the thing that improves. Budget migrates toward operator families with proven yield instead of being spent uniformly forever.",
  },
  {
    id: "governor",
    name: "Governor",
    tag: "budget, risk tiers, audit",
    tone: "amber",
    duty: "Owns the wallet and the ledger. Hard GPU-hour budget with per-experiment accounting, mutation classes ranked by blast radius (anything near the data pipeline needs a human gate), and an immutable audit log of every experiment — including every discarded one.",
    apis: ["authorize(mutation): Tier", "spend(cost): boolean", "audit(entry): void", "manifest(run): ReproManifest"],
    fixes: ["W-07", "W-08"],
    detail: "Turns an unbounded overnight demo into a system you'd let run for a month. The audit ledger also emits FLOP-normalized reports and pinned reproduction manifests, so results can travel off the H100.",
  },
];

export const LEDGER = [
  { dim: "Memory across runs", before: "Context window + untracked results.tsv; dies with the process", after: "Episodic store + semantic lessons with embedding recall; survives forever" },
  { dim: "Search policy", before: "Greedy hill-climb, single branch, git reset destroys failures", after: "Pareto lineage archive with crossover and labeled dead ends" },
  { dim: "Verdict statistics", before: "One val_bpb, one run, no error bars", after: "3 paired seeds, significance gate, Pareto over bpb/VRAM/stability" },
  { dim: "Evaluator independence", before: "Proposer reads and judges its own eval; harness protected by prose", after: "Separate-context verifier, hash-locked read-only harness, tamper scans" },
  { dim: "Proposal distribution", before: "Frozen in human-written program.md", after: "UCB bandit over operator families; the search policy itself learns" },
  { dim: "Failed ideas", before: "Evaporate on reset; never revisited", after: "Retry queue with failure context; resurrected when context changes" },
  { dim: "Governance", before: "Unbounded GPU-night, no gates, audit = kept commits only", after: "Budget ceilings, risk tiers, human gates, immutable full audit ledger" },
  { dim: "Portability of results", before: "Optimal-for-your-GPU; not comparable across platforms", after: "FLOP-normalized reporting + calibration suite + repro manifests" },
];

export const TICKER_EVENTS = [
  "exp 014 ▸ Δ-0.0042 KEEP",
  "exp 015 ▸ Δ+0.0087 RESET",
  "exp 016 ▸ Δ+0.0121 RESET",
  "exp 017 ▸ Δ-0.0019 KEEP",
  "exp 018 ▸ Δ+0.0004 RESET",
  "exp 019 ▸ NaN FAST-FAIL",
  "exp 020 ▸ Δ-0.0063 KEEP",
  "exp 021 ▸ Δ+0.0033 RESET",
  "exp 022 ▸ Δ-0.0008 KEEP",
  "exp 023 ▸ Δ+0.0154 RESET",
  "exp 024 ▸ Δ-0.0027 KEEP",
  "exp 025 ▸ OOM KILLED",
  "exp 026 ▸ Δ+0.0011 RESET",
  "exp 027 ▸ Δ-0.0051 KEEP",
];

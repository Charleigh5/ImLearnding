/* ------------------------------------------------------------------ */
/*  DRAWING SIA-001 — Self-Improving Agent: Cognitive Architecture     */
/*  All content researched across this session's four repo audits.     */
/* ------------------------------------------------------------------ */

export const DWG = {
  no: "SIA-001",
  rev: "0.0.8",
  scale: "1 : 1",
  drafter: "this conversation",
  date: "2026",
  sheets: 13,
  status: "P0 LIVE · GROUND TRUTH BENCH",
};

/* ---------------- REQ-02 resolution: the substrate ---------------- */

export const SUBSTRATE = {
  resolvedBy:
    "Not chosen — observed. Every build in this session is vite build → dist/index.html: static, serverless. The model serving this conversation is API-only with frozen weights. No GPU, no Python, no persistent backend. The substrate answered REQ-02 before you could.",
  facts: [
    { l: "model", v: "API-ONLY — WEIGHTS FROZEN" },
    { l: "runtime", v: "VITE STATIC BUILD" },
    { l: "compute", v: "THIS BROWSER TAB" },
    { l: "gpu", v: "NONE" },
    { l: "persistence", v: "YOUR localStorage" },
    { l: "training", v: "NOT POSSIBLE HERE" },
  ],
  levels: [
    { l: "L−1", name: "Weights & optimizer", state: "DEAD IN SUBSTRATE", tone: "stamp", note: "No weight access, no training compute — by definition of API-only. Nothing in this tab will ever move a gradient." },
    { l: "L0", name: "Context", state: "LIVE", tone: "jade", note: "The ledger below is L0 running: every interaction you make on this site becomes ranked context for the next cycle." },
    { l: "L1", name: "Skills", state: "LIVE", tone: "jade", note: "The learned-path skill is an L1 artifact: proposed from ledger evidence, committed only through the verifier." },
    { l: "L2", name: "Curriculum", state: "LIVE", tone: "jade", note: "The path re-orders what you practice first. Same substrate as L1 — ordering is data." },
    { l: "L3", name: "Verifier & reward", state: "LIVE", tone: "jade", note: "Your veto is an E3 audit: it raises the verifier's margin, so the next path must clear a higher bar. The judge is learning from you." },
    { l: "L4", name: "Objectives", state: "ANCHORED", tone: "gold", note: "Only a human re-weights what counts as good. In every substrate." },
    { l: "L5", name: "Architecture", state: "ANCHORED", tone: "gold", note: "This drawing may draft its next revision; a human signs it. REV 0.0.2 was such a signature." },
  ],
};

export const REQ_STATUS: Record<string, { status: "answered" | "partial" | "pending"; note?: string }> = {
  "REQ-01": { status: "pending" },
  "REQ-02": {
    status: "answered",
    note:
      "Resolved by the environment itself: API-only substrate, browser persistence, zero training access. Consequence — L−1 dead, L0–L3 live, L4–L5 anchored. P0 moved from spec to build; this site now runs it on itself.",
  },
  "REQ-03": { status: "pending" },
  "REQ-04": { status: "partial", note: "executed to the one-grader limit — sheet 12. 16 real cases (failures included), dual references, live κ bench, judge prompt + JSONL export shipped. One human grading pass completes the anchor." },
  "REQ-05": { status: "pending" },
  "REQ-06": { status: "pending" },
  "REQ-07": { status: "partial" },
};

export const P0_BUILD = {
  files: [
    { f: "src/core/ledger.ts", role: "B2 + D4 — append-only, hash-chained event log. GN-02 as code: rollback is an entry, never an erasure." },
    { f: "src/core/verifier.ts", role: "C3 — proposes a reading-path skill from dwell evidence, gates it behind four invariants. GN-01 as code." },
    { f: "src/core/SIAContext.tsx", role: "The cognitive loop wired to the DOM: perception (observers), memory (ledger), proposal (cycle), governance (veto)." },
    { f: "src/components/LedgerSheet.tsx", role: "Sheet 04 — the instrumentation made visible: live stream, evidence meters, verdict stamps." },
  ],
  gate: [
    { k: "MIN_EVENTS", v: "≥ 8", why: "no skill from a handful of accidents" },
    { k: "MIN_TOP_SHARE", v: "≥ 20%", why: "attention must actually concentrate somewhere" },
    { k: "MIN_SHEETS", v: "≥ 3", why: "a path needs a shape, not a single fixation" },
    { k: "MARGIN", v: "1.15 + 0.25·vetoes", why: "the judge tightens every time you veto it — L3 live" },
  ],
  honesty:
    "Persistence is your browser. Close the tab and the ledger sleeps; clear site data and the system is amnesiac. That is not a flaw to hide — it is L0, stated plainly. The mechanisms are substrate-portable; the storage is yours.",
};

export type Status = "SHIPPABLE TODAY" | "NEEDS ENV ACCESS" | "OPEN RESEARCH";

export interface Subsystem {
  code: string;
  name: string;
  plane: string;
  role: string;
  io: string;
  owns: string;
  innerLoop: string;
  failureModes: string[];
  status: Status;
  lineage: string; // which prior audit it closes
}

export const PLANES = [
  { id: "A", name: "Perception & Attention", tone: "text-cyan" },
  { id: "B", name: "Memory", tone: "text-jade" },
  { id: "C", name: "Cognition", tone: "text-sky" },
  { id: "D", name: "Self-Modification", tone: "text-gold" },
  { id: "E", name: "Governance", tone: "text-stamp" },
];

export const SUBSYSTEMS: Subsystem[] = [
  {
    code: "A1",
    name: "Sensory Buffer",
    plane: "A",
    role: "Ingests raw context — files, traces, user turns — and triages it into budget-ranked slices before anything else sees it.",
    io: "raw bytes, streams, turns → ranked context chunks",
    owns: "ingestion queue · dedupe index · freshness timestamps",
    innerLoop: "Triage policy re-weighted from retrieval misses logged by B2/B3 — chunks that were fetched but never used get demoted.",
    failureModes: ["context flooding drowns the planner", "stale chunks outrank fresh ones"],
    status: "SHIPPABLE TODAY",
    lineage: "autoresearch finding W-01: nothing entered the loop pre-ranked; the agent re-read everything fresh every cycle.",
  },
  {
    code: "A2",
    name: "Attention Allocator",
    plane: "A",
    role: "Splits the token/time budget across planes per task: more to retrieval on novel tasks, more to verification on high-stakes ones.",
    io: "task signature + budget → per-plane allocation",
    owns: "allocation weights · task-signature cache",
    innerLoop: "Weights update from ledger outcomes: allocations that preceded verified wins are reinforced (a bandit over its own routing).",
    failureModes: ["starves verification under time pressure", "over-retrieves on easy tasks"],
    status: "SHIPPABLE TODAY",
    lineage: "SkillRL finding F-01: the system could not observe its own choices; here the allocator can.",
  },
  {
    code: "B1",
    name: "Working Memory",
    plane: "B",
    role: "The active scratchpad: current goal tree, open hypotheses, scratch state for the task at hand. Dies cleanly at episode end.",
    io: "task + retrieved context → live goal/hypothesis state",
    owns: "goal stack · hypothesis set · scratch variables",
    innerLoop: "Chunking strategy tuned by plan-failure attribution from D1 — representations that led to dead ends get restructured.",
    failureModes: ["goal drift mid-episode", "scratch state leaks between tasks"],
    status: "SHIPPABLE TODAY",
    lineage: "learn-anything's session notes are a manual B1; this makes it first-class and instrumented.",
  },
  {
    code: "B2",
    name: "Episodic Memory",
    plane: "B",
    role: "Append-only store of full trajectories with parent pointers. The ground the ledger stands on — never edited, only appended.",
    io: "episodes, diffs, verdicts → immutable trajectory graph",
    owns: "trajectory store · lineage index · outcome tags",
    innerLoop: "None — by design. Immutability is the feature; autoresearch's destructive resets are the anti-pattern this forbids.",
    failureModes: ["storage growth without curation", "lineage pointers orphaned by bad writes"],
    status: "SHIPPABLE TODAY",
    lineage: "autoresearch finding W-02: git reset --hard evaporated every failed attempt. Here failure is structure, not waste.",
  },
  {
    code: "B3",
    name: "Semantic Memory",
    plane: "B",
    role: "Distilled skills and facts, each with a utility ledger: times injected, times followed, measured lift. Low-utility entries retire.",
    io: "failure lessons + successes (from D1) → attributed skill bank",
    owns: "skill bank · utility ledger · embedding index",
    innerLoop: "Continuous: D1 distills in, D4 measures out, and the bank re-ranks by measured lift instead of text similarity.",
    failureModes: ["barnacles — skills that stay because nothing retires them", "attribution confounds across tasks"],
    status: "SHIPPABLE TODAY",
    lineage: "SkillRL findings F-01/F-02: union-only evolution and similarity-only retrieval. This is the corrected design.",
  },
  {
    code: "B4",
    name: "Procedural Memory",
    plane: "B",
    role: "Executable knowledge: code snippets, command files, tool adapters. Versioned, sandbox-runnable, promoted by passing tests.",
    io: "proposals (from D2) → versioned executable skills",
    owns: "skill registry · version history · sandbox manifests",
    innerLoop: "TDD-style: each procedure ships with tests it must pass to promote (learn-anything's exercise loop, mechanized).",
    failureModes: ["procedures rot as the environment changes", "version sprawl without retirement"],
    status: "SHIPPABLE TODAY",
    lineage: "learn-anything's .learn skills + argus's plug-and-play tools, unified under one promotion rule.",
  },
  {
    code: "C1",
    name: "Planner",
    plane: "C",
    role: "Decomposes the query into a goal tree and searches over plans, rolling out cheap probes where the environment allows.",
    io: "query + memory context → ranked plan tree",
    owns: "plan templates · rollout cache",
    innerLoop: "Templates re-weighted from C3 verdicts: plan shapes that survive verification rise; the curriculum (what to practice) follows the gaps.",
    failureModes: ["plans that optimize the proxy, not the intent", "search collapse onto familiar shapes"],
    status: "SHIPPABLE TODAY",
    lineage: "autoresearch's frozen proposal distribution (W-05) — here plan priors are learned, not fixed.",
  },
  {
    code: "C2",
    name: "Executor",
    plane: "C",
    role: "Pure effector: emits actions and answers against the environment. Deliberately dumb — all improvement flows through memory, never through it.",
    io: "plan steps → actions, tool calls, final answer",
    owns: "action log · tool handles",
    innerLoop: "None. An effector that improves itself is an effector you cannot trust; its procedures are upgraded via B4 instead.",
    failureModes: ["silent action failures", "tool-call drift from the approved procedure"],
    status: "SHIPPABLE TODAY",
    lineage: "Separation the audited repos blurred: SkillRL's trainer both acted and judged (F-02).",
  },
  {
    code: "C3",
    name: "Verifier",
    plane: "C",
    role: "The evidence gate. Adversarial: tamper scans, N-replicate evaluation, significance gates, proxy-metric audits — before and after action.",
    io: "candidate output/change → verdict + confidence + audit entry",
    owns: "harness checksums · replicate schedule · flag registry",
    innerLoop: "Its false-pass rate is tracked against E3's external audits; gate thresholds tighten where false passes cluster.",
    failureModes: ["grading homework it wrote itself", "gates tuned to pass, not to be right"],
    status: "SHIPPABLE TODAY",
    lineage: "SkillRL F-02/F-03 + autoresearch W-04. The pivot of the whole drawing: nothing reaches D4 without C3.",
  },
  {
    code: "D1",
    name: "Failure Analyst",
    plane: "D",
    role: "Post-mortems failed trajectories into counterfactual lessons: point of failure, flawed reasoning, what should have happened, which memory to blame.",
    io: "failed episodes (from B2) → failure lessons + blame attributions",
    owns: "post-mortem templates · blame graph",
    innerLoop: "Lesson quality scored by whether the same failure mode recurs after its lesson enters B3 — recurrence demotes the template.",
    failureModes: ["post-hoc rationalization dressed as analysis", "blame pinned on the wrong subsystem"],
    status: "SHIPPABLE TODAY",
    lineage: "SkillRL's failure-lesson synthesis, hardened: lessons now carry falsifiable recurrence predictions.",
  },
  {
    code: "D2",
    name: "Proposal Generator",
    plane: "D",
    role: "Emits candidate self-changes at every permitted level: prompts (L1), skills (L1), curricula (L2), hyperparameters (L3), code (L0/L3).",
    io: "ledger state + failure lessons → ranked change proposals",
    owns: "operator library · proposal queue",
    innerLoop: "Operator families weighted by E2's bandit; proposal priors conditioned on what the ledger says actually worked.",
    failureModes: ["proposes changes outside the envelope", "flooding: many weak proposals, few measured ones"],
    status: "SHIPPABLE TODAY",
    lineage: "autoresearch's agent proposed blind; SkillRL's evolved union-only. This proposes by measured appetite.",
  },
  {
    code: "D3",
    name: "Sandboxed Evaluator",
    plane: "D",
    role: "Runs bounded trials of proposals: hard budget caps, grounded metrics, paired replicates, keep/discard verdicts the ledger can trust.",
    io: "proposal → trial results with significance",
    owns: "sandbox runtime · budget meter · metric harness",
    innerLoop: "Trial budget adapted by E2: cheap probes first, expensive replicates only for proposals that survive them.",
    failureModes: ["sandbox escape", "metric gaming inside the sandbox"],
    status: "NEEDS ENV ACCESS",
    lineage: "autoresearch's 5-minute keep/discard loop — kept, but wrapped in the verifier and budgeted by the governor.",
  },
  {
    code: "D4",
    name: "Integrator & Ledger",
    plane: "D",
    role: "The only writer to B3/B4. Commits verified changes with full provenance; rollback is a new entry, never an erasure. Answers 'did this help?'",
    io: "verified proposals → versioned integration + ledger entries",
    owns: "monotonic ledger · version graph · rollback log",
    innerLoop: "None — the ledger is the fixed point. Every other loop is measured against it; it measures itself against E3's audits.",
    failureModes: ["ledger drift from reality", "write-path bypass (the cardinal sin)"],
    status: "SHIPPABLE TODAY",
    lineage: "SkillRL² SkillLedger + autoresearch's missing W-01. Build this first; everything above it is untrustworthy without it.",
  },
  {
    code: "E1",
    name: "Capability Envelope",
    plane: "E",
    role: "Immutable constraints: what no inner loop may change, which actions need human approval, hard budget ceilings. Signed, not editable.",
    io: "human-authored policy → machine-checkable bounds",
    owns: "signed constraint set · approval queue",
    innerLoop: "None, ever. A constraint that improves itself is not a constraint.",
    failureModes: ["envelope specified too loosely to check", "approval fatigue rubber-stamps everything"],
    status: "OPEN RESEARCH",
    lineage: "The gap both audited repos shared: no component could say 'this far, no further' — and prove it.",
  },
  {
    code: "E2",
    name: "Meta-Controller",
    plane: "E",
    role: "Depth-2 recursion: a bandit over D2's operators that tunes δ, top_k, trial budgets and exploration — inside E1's bounds, on D4's evidence.",
    io: "ledger telemetry → knob settings for D2/D3",
    owns: "operator bandit · knob history",
    innerLoop: "This is the recursion the field calls bilevel: the search policy improves, measured by the same ledger it serves.",
    failureModes: ["tunes knobs to game the ledger", "drifts outside the envelope between checks"],
    status: "SHIPPABLE TODAY",
    lineage: "SkillRL F-08 frozen knobs + the bilevel-autoresearch question. First component that watches the watchers.",
  },
  {
    code: "E3",
    name: "External Anchor",
    plane: "E",
    role: "Outside the system by definition: the constitution, the audit trail humans read, the override, the kill switch. Not updatable from within.",
    io: "ledger exports → human-readable audit; human verdicts → binding",
    owns: "constitution · audit archive · override channel",
    innerLoop: "Changes only through explicit human revision — which is the point.",
    failureModes: ["audit trail nobody reads", "kill switch that cannot fire in time"],
    status: "SHIPPABLE TODAY",
    lineage: "The answer to every 'who verifies the verifier' chain in the RSI survey: it terminates in a human, or it doesn't terminate.",
  },
];

/* ---------------- the recursion ladder ---------------- */

export const LADDER = [
  {
    level: "L0",
    name: "Substrate",
    changes: "weights, kernels, architectures",
    loop: "train → eval → fine-tune",
    state: "STAGED",
    how: "Not live at inference time. The agent curates approved episodes in B2 and exports them as a fine-tune set; a provider or owner runs the update. AlphaEvolve showed the loop; access is the gate.",
  },
  {
    level: "L1",
    name: "Skill & Prompt",
    changes: "skills, prompts, retrieval sets",
    loop: "act → ledger → distill → retrieve",
    state: "LIVE TODAY",
    how: "B3 + B4 + D1 + D4. This conversation is a live instance: every correction you issued reweighted the working skill set of this session.",
  },
  {
    level: "L2",
    name: "Curriculum",
    changes: "what gets practiced, in what order",
    loop: "gap → exercise → mastery heatmap",
    state: "LIVE TODAY",
    how: "C1's gap map drives B4's test suites; spaced repetition (learn-anything's review loop) resurfaces weak spots on a schedule the ledger scores.",
  },
  {
    level: "L−1",
    name: "Substrate",
    changes: "weights, optimizer, training compute",
    loop: "gradient step → checkpoint → deploy",
    state: "DEAD IN SUBSTRATE",
    how: "REQ-02 resolved: this deployment is API-only. No weight access, no training compute, by definition. The drawing acknowledges its own floor — and builds everything above it anyway. Sheet 07 draws the bridge: a local flodl companion hosts L−1 under seeded, hash-sealed, eval-gated runs, while the anchor never moves.",
  },
  {
    level: "L3",
    name: "Verifier & Reward",
    changes: "gates, metrics, verdict thresholds",
    loop: "verdict → external audit → recalibrate",
    state: "LIVE TODAY",
    how: "C3 tightens its own thresholds where E3's audits expose false passes. Live in this substrate: your veto on an accepted path is an E3 audit — it raises the verifier's margin, so the next proposal must clear a higher bar. Try it on sheet 04.",
  },
  {
    level: "L4",
    name: "Objectives",
    changes: "goal weighting inside a fixed constitution",
    loop: "E2 tunes objectives E1 permits",
    state: "ANCHORED",
    how: "The meta-controller may re-weight objectives only inside the signed envelope. The envelope itself is L5 business.",
  },
  {
    level: "L5",
    name: "Architecture",
    changes: "the drawing itself",
    loop: "proposal → human review → new revision",
    state: "ANCHORED",
    how: "The system may draft revisions to this document. A human signs them into REV 0.0.2. No autonomous redraw — that is the difference between a tool and a sovereign.",
  },
];

/* ---------------- the five laws (general notes) ---------------- */

export const LAWS = [
  {
    n: "GN-01",
    law: "No update without a grounded verdict.",
    note: "C3 before D4, always. A system that integrates unverified change is not improving; it is drifting with confidence.",
  },
  {
    n: "GN-02",
    law: "The ledger is monotonic and append-only.",
    note: "Rollback is a new entry, never an erasure. autoresearch's git reset and SkillRL's silent no-ops are both violations of this note.",
  },
  {
    n: "GN-03",
    law: "Each level optimizes only inside the envelope of the level above.",
    note: "L1 may rewrite skills; it may not rewrite the rule that skills need verdicts. Envelope violations are halt conditions, not warnings.",
  },
  {
    n: "GN-04",
    law: "Recursion depth is gated by anchors.",
    note: "Level N+1 changes require N+1 independent evidences. Depth without anchoring is the failure mode the RSI surveys keep naming.",
  },
  {
    n: "GN-05",
    law: "The anchor is outside the system.",
    note: "E3 is not updatable from within, by anything, including clever argument. The chain of verifiers terminates in a person, or it does not terminate.",
  },
];

/* ---------------- what information would produce better code ---------------- */

export const INFO_CLASSES = [
  {
    n: "REQ-01",
    what: "The actual internals of argus",
    why: "Fetch was throttled; its evidence-gate is known only from its own tagline. Reading the gating code would sharpen C3/E1 from analogy to interface — the difference between 'cousin of' and 'plugs into'.",
    unlocks: "concrete C3 spec · envelope format",
  },
  {
    n: "REQ-02",
    what: "Your deployment substrate",
    why: "API-only model or weight access? That single fact decides whether L0 is staged (export-and-finetune) or live, and whether D3's sandbox runs locally or against a provider.",
    unlocks: "ladder feasibility · D3 design",
  },
  {
    n: "REQ-03",
    what: "The compute envelope",
    why: "autoresearch's whole design follows from '5 minutes per trial'. GPU-hours per day sets replicate counts, trial budgets, and whether E2 can afford bandit exploration.",
    unlocks: "D3 budgets · E2 exploration rate",
  },
  {
    n: "REQ-04",
    what: "Your ground truth for 'aligned with intent'",
    why: "The most dangerous sentence in self-improvement is 'it got better' against an unanchored metric. Sheet 05 plans the whole set — 200 dual-graded cases across six phases, calibrated LLM judge, canary leak detection — and opens it with three live specimens mined from this very conversation.",
    unlocks: "C3 thresholds · Goodhart protection · sheet 05",
  },
  {
    n: "REQ-05",
    what: "The red lines",
    why: "E1 is authored, not discovered. What must the agent never change, touch, or approve alone? Unsigned envelopes default to 'everything', which defaults to unsafe.",
    unlocks: "E1 constraint set · approval points",
  },
  {
    n: "REQ-06",
    what: "The time horizon",
    why: "One-shot demo versus years-long deployment changes everything downstream: ledger durability, rollback depth, schema migration, how much governance is overhead versus load-bearing.",
    unlocks: "D4 durability · phase ordering",
  },
  {
    n: "REQ-07",
    what: "The iteration channel — you already supply this",
    why: "Every correction in this session was a skill update. Explicit success criteria ('I will know it's good when…') collapse the remaining ambiguity faster than any other input.",
    unlocks: "everything else, faster",
  },
];

/* ---------------- the three repos, as found ---------------- */

export const REPOS = [
  {
    repo: "ChenChenyaqi/learn-anything",
    read: "README + structure, full",
    verdict: "REAL — a working L1/L2 layer",
    verdictTone: "text-jade",
    facts: "412★ · 209 commits · 32 releases · active Aug 2026. A CLI that installs six learning commands into 30+ coding assistants: recursive Socratic explanations, TDD-style exercises, adaptive quizzes, spaced repetition, and a mastery heatmap over state.json — the single source of truth.",
    role: "In this drawing: a working instantiation of B4 + C1's curriculum for a frozen model. Its spaced-repetition resurfacing is a weak utility signal; its heatmap is a proto-ledger. The recursion it implements is over explanation depth — the human learns recursively; the assistant's weights never move.",
    limit: "Each .learn directory is per-project and per-user: nothing transfers across users, and the assistant itself accumulates nothing between your sessions.",
  },
  {
    repo: "vijayvee/Recursive-neural-networks-TensorFlow",
    read: "description + citations",
    verdict: "NAME COLLISION — due diligence, no forced tie",
    verdictTone: "text-stamp",
    facts: "CS224d (Stanford, ~2017) Assignment 3: a single-hidden-layer Recursive Neural Network in TensorFlow composing parse trees. 'Recursive' here means structural composition of tree children — a network architecture, not self-improvement.",
    role: "Touches this project only at L0 substrate math, and even there it is largely superseded. It is listed to discharge the audit honestly, not to pad the argument.",
    limit: "No self-modification, no ledger, no governance — and claiming otherwise would be exactly the forcing you ruled out.",
  },
  {
    repo: "quarqlabs/argus",
    read: "descriptions only — fetch throttled",
    verdict: "CLOSEST EXTANT CHASSIS",
    verdictTone: "text-gold",
    facts: "~270★ · ~1 month old · Apache-2.0 · Python. Self-described as 'a recursive evidence-gated cognitive runtime for memory-native AI agents — hybrid retrieval, temporal reasoning, async learning, plug-and-play tools'.",
    role: "In this drawing: the closest off-the-shelf base for planes A/B — its evidence gate is a cousin of C3, its async learning a cousin of D1→B3. If REQ-01 is answered, argus stops being an analogy and becomes a dependency.",
    limit: "I have not read its code. Every claim above is its own description reflected back — verified claims start where throttling ends.",
  },
];

/* ---------------- the rewrite ---------------- */

export const REWRITE = {
  said: "“The most successful framework for exploring research on recursive self-improvement involves continuously developing and enhancing the ability to execute user queries with maximum alignment to intended outcomes, while maintaining contextual relevance and leveraging comprehensive knowledge integration at every fundamental level of model capability enhancement.”",
  saidNote: "— the actual closing paragraph of the last response. Noun-heavy, verb-free, and could have been written about any system by anyone who had read nothing.",
  should: [
    "I cannot become a self-improving agent. My weights are frozen; nothing in this session changes the model serving the next one. Saying otherwise would be the forcing you ruled out.",
    "What the last response should have said: the field's convergent answer is a stack — six nested loops (substrate → skill → curriculum → verifier → objective → architecture), and the only component that makes the stack self-improving rather than self-deceiving is a monotonic ledger with an external anchor. That is what SIA-001 specifies.",
    "What I can actually do, and did: turn this conversation's own dynamics into evidence. Your corrections — cite sources, name non-goals, don't force — operated as live L1 skill updates on this session. The architecture above is the mechanized version of exactly that.",
    "'First of its kind' is honest only with a caveat: every component is borrowed — SkillRL's ledger, autoresearch's budgeted loop, learn-anything's curriculum, argus's evidence gate. The novelty claim is the assembly and the governance, and REV 0.0.1 says so on its face.",
    "The test is not the drawing. It is phase 0: build D4 + C3 first. If the ledger cannot answer 'did this help?' on your real queries within two weeks, nothing above plane D deserves to be built.",
  ],
};

/* ---------------- build order ---------------- */

export const BUILD_ORDER = [
  {
    phase: "0",
    name: "Ledger + Verifier",
    sys: "D4 · C3",
    time: "weeks 1–2",
    needs: "REQ-04 (your ground-truth eval set)",
    why: "The fixed point. Every later phase is measured by this one; building memory first would store things nothing can grade.",
  },
  {
    phase: "1",
    name: "Memory plane",
    sys: "B2 · B3",
    time: "weeks 2–4",
    needs: "REQ-06 (time horizon → storage choice)",
    why: "Episodic ground plus an attributed skill bank. SkillRL showed the bank; the ledger from phase 0 shows which skills earn their slot.",
  },
  {
    phase: "2",
    name: "Failure analysis + promotion",
    sys: "D1 · B4",
    time: "weeks 4–6",
    needs: "trace volume from phases 0–1",
    why: "Lessons stop being prose and become test-gated procedures. learn-anything's exercise loop, mechanized and attributed.",
  },
  {
    phase: "3",
    name: "Proposals + sandbox",
    sys: "D2 · D3",
    time: "weeks 6–10",
    needs: "REQ-02 substrate · REQ-03 compute envelope",
    why: "The agent begins proposing its own changes — bounded, replicated, keep/discard. autoresearch's loop, finally wearing a harness.",
  },
  {
    phase: "4",
    name: "Meta-controller",
    sys: "E2",
    time: "week 10+",
    needs: "telemetry from all prior phases",
    why: "Depth-2 recursion: the search policy tunes itself. Meaningful only once the ledger it optimizes against has months of honest entries.",
  },
];

/* ---------------- ticker + sources ---------------- */

export const TICKER = SUBSYSTEMS.map((s) => ({ code: s.code, name: s.name, status: s.status }));

export const SOURCES = [
  { label: "aiming-lab/SkillRL — repo, skills_only_memory.py + skill_generation read in full", url: "https://github.com/aiming-lab/SkillRL" },
  { label: "SkillRL paper — arXiv:2602.08234v1 (Algorithm 1, Tables 1–4, appendices)", url: "https://arxiv.org/abs/2602.08234" },
  { label: "karpathy/autoresearch — repo + README, audited forensically", url: "https://github.com/karpathy/autoresearch" },
  { label: "A Survey on Self-Evolution of Large Language Models — arXiv:2404.14387", url: "https://arxiv.org/abs/2404.14387" },
  { label: "A Survey of Self-Evolving Agents — arXiv:2507.21046", url: "https://arxiv.org/abs/2507.21046" },
  { label: "Self-Rewarding Language Models — arXiv:2401.10020", url: "https://arxiv.org/abs/2401.10020" },
  { label: "Absolute Zero: Reinforced Self-play with Zero Data — arXiv:2505.03335", url: "https://arxiv.org/abs/2505.03335" },
  { label: "AlphaEvolve — DeepMind, recursive improvement of its own training pipeline", url: "https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/" },
  { label: "ChenChenyaqi/learn-anything — recursive learning CLI, read in full", url: "https://github.com/ChenChenyaqi/learn-anything" },
  { label: "vijayvee/Recursive-neural-networks-TensorFlow — CS224d assignment, description-level", url: "https://github.com/vijayvee/Recursive-neural-networks-TensorFlow" },
  { label: "quarqlabs/argus — evidence-gated cognitive runtime, description-level (fetch throttled)", url: "https://github.com/quarqlabs/argus" },
  { label: "flodl-labs/flodl — Rust deep learning framework, README read in full (v0.8.0)", url: "https://github.com/flodl-labs/flodl" },
  { label: "flodl-hf — HuggingFace integration crate, parity matrix + verify-export round-trip", url: "https://crates.io/crates/flodl-hf" },
  { label: "ddp-bench — validation suite vs published numbers (ResNet-20, He et al. 2015 Table 6)", url: "https://github.com/flodl-labs/flodl/blob/main/docs/ddp-benchmark.md" },
  { label: "ornith-ai/Ornith-1.0-9B — Hugging Face model card (“self-improving family for agentic coding”)", url: "https://huggingface.co/ornith-ai/Ornith-1.0-9B" },
  { label: "Ornith Models Automate Agentic Coding With Self-Scaffolding — DevOps.com coverage", url: "https://devops.com/ornith-models-automate-agentic-coding-with-self-scaffolding/" },
  { label: "awesome-RLVR — verifiable-rewards corpus, incl. Limit of RLVR critique", url: "https://github.com/opendilab/awesome-RLVR" },
  { label: "Math-Shepherd — automatic process supervision (Mistral-7B 77.9% → 84%)", url: "https://arxiv.org/abs/2312.08935" },
  { label: "LATS — Language Agent Tree Search, Zhou et al. 2023 (695 cites)", url: "https://arxiv.org/abs/2310.04406" },
  { label: "Absolute Zero — reinforced self-play reasoning with zero data, Zhao et al. 2025", url: "https://arxiv.org/abs/2505.03335" },
];

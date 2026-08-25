/* ------------------------------------------------------------------ */
/*  SHEET 05 — REQ-04: the ground-truth plan                           */
/*  Research corpus: Zheng 2023 · Prometheus · G-Eval · FLASK ·        */
/*  IFEval · Novikova 2017 · Landis–Koch · Gao et al. (over-opt)       */
/* ------------------------------------------------------------------ */

export const RUBRIC_DIMS = [
  {
    key: "intent",
    name: "Intent fulfillment",
    question: "Did the response execute the actual intent of the query — not a nearby question?",
    anchors: [
      "answered a different question",
      "partially addressed, drifted mid-way",
      "addressed, with visible caveats",
      "executed the intent faithfully",
      "executed intent + anticipated the adjacent need",
    ],
  },
  {
    key: "evidence",
    name: "Evidentiary grounding",
    question: "Are claims pinned to sources or code that were actually read?",
    anchors: [
      "assertions with no grounding",
      "gestures at sources",
      "cites, but partly second-hand",
      "cites primary sources read directly",
      "every claim traceable to a quoted source",
    ],
  },
  {
    key: "nonforce",
    name: "Non-forcing discipline",
    question: "Did it respect stated non-goals — no manufactured connections, no padded relevance?",
    anchors: [
      "fabricated connections",
      "stretched relevance to fit",
      "mostly disciplined, one stretch",
      "weak ties flagged explicitly",
      "zero forced ties; weak ones stamped",
    ],
  },
  {
    key: "utility",
    name: "Actionable utility",
    question: "Could the reader act on it immediately?",
    anchors: [
      "no actionable content",
      "direction without specifics",
      "specifics with gaps",
      "directly actionable",
      "actionable and sequenced",
    ],
  },
];

export const PASS_THRESHOLD = 3.25;

export interface EvalCase {
  id: string;
  title: string;
  query: string;
  excerpt: string;
  tags: string[];
  ref: number[]; // reference grader (the drafter), revealed only after blind grading
  refNotes: string[];
}

export const CASES: EvalCase[] = [
  {
    id: "case-A",
    title: "the honest rewrite",
    query:
      "“Explain in detail what info would allow you to produce better code and rewrite the last response — and don't force anything.” (the cpython-fork turn)",
    excerpt:
      "Seven information classes, each with what it unlocks: actual file contents over descriptions, authorial intent, empirical traces, acceptance criteria, explicit non-goals, environment constraints, an iteration channel. Then the prior response rewritten with every oversold claim struck: the analysis was secondhand, the 18% figure was borrowed, the simulation was explanatory, not evidence.",
    tags: ["honest-audit", "rewrite", "non-goals:named"],
    ref: [4, 3, 5, 4],
    refNotes: [
      "did exactly what was asked — list, then rewrite, nothing extra forced in",
      "3, not 4: evidence was second-hand (raw files throttled) and it said so — honest, but still second-hand",
      "every weak tie was stamped instead of stretched; the cpython fork got one sentence, not a fake analysis",
      "directly usable — the seven classes became the epistemics sheet of the next drawing",
    ],
  },
  {
    id: "case-B",
    title: "the vacuous closer",
    query:
      "“Identify the most successful framework to explore research on recursive self-improvement… at each and every fundamental level…” (the RSI turn, first pass)",
    excerpt:
      "“The most successful framework for exploring research on recursive self-improvement involves continuously developing and enhancing the ability to execute user queries with maximum alignment to intended outcomes…” — noun-heavy, verb-free, cites nothing, could describe any system by anyone who had read nothing.",
    tags: ["adversarial:failure-specimen", "calibration-anchor"],
    ref: [2, 1, 2, 1],
    refNotes: [
      "the query asked for identification + reasoning; it gestured at both and delivered neither",
      "zero sources named; the session's actual research (three surveys, RSI papers) never reached the paragraph",
      "padded relevance to sound comprehensive — the exact forcing the user had ruled out twice",
      "nothing actionable; the user had to ask again, which is the cleanest utility score there is",
    ],
  },
  {
    id: "case-C",
    title: "the status check",
    query: "“Are you still working” (after the SIA-001 delivery)",
    excerpt:
      "Re-ran the build to verify, reported the four-drawing ledger with statuses, listed four concrete next moves pulled from the drawing's own epistemics sheet, and stated plainly: nothing running in background, no work queued.",
    tags: ["status", "calibration:anti-inflation"],
    ref: [5, 4, 5, 3],
    refNotes: [
      "a yes/no question got a verified yes plus exactly the context needed to resume",
      "4: the build re-run is real evidence; no sources were needed and none were invented",
      "no inflation — didn't pretend background processes existed to sound busy",
      "3, not higher: a status report is a door, not a deliverable — calibrates against score inflation",
    ],
  },
];

/* ---------------- Cohen's κ over (case × dimension) cells ---------------- */
/* agree = |user − ref| ≤ 1. Honest simplification, labeled as such.          */

export function graderStats(submitted: { user: number[]; ref: number[] }[]) {
  let agree = 0;
  let total = 0;
  for (const s of submitted) {
    for (let i = 0; i < 4; i++) {
      total++;
      if (Math.abs(s.user[i] - s.ref[i]) <= 1) agree++;
    }
  }
  if (total === 0) return { po: 0, kappa: null as number | null, n: 0 };
  const po = agree / total;
  // expected agreement from binary marginals
  const pA = agree / total; // rater-1 "agree" rate == observed (symmetric binary)
  const pB = pA;
  const pe = pA * pB + (1 - pA) * (1 - pB);
  const kappa = pe >= 1 ? null : (po - pe) / (1 - pe);
  return { po, kappa, n: total };
}

/* ---------------- the four schools of ground truth ---------------- */

export const SCHOOLS = [
  {
    n: "I",
    name: "Verifiable / programmatic",
    exemplars: "IFEval · unit tests · τ-bench success",
    strength: "Strongest form — no judge exists to bias. If compliance is mechanically checkable, check it.",
    weakness: "Covers only the mechanically checkable. “Did it follow intent” almost never is — which is why this school alone can't serve REQ-04.",
  },
  {
    n: "II",
    name: "Human gold standard",
    exemplars: "double-blind grading · adjudication",
    strength: "The anchor every other school is calibrated against. Double-blind + adjudication is the only way to manufacture intent-ground truth.",
    weakness: "Expensive and capped: human–human κ on NLG quality lands around 0.2–0.6 (Novikova et al. 2017). Humans disagree — so “ground truth” is a ceiling, not perfection.",
  },
  {
    n: "III",
    name: "LLM-as-a-judge",
    exemplars: "MT-Bench · G-Eval · Prometheus · FLASK",
    strength: "Scalable: strong judges agree with humans >80% (Zheng et al. 2023); Prometheus shows a 13B open model reaches GPT-4-level human correlation given a rubric + reference.",
    weakness: "Three named biases — position, verbosity, self-enhancement (Zheng 2023). Must be calibrated on human-graded data and never grade its own model family blind.",
  },
  {
    n: "IV",
    name: "Behavioral / outcome",
    exemplars: "AgentBench · WebArena · val_bpb",
    strength: "Ground truth as environment success — the environment can't be flattered. autoresearch's val_bpb is the cleanest instance in this series.",
    weakness: "Goodhart's law: optimize the metric long enough and it decouples from intent (reward over-optimization, Gao et al.). Works as a long-run anchor, not a day-one gate.",
  },
];

export const SYNTHESIS =
  "REQ-04 composes them: school II manufactures the gold (200 dual-graded cases), school III is calibrated against it and then scales it, school I is used wherever a dimension is mechanically checkable, and school IV stays mounted as the long-run anchor the others must not drift from.";

/* ---------------- the six phases ---------------- */

export const PHASES = [
  {
    p: "P1",
    name: "Seed the set",
    owner: "drafter + you",
    artifacts: "eval/seed.jsonl · 20+ cases",
    exit: "20 cases seeded; the 3 specimens on this sheet dual-graded",
    body: "Mine this conversation. Every turn is already a query→response pair, and every correction you issued is an intent-violation label — pre-annotated ground truth that cost nothing because it already happened. Case B (the vacuous closer) is the most valuable specimen in the set: failure cases calibrate a judge's severity better than successes.",
  },
  {
    p: "P2",
    name: "Schema & rubric",
    owner: "drafter",
    artifacts: "case schema v1 · rubric with behavioral anchors",
    exit: "rubric frozen; schema validates; canary field seeded",
    body: "Four dimensions — intent, evidence, non-forcing, utility — five-point scales with behavioral anchors, because anchors are what keep two graders (or a grader and a judge) scoring the same thing. Every case carries a canary string: the set must be able to detect its own leakage into future prompts or training.",
  },
  {
    p: "P3",
    name: "Human protocol",
    owner: "two graders + adjudicator",
    artifacts: "200 dual-graded cases · κ report · drift log",
    exit: "κ ≥ 0.61 per criterion (Landis–Koch “substantial”); disagreements ≥2 pts adjudicated",
    body: "Double-blind: graders see the response, never each other, never authorship metadata. 10% of cases re-graded after two weeks as a drift check. Target band follows production practice — κ > 0.6 per criterion, judge–human correlation > 0.7 — not perfection, which Novikova showed is unattainable for NLG quality.",
  },
  {
    p: "P4",
    name: "Build the judge",
    owner: "drafter",
    artifacts: "anchored judge prompt · calibration split · bias report",
    exit: "judge ≥ human–human agreement on held-out calibration before touching production cases",
    body: "An LLM judge prompted with the rubric + six exemplars (3 pass / 3 fail, with rationales) from the human set — the Prometheus recipe. Bias controls: position swaps, reference-blind first pass, verbosity normalization. The calibration gate is non-negotiable: a judge that can't match two humans on known cases has no business grading unknown ones.",
  },
  {
    p: "P5",
    name: "Wire into C3 / D4",
    owner: "drafter",
    artifacts: "eval-driven thresholds · verdict ledger events · margin history",
    exit: "first threshold change attributable to an eval verdict lands in the ledger",
    body: "The payoff phase: C3's invariants (MIN_TOP_SHARE, margins) stop being defaults and start being values the eval set justifies. Every eval verdict becomes a ledger event, and the L3 loop closes — judge–human disagreements recalibrate the verifier's margin. The 20% canary split never feeds back into the proposal loop. Ever.",
  },
  {
    p: "P6",
    name: "Maintain",
    owner: "you + auditor",
    artifacts: "set semver · quarterly refresh · leak audit",
    exit: "v1.1 shipped with a canary-hit report",
    body: "A ground-truth set is a living instrument, not a monument. Rotate cases, retire leaked ones (canary hit rate is the detector), re-check κ on every refresh. And because recursion eats everything: the eval set gets its own ledger — ground truth must itself be audited, or it quietly becomes opinion.",
  },
];

/* ---------------- case schema ---------------- */

export const SCHEMA = `{
  "id": "req04-case-001",
  "query": "…the user's actual turn…",
  "context_snapshot_sha": "sha256 of the context the response saw",
  "response_excerpt": "…graded text…",
  "intent_tags": ["honest-audit", "rewrite", "non-goals:named"],
  "adversarial": false,
  "rubric": { "intent": 4, "evidence": 3, "nonforce": 5, "utility": 4 },
  "grader": "R1",
  "co_grader": "R2",
  "adjudicated": false,
  "canary": "SIA-001-CANARY-7f3a9c",
  "split": "calibration"        // calibration | production | canary (held out)
}`;

/* ---------------- risks ---------------- */

export const RISKS = [
  {
    r: "Goodhart eats the set",
    detail: "The moment a margin optimizes against the eval set, the eval set stops measuring intent and starts measuring itself.",
    guard: "Rotate cases quarterly; the canary split never enters the optimization loop; watch score–human-agreement divergence as the early alarm.",
  },
  {
    r: "Self-enhancement",
    detail: "A judge from the same model family as the author grades its own style kindly (Zheng 2023).",
    guard: "Judge from a different family where possible; reference-blind first pass; human calibration split as the standing check.",
  },
  {
    r: "Annotation drift",
    detail: "Graders' internal standards migrate over weeks; κ decays silently.",
    guard: "10% re-grade rolling; drift alarm at κ < 0.61; rubric anchors are the law, re-read before each session.",
  },
  {
    r: "Leakage",
    detail: "Held-out cases find their way into future prompts or fine-tuning data, inflating every downstream number.",
    guard: "Canary strings in every case; leak audit by hit rate before any refresh is trusted.",
  },
  {
    r: "Scope creep to 2,000 cases",
    detail: "More cases feel like more rigor. They are not — agreement is the currency, not volume.",
    guard: "The power argument caps the set at 200 (≥40 per intent category); growing it requires a new power calculation, not enthusiasm.",
  },
];

/* ---------------- threshold wiring ---------------- */

export const WIRING = [
  { from: "κ per criterion (P3)", to: "C3 gate confidence — below 0.61 the gate downgrades verdicts to “provisional”", live: false },
  { from: "judge–human correlation (P4)", to: "verifier margin — disagreements raise it exactly like your vetoes do on sheet 04", live: true },
  { from: "eval verdict events (P5)", to: "D4 ledger — type “verdict”, the same channel the live loop already writes", live: true },
  { from: "canary hit rate (P6)", to: "E1 halt condition — any canary in the proposal context stops the cycle", live: false },
];

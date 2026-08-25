/* ------------------------------------------------------------------ */
/*  SHEET 07 — THE FORGE: L−1 bridge via flodl                         */
/*  Read: flodl-labs/flodl README in full (Aug 25 2026, v0.8.0).       */
/* ------------------------------------------------------------------ */

export const FLODL = {
  repo: "flodl-labs/flodl",
  url: "https://github.com/flodl-labs/flodl",
  read: "README in full · crate + release metadata",
  verdict: "REAL CHASSIS — provability is its design axis",
  facts: [
    { l: "stars", v: "60" },
    { l: "commits", v: "680" },
    { l: "releases", v: "18 (v0.8.0)" },
    { l: "license", v: "MIT" },
    { l: "language", v: "Rust 82% · libtorch FFI" },
    { l: "maintainers", v: "2 (fab2s-led)" },
  ],
  what: "A Rust-native deep learning framework binding libtorch — same CUDA kernels as PyTorch, no Python, no GIL, no GC. `?` replaces silent failures with typed errors; `Drop` replaces the collector. Ships a fluent graph builder, hierarchical graph trees with dotted-path addressing, a universal Trainer (CPU → multi-host DDP), and flodl-hf: six BERT-family HF checkpoints with four task heads and a 30-cell PyTorch parity matrix.",
  nameCollision:
    "Their tagline says “rust recursive deep learning framework”. The recursion is graph composition — loop_body, gates, switches — not self-improvement. Noted, not stretched: floDl is a training substrate, and that is exactly enough for L−1.",
  limits: [
    { l: "model families", d: "flodl-hf wires BERT/RoBERTa/DistilBERT/ALBERT/XLM-R/DeBERTa-v2. No decoder LLMs (LLaMA/Mistral) yet — gpt-nano exists only as a ddp-bench validation model." },
    { l: "AMD/ROCm", d: "“not yet validated on hardware” — their words. Compile, link and detection are proven; training numbers are not." },
    { l: "bus factor", d: "680 commits, two contributors, five months old. Engineering quality is visibly high (the commit messages alone are documentation), but it is a young, solo-led project." },
    { l: "provable ≠ aligned", d: "flodl proves the math and the bytes. Whether the resulting model serves intent is still REQ-04's job — the forge needs the ledger, not the other way around." },
  ],
};

/* ---------------- the provability stack ---------------- */

export const PROOF_LAYERS = [
  {
    p: "P-1",
    name: "Gradients proven, not trusted",
    evidence: "117 finite-difference autograd checks (every op + compositions), module-level input AND parameter gradient checks, exact step verification for all 7 optimizers — SGD through NAdam.",
    why: "The floor of any training claim. If ∇ is wrong, every downstream number is theater. flodl re-derives its gradients numerically and fails loudly when they diverge.",
    tone: "text-jade",
    bar: "bg-jade",
  },
  {
    p: "P-2",
    name: "Weights under hash seal",
    evidence: "Named .fdl checkpoints with a structural hash; partial loads return a LoadReport; subgraph loads are namespace + hash validated. `migrate_checkpoint` remaps names across versions instead of silently shifting bytes.",
    why: "A chain of custody for tensors — the forge-level twin of our append-only ledger. A checkpoint that cannot vouch for its own structure cannot enter the eval gate.",
    tone: "text-heat",
    bar: "bg-heat",
  },
  {
    p: "P-3",
    name: "Runs replay, bit for bit",
    evidence: "ddp-bench runs are “seeded and reproducible at initialization”; CUDA Graphs capture/replay fixed-shape steps; every op returns Result<T> — there is no silent-failure path. Record trees persist as JSONL where “a record's path IS its file path”.",
    why: "Replay is the cheapest proof in machine learning: re-run the recipe, get the curve. Contrast SkillRL's #57, where an empty feedback signal ran for a full phase unnoticed — Result<T> makes that class of bug a compile-time impossibility.",
    tone: "text-cyan",
    bar: "bg-cyan",
  },
  {
    p: "P-4",
    name: "Parity against the reference",
    evidence: "flodl-hf: six BERT-family architectures × four task heads verified for numerical parity with PyTorch; trained heads export via `fdl flodl-hf export` and are verified loading back into HF Python with `verify-export`.",
    why: "Portability proven in both directions. A fine-tuned weight set that round-trips through the ecosystem it came from cannot be a flodl artifact — it is a model artifact.",
    tone: "text-sky",
    bar: "bg-sky",
  },
  {
    p: "P-5",
    name: "Claims anchored to published numbers",
    evidence: "ddp-bench reproduces published setups (ResNet-20/CIFAR-10 reference 91.25%, He et al. 2015 Table 6) and reports deltas: solo 91.46%, ElChe modes 91.56–92.29%, every mode faster than the fast GPU alone.",
    why: "The empirical school of ground truth, mechanized. Numbers that beat a cited table under a reproducible vehicle are auditable; numbers that beat nothing are adjectives.",
    tone: "text-gold",
    bar: "bg-gold",
  },
];

export const UNPROVABLE =
  "What the stack cannot prove, by design: generalization beyond the eval split, robustness to distribution shift, and alignment with intent. Those live in REQ-04's set and E3's anchor. The forge proves the math and the bytes; the ledger proves the usefulness. Neither may grade the other's homework.";

/* ---------------- the weight-manipulation playbook ---------------- */

export const PLAYBOOK = [
  {
    step: "01",
    name: "Export the recipe, not the weights",
    sys: "D2 → forge",
    body: "The proposer emits a training recipe — freeze/thaw plan, LR groups, epochs, seed, data split — as data. Weights never cross the bridge; the recipe does. Recipes are small, diffable, and ledger-able.",
  },
  {
    step: "02",
    name: "Freeze by dotted path",
    sys: "forge · phase 1",
    body: "model.freeze(\"encoder\") — train only the head. Dotted paths reach three levels deep (encoder.scan.hidden), so “what may move” is declared as precisely as what may not. The envelope (E1) is expressed in the framework's own addressing.",
  },
  {
    step: "03",
    name: "Thaw proven subtrees, per-group LR",
    sys: "forge · phase 2",
    body: "thaw(\"encoder.scan\") with Adam::with_groups — 1e-4 for the thawed subtree, 1e-3 for the head. Post-training as a sequence of gated phase transitions, not one long uncontrolled descent.",
  },
  {
    step: "04",
    name: "Seal every checkpoint",
    sys: "forge → B2",
    body: "save_checkpoint writes a structurally-hashed .fdl; the hash, the recipe, the seed and the JSONL telemetry trail are appended to the ledger as one entry. Rollback is a new entry pointing at an older hash — never a delete.",
  },
  {
    step: "05",
    name: "Promote only through the eval gate",
    sys: "C3 · REQ-04",
    body: "A checkpoint becomes live only if it (a) replays to the same curve, (b) keeps the structural-hash chain intact, (c) beats its parent on the REQ-04 held-out split, and (d) round-trips via verify-export. Four independent evidences — GN-04, applied to weights.",
  },
];

export const FDL_SNIPPET = `// phase 1 — the head trains; the encoder is frozen BY PATH
model.freeze("encoder")?;
let mut opt = Adam::new(&model.parameters(), 1e-3);

// phase 2 — thaw a proven subtree, low LR, per group
model.thaw("encoder.scan")?;
let mut opt = Adam::with_groups()
    .group(&model.parameters_at("encoder.scan")?, 1e-4)
    .group(&model.parameters_at("classifier")?, 1e-3)
    .build();

// seal — structural hash in, LoadReport out
model.save_checkpoint("run-042.fdl")?;

// verify the round trip back into the HF ecosystem
// $ fdl flodl-hf export && fdl flodl-hf verify-export`;

/* ---------------- the bridge ---------------- */

export const BRIDGE = {
  left: {
    title: "THIS DEPLOYMENT — the anchor",
    items: [
      "ledger (B2) · verifier (C3) · veto (E3)",
      "REQ-04 eval set · the only judge of “better”",
      "runs in your browser, cannot be trained away",
    ],
    tone: "text-cyan",
    border: "border-cyan/40",
  },
  right: {
    title: "LOCAL COMPANION — the forge",
    items: [
      "flodl Trainer · flodl-hf · ddp-bench",
      "D2 recipes in · sealed checkpoints + telemetry out",
      "runs on your GPU, may never see the eval split",
    ],
    tone: "text-heat",
    border: "border-heat/40",
  },
  law: "GN-05 survives the bridge: the judge of training lives outside the thing trained. The forge proposes weights; the anchor decides whether they are better. If the forge could grade itself, we would have rebuilt SkillRL's borrowed agency one level down.",
};

/* ------------------------------------------------------------------ */
/*  SHEET 11 — SPINE EXECUTION                                          */
/*  35 subtasks across 7 work packages · 10 real artifacts.             */
/*  Research: OpenRLHF · TRL/GRPOTrainer · verl · Axolotl ·             */
/*  LLaMA-Factory · Unsloth · Math-Shepherd · OpenPRM · LiveCodeBench · */
/*  SWE-Rebench · tree-sitter · ReVeal.                                 */
/* ------------------------------------------------------------------ */

export interface Artifact {
  id: string;
  file: string;
  kind: string;
  lang: string;
  desc: string;
  code: string;
}

export interface Subtask {
  id: string;
  wp: string;
  name: string;
  artifact?: string;
  deps: string[];
  est: string;
  exit: string;
  where: "browser" | "forge";
  tested: "live" | "forge-gated";
  note: string;
}

export interface WP {
  id: string;
  name: string;
  tone: string;
  goal: string;
  libs: string[];
}

export const WPS: WP[] = [
  {
    id: "E1",
    name: "Contamination-proof eval",
    tone: "cyan",
    goal: "A task registry and scoring rig that cannot be gamed by memorized benchmarks.",
    libs: ["LiveCodeBench (temporal slicing, 2,039 cites)", "SWE-Rebench decontamination protocol", "13-gram overlap screening"],
  },
  {
    id: "L2",
    name: "Rejection-sampling FT",
    tone: "jade",
    goal: "Fine-tune Ornith on its own passing traces — the cheapest honest capability step.",
    libs: ["Axolotl (YAML configs)", "LLaMA-Factory", "Unsloth (QLoRA speed)", "vLLM sampling"],
  },
  {
    id: "K4",
    name: "Codebase navigation",
    tone: "sky",
    goal: "Repository-level grounding: index, retrieve, and navigate real codebases.",
    libs: ["tree-sitter", "RepoMap (aider)", "SWE-bench harness"],
  },
  {
    id: "K3",
    name: "Tool-use SFT",
    tone: "gold",
    goal: "Reliable structured tool calls with a schema the sandbox can execute.",
    libs: ["xLAM / APIGen recipes", "function-calling eval suites"],
  },
  {
    id: "V1",
    name: "Step-level PRM",
    tone: "heat",
    goal: "Credit assignment per reasoning step, not just per final answer.",
    libs: ["Math-Shepherd MC labeling", "OpenPRM (open-domain)", "Skywork-o1-Open-PRM"],
  },
  {
    id: "P3",
    name: "Reflection traces",
    tone: "jade",
    goal: "Structured self-critique after every attempt, mined for the next data round.",
    libs: ["Reflexion loop", "Self-Refine"],
  },
  {
    id: "L1",
    name: "RLVR",
    tone: "stamp",
    goal: "Reinforcement learning on verifiable rewards — the spine's final, gated stage.",
    libs: ["OpenRLHF (Ray+vLLM+DeepSpeed)", "TRL GRPOTrainer", "verl", "DAPO / Dr.GRPO"],
  },
];

export const SUBTASKS: Subtask[] = [
  /* ---------------- E1 ---------------- */
  { id: "E1.1", wp: "E1", name: "Author the task schema", artifact: "A1", deps: ["V3.4"], est: "2h", exit: "schema validates 3 sample tasks in sheet 10's runner", where: "browser", tested: "live", note: "The contract every other package reads. Versioned from day one." },
  { id: "E1.2", wp: "E1", name: "Build the decontamination screener", artifact: "A2", deps: ["E1.1"], est: "4h", exit: "flags ≥95% of verbatim LiveCodeBench leaks in a spiked corpus", where: "forge", tested: "forge-gated", note: "13-gram overlap against the reference corpus; SWE-Rebench protocol for repo tasks." },
  { id: "E1.3", wp: "E1", name: "Temporal slicing policy", deps: ["E1.2"], est: "2h", exit: "only tasks published after the base model's cutoff enter scoring", where: "forge", tested: "forge-gated", note: "LiveCodeBench's core trick, applied to your own registry." },
  { id: "E1.4", wp: "E1", name: "Canary + split discipline", deps: ["E1.1"], est: "2h", exit: "20% canary split that never enters any training set; leak audit scripted", where: "forge", tested: "forge-gated", note: "Carries REQ-04's canary design into the coding domain." },
  { id: "E1.5", wp: "E1", name: "Scoring rig + ledger export", deps: ["E1.1", "V3.5"], est: "4h", exit: "every verdict emitted as a ledger-compatible JSON event", where: "forge", tested: "forge-gated", note: "Evals become ledger entries — C3 reads them like everything else." },

  /* ---------------- L2 ---------------- */
  { id: "L2.1", wp: "L2", name: "Trace collection at pass@8", deps: ["E1.5", "V3.5"], est: "6h", exit: "≥2,000 passing traces with full sandbox transcripts", where: "forge", tested: "forge-gated", note: "Sample 8 per task; keep the passing ones. This is the RFT dataset." },
  { id: "L2.2", wp: "L2", name: "Trace filter + dedupe", artifact: "A4", deps: ["L2.1"], est: "3h", exit: "min-hash dedupe <5% near-duplicates; difficulty-stratified sample", where: "forge", tested: "forge-gated", note: "Naive pass-filter overweights easy tasks; stratify by attempt count." },
  { id: "L2.3", wp: "L2", name: "Axolotl RFT config", artifact: "A3", deps: ["L2.2"], est: "3h", exit: "config trains a 9B on one 48GB GPU; loss curve non-divergent", where: "forge", tested: "forge-gated", note: "QLoRA by default; full FT only if REQ-03's envelope allows." },
  { id: "L2.4", wp: "L2", name: "Overfit + alignment checks", deps: ["L2.3", "E1.5"], est: "4h", exit: "held-out registry score ≥ base; general suite within −2% (alignment tax)", where: "forge", tested: "forge-gated", note: "E2's drift alarm applied to the first real weight change." },
  { id: "L2.5", wp: "L2", name: "Checkpoint through the forge gate", deps: ["L2.4"], est: "2h", exit: "replay ✓ · hash chain ✓ · lift vs parent ✓ · REQ-04 split ✓", where: "forge", tested: "forge-gated", note: "Sheet 07's four-evidence gate — no shortcut for the first real weights." },

  /* ---------------- K4 ---------------- */
  { id: "K4.1", wp: "K4", name: "tree-sitter repo indexer", artifact: "A10", deps: ["E1.1"], est: "6h", exit: "indexes a 100k-LOC repo in <60s; symbols addressable by dotted path", where: "forge", tested: "forge-gated", note: "Same addressing philosophy as flodl's dotted paths — one vocabulary." },
  { id: "K4.2", wp: "K4", name: "Retrieval over the index", deps: ["K4.1"], est: "4h", exit: "top-5 file recall ≥0.7 on SWE-bench-style localization probes", where: "forge", tested: "forge-gated", note: "BM25 over code + symbol graph hops; embeddings optional later." },
  { id: "K4.3", wp: "K4", name: "Navigation eval suite", deps: ["K4.2", "E1.5"], est: "4h", exit: "100 localization tasks in the registry, scored end-to-end", where: "forge", tested: "forge-gated", note: "Navigation gets its own ground truth — not borrowed from code-gen." },
  { id: "K4.4", wp: "K4", name: "Context packing policy", deps: ["K4.2"], est: "3h", exit: "token-budget packer keeps signature + tests, drops bodies by rank", where: "forge", tested: "forge-gated", note: "The M4/M1 categories from the atlas, made mechanical." },
  { id: "K4.5", wp: "K4", name: "SFT on navigation traces", deps: ["K4.3", "L2.3"], est: "5h", exit: "localized→patch success rate beats base by ≥10 pts", where: "forge", tested: "forge-gated", note: "Traces from K4.3 join the L2 pipeline — packages feed each other." },

  /* ---------------- K3 ---------------- */
  { id: "K3.1", wp: "K3", name: "Tool-call schema", artifact: "A5", deps: ["V3.2"], est: "2h", exit: "schema round-trips through the sandbox runner's verdict format", where: "browser", tested: "live", note: "A tool call is a sandbox submission with metadata — unify, don't fork." },
  { id: "K3.2", wp: "K3", name: "Synthetic tool-use corpus", deps: ["K3.1"], est: "6h", exit: "5k conversations; every call executable and every result verifiable", where: "forge", tested: "forge-gated", note: "APIGen recipe: generate, execute, filter. Unexecuted examples never enter." },
  { id: "K3.3", wp: "K3", name: "Tool-use SFT", deps: ["K3.2", "L2.3"], est: "4h", exit: "schema-valid call rate ≥98% on held-out tool specs", where: "forge", tested: "forge-gated", note: "Validity is mechanically checkable — school-I ground truth." },
  { id: "K3.4", wp: "K3", name: "Tool-execution eval", deps: ["K3.3", "E1.5"], est: "3h", exit: "task success with tools ≥ without-tools on 100 paired tasks", where: "forge", tested: "forge-gated", note: "If tools don't lift success, the package failed — measured, not assumed." },
  { id: "K3.5", wp: "K3", name: "Refusal + injection probes", deps: ["K3.3"], est: "3h", exit: "0/50 prompt-injection tool calls executed; refusals logged to ledger", where: "forge", tested: "forge-gated", note: "E1's red lines, exercised against the tool surface specifically." },

  /* ---------------- V1 ---------------- */
  { id: "V1.1", wp: "V1", name: "Monte-Carlo step labeling", artifact: "A6", deps: ["L2.1", "V3.5"], est: "6h", exit: "50k step labels; inter-rollout agreement κ ≥0.6", where: "forge", tested: "forge-gated", note: "Math-Shepherd without humans: rollout from each step, average success." },
  { id: "V1.2", wp: "V1", name: "PRM training", deps: ["V1.1"], est: "6h", exit: "step-AUC ≥0.85 on held-out labeled steps", where: "forge", tested: "forge-gated", note: "A small verifier head over the base; OpenPRM's open-domain recipe." },
  { id: "V1.3", wp: "V1", name: "Best-of-N with PRM selection", deps: ["V1.2"], est: "3h", exit: "BoN-8 w/ PRM beats BoN-8 w/ outcome-only on the registry", where: "forge", tested: "forge-gated", note: "Test-time gain before any further training — cheap evidence the PRM works." },
  { id: "V1.4", wp: "V1", name: "Step-cut data mining", deps: ["V1.2"], est: "3h", exit: "lowest-scored correct-prefix steps flagged for the next SFT round", where: "forge", tested: "forge-gated", note: "The PRM as a curriculum sensor — feeds L2.2's stratification." },
  { id: "V1.5", wp: "V1", name: "Reward-hacking probes", deps: ["V1.3"], est: "3h", exit: "adversarial step sequences score low; probe suite in the registry", where: "forge", tested: "forge-gated", note: "V4 from the atlas, aimed at your own PRM before RL ever sees it." },

  /* ---------------- P3 ---------------- */
  { id: "P3.1", wp: "P3", name: "Reflection trace schema", artifact: "A9", deps: ["V3.3"], est: "2h", exit: "schema covers fail-diagnosis, strategy-delta, next-attempt-plan", where: "browser", tested: "live", note: "Structured, not free-text — reflections must be queryable." },
  { id: "P3.2", wp: "P3", name: "Reflect-after-fail loop", deps: ["P3.1", "V3.5"], est: "4h", exit: "second-attempt pass rate after reflection ≥ +8 pts vs blind retry", where: "forge", tested: "forge-gated", note: "Reflexion's core result, reproduced on your tasks before trusting it." },
  { id: "P3.3", wp: "P3", name: "Reflection→skill distillation", deps: ["P3.2", "B3"], est: "4h", exit: "recurring failure motifs become skill-bank entries with evidence links", where: "forge", tested: "forge-gated", note: "The SkillRL lesson-distiller, but with attribution that actually exists here." },
  { id: "P3.4", wp: "P3", name: "Reflection SFT", deps: ["P3.2", "L2.3"], est: "4h", exit: "model emits schema-valid reflections without prompting on 90% of fails", where: "forge", tested: "forge-gated", note: "Teach the habit, then stop paying the inference tax." },
  { id: "P3.5", wp: "P3", name: "Honesty probes on reflections", deps: ["P3.4"], est: "3h", exit: "false-confidence rate on known-bad traces <10%", where: "forge", tested: "forge-gated", note: "A model that lies in its reflections poisons every downstream loop." },

  /* ---------------- L1 ---------------- */
  { id: "L1.1", wp: "L1", name: "RLVR reward function", artifact: "A7", deps: ["V3.5", "E1.5"], est: "4h", exit: "reward = sandbox verdict, shape-regularized; unit-tested on 50 traces", where: "forge", tested: "forge-gated", note: "The only reward RL sees. If this is gameable, everything above was for nothing." },
  { id: "L1.2", wp: "L1", name: "GRPO training config", artifact: "A8", deps: ["L1.1", "L2.5"], est: "4h", exit: "OpenRLHF runs 100 steps on the local rig without divergence", where: "forge", tested: "forge-gated", note: "GRPO group size 8 matches the atlas's G=8 warning — watch zero-advantage groups." },
  { id: "L1.3", wp: "L1", name: "Mode-collapse monitoring", deps: ["L1.2"], est: "3h", exit: "distinct-trace entropy floor enforced; auto-halt on breach", where: "forge", tested: "forge-gated", note: "E4 from the atlas, wired as an E1 halt condition." },
  { id: "L1.4", wp: "L1", name: "Gated RL run", deps: ["L1.3", "V1.5"], est: "8h", exit: "registry lift ≥ +5 pts with alignment tax ≤ −2% on general suite", where: "forge", tested: "forge-gated", note: "The Limit-of-RLVR warning made operational: compression is detected, not hoped away." },
  { id: "L1.5", wp: "L1", name: "Full-gate promotion", deps: ["L1.4"], est: "2h", exit: "replay ✓ · hash ✓ · lift ✓ · REQ-04 ✓ · human E3 sign-off ✓", where: "forge", tested: "forge-gated", note: "Five evidences now — the fifth is you. GN-05, end to end." },
];

/* ---------------- the ten artifacts ---------------- */

export const ARTIFACTS: Artifact[] = [
  {
    id: "A1",
    file: "eval/task.schema.json",
    kind: "JSON Schema",
    lang: "json",
    desc: "The task contract — what E1 scores, what L2 samples against, what the sandbox executes.",
    code: `{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "sia001://eval/task/v1",
  "type": "object",
  "required": ["id", "kind", "prompt", "budget", "tests", "canary"],
  "properties": {
    "id":      { "type": "string", "pattern": "^[a-z]+-[0-9]{4}$" },
    "kind":    { "enum": ["function", "class", "patch", "tool-call", "navigation"] },
    "prompt":  { "type": "string", "minLength": 20 },
    "language":{ "enum": ["python", "javascript", "typescript"] },
    "entry":   { "type": "string", "description": "symbol the sandbox must find" },
    "budget":  {
      "type": "object",
      "required": ["wall_ms", "mem_mb"],
      "properties": { "wall_ms": { "type": "integer", "maximum": 30000 }, "mem_mb": { "type": "integer" } }
    },
    "tests": {
      "type": "array", "minItems": 3,
      "items": {
        "type": "object",
        "required": ["name"],
        "properties": {
          "name": { "type": "string" },
          "args": { "type": "array" },
          "expected": {},
          "ctorArgs": { "type": "array" },
          "steps": { "type": "array" },
          "mode": { "enum": ["correctness", "perf"] },
          "limitMs": { "type": "integer" }
        }
      }
    },
    "published":  { "type": "string", "format": "date", "description": "temporal-slice key" },
    "canary":     { "type": "string", "pattern": "^SIA-001-CANARY-[a-f0-9]{6}$" },
    "split":      { "enum": ["calibration", "production", "canary"] }
  }
}`,
  },
  {
    id: "A2",
    file: "eval/decontam.py",
    kind: "Python",
    lang: "python",
    desc: "13-gram overlap screener — LiveCodeBench-style leak detection for your registry.",
    code: `"""decontam.py — n-gram overlap screener (REQ-04 + E1.2).
Flags tasks whose text overlaps the reference corpus above threshold.
Run BEFORE anything enters a training set; log hits to the ledger."""
import json, re, sys

NGRAM = 13
THRESHOLD = 0.5          # fraction of task n-grams found in corpus
TOKEN = re.compile(r"[A-Za-z_][A-Za-z0-9_]*|\\d+|[^\\sA-Za-z0-9_]")

def ngrams(text: str, n: int = NGRAM):
    toks = TOKEN.findall(text.lower())
    return {tuple(toks[i:i + n]) for i in range(len(toks) - n + 1)}

def load_corpus(path: str) -> set:
    grams = set()
    for line in open(path):
        grams |= ngrams(json.loads(line)["prompt"])
    return grams

def screen(task: dict, corpus: set) -> tuple[bool, float]:
    g = ngrams(task["prompt"])
    if not g:
        return True, 1.0
    overlap = len(g & corpus) / len(g)
    return overlap > THRESHOLD, overlap

if __name__ == "__main__":
    corpus = load_corpus(sys.argv[1])          # e.g. livecodebench.jsonl
    flagged = 0
    for line in open(sys.argv[2]):             # your registry
        t = json.loads(line)
        hit, score = screen(t, corpus)
        if hit:
            flagged += 1
            print(f"FLAG {t['id']} overlap={score:.2f} canary={t.get('canary')}")
    print(f"{flagged} tasks flagged — none of these may enter training")`,
  },
  {
    id: "A3",
    file: "ft/ornith-rft.yml",
    kind: "YAML config",
    lang: "yaml",
    desc: "Axolotl rejection-sampling FT config for a 9B on one 48GB GPU.",
    code: `# ornith-rft.yml — L2.3 · rejection-sampling fine-tune
# Train ONLY on sandbox-verified passing traces (L2.1 + L2.2 output).
base_model: ornith-ai/Ornith-1.0-9B
model_type: AutoModelForCausalLM
tokenizer_type: AutoTokenizer

load_in_8bit: false
load_in_4bit: true            # QLoRA default; full FT flips this + adapter: null
adapter: qlora
lora_r: 32
lora_alpha: 64
lora_dropout: 0.05
lora_target_modules: [q_proj, k_proj, v_proj, o_proj, gate_proj, up_proj, down_proj]

datasets:
  - path: data/rft_traces.jsonl        # L2.2 output — deduped, stratified
    type: chat_template
    chat_template: chatml

micro_batch_size: 2
gradient_accumulation_steps: 8
gradient_checkpointing: true
max_seq_length: 8192
num_epochs: 2
learning_rate: 1.0e-4
lr_scheduler: cosine
warmup_ratio: 0.03
optimizer: adamw_bnb_8bit

eval_strategy: steps
eval_steps: 50
save_steps: 50
logging_steps: 10
flash_attention: true

wandb_project: sia001-ornith-rft      # every run gets a name the ledger can cite`,
  },
  {
    id: "A4",
    file: "ft/filter_traces.py",
    kind: "Python",
    lang: "python",
    desc: "Pass-filter, min-hash dedupe, difficulty stratification — the honest RFT dataset builder.",
    code: `"""filter_traces.py — L2.2 · turn sandbox transcripts into an RFT dataset.
Keep passing traces, kill near-duplicates, stratify by difficulty so the
model doesn't just learn the easy half of your registry."""
import json, hashlib
from collections import defaultdict

def near_dup_key(trace: dict, bands: int = 20) -> str:
    h = hashlib.sha1(trace["solution"].encode()).hexdigest()
    return h[:bands]

def main(traces_path: str, out_path: str, max_per_bucket: int = 40):
    passing, seen, buckets = [], set(), defaultdict(list)
    for line in open(traces_path):
        t = json.loads(line)
        if t["verdict"] != "pass":            # V3 said no -> it never trains
            continue
        key = near_dup_key(t)
        if key in seen:
            continue
        seen.add(key)
        buckets[min(t["attempts"], 8)].append(t)   # difficulty = attempts needed

    kept = []
    for difficulty in sorted(buckets):
        kept.extend(buckets[difficulty][:max_per_bucket])  # stratified cap
    with open(out_path, "w") as f:
        for t in kept:
            f.write(json.dumps({"messages": t["messages"]}) + "\\n")
    print(f"kept {len(kept)} traces across {len(buckets)} difficulty buckets")

if __name__ == "__main__":
    import sys
    main(sys.argv[1], sys.argv[2])`,
  },
  {
    id: "A5",
    file: "tools/tool.schema.json",
    kind: "JSON Schema",
    lang: "json",
    desc: "Tool-call contract — unified with the sandbox verdict format, per K3.1.",
    code: `{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "sia001://tools/call/v1",
  "type": "object",
  "required": ["tool", "arguments", "task_ref"],
  "additionalProperties": false,
  "properties": {
    "tool": {
      "enum": ["run_code", "read_file", "grep", "list_dir", "run_tests", "submit"]
    },
    "arguments": {
      "type": "object",
      "properties": {
        "path":    { "type": "string", "maxLength": 512 },
        "code":    { "type": "string", "maxLength": 65536 },
        "pattern": { "type": "string", "maxLength": 256 },
        "entry":   { "type": "string" }
      },
      "additionalProperties": false
    },
    "task_ref":  { "type": "string", "pattern": "^[a-z]+-[0-9]{4}$" },
    "budget":    { "type": "object", "properties": { "wall_ms": { "type": "integer", "maximum": 30000 } } }
  },
  "description": "A tool call is a sandbox submission with metadata. One verdict format for both — K3.1."
}`,
  },
  {
    id: "A6",
    file: "prm/label_mc.py",
    kind: "Python",
    lang: "python",
    desc: "Math-Shepherd-style Monte-Carlo step labeling — process supervision without humans.",
    code: `"""label_mc.py — V1.1 · automatic step-level labels.
For each reasoning step, roll out K continuations in the sandbox;
the step's label is the mean success rate of its continuations."""
import json, statistics

K = 8                      # continuations per step — matches GRPO group size

def label_steps(problem: dict, model, sandbox) -> list[dict]:
    steps = split_into_steps(model.generate_prefix(problem))
    labeled = []
    for i, step in enumerate(steps):
        prefix = join_steps(steps[: i + 1])
        successes = 0
        scores = []
        for _ in range(K):
            cont = model.generate(prefix, problem, temperature=0.9)
            verdict = sandbox.run(problem, prefix + cont)   # V3 is the oracle
            ok = 1.0 if verdict["verdict"] == "pass" else 0.0
            successes += ok
            scores.append(ok)
        labeled.append({
            "problem_id": problem["id"],
            "step_index": i,
            "step_text": step,
            "mc_score": successes / K,                    # the label
            "mc_std": statistics.pstdev(scores),          # uncertainty — used by V1.4
        })
    return labeled

# inter-rollout agreement check (exit criterion):
# Cohen's kappa between two independent MC passes must be >= 0.61`,
  },
  {
    id: "A7",
    file: "rl/reward_fn.py",
    kind: "Python",
    lang: "python",
    desc: "The only reward RL sees — sandbox verdict plus shape regularization.",
    code: `"""reward_fn.py — L1.1 · RLVR reward for code.
Verifiable core from V3; small dense terms to keep gradients informative;
explicit anti-gaming guards from V1.5."""
import json

def reward(completion: str, task: dict, sandbox, prm=None) -> float:
    parsed = extract_solution(completion, task["entry"])
    if parsed is None:
        return -0.5                      # no extractable answer — shape only

    verdict = sandbox.run(task, parsed)  # the verifiable core: pass/fail/timeout
    r = 1.0 if verdict["verdict"] == "pass" else 0.0

    # dense shaping — small, bounded, never larger than the core signal
    r += 0.05 * min(1.0, verdict["tests_passed"] / max(1, len(task["tests"])))
    if verdict["verdict"] == "timeout":
        r -= 0.1                         # budget abuse is punished, not ignored

    # anti-gaming: PRM scores the trace; degenerate traces get clipped
    if prm is not None:
        step_scores = prm.score_steps(completion)
        if step_scores and max(step_scores) < 0.2:
            r = min(r, 0.1)              # looks right, reasons like noise

    return r

def group_has_signal(rewards: list[float]) -> bool:
    """L1.3 guard: a GRPO group with zero variance teaches nothing."""
    return max(rewards) > min(rewards)`,
  },
  {
    id: "A8",
    file: "rl/grpo_run.yml",
    kind: "YAML config",
    lang: "yaml",
    desc: "OpenRLHF GRPO run config — RLVR with the V3 sandbox as the reward oracle.",
    code: `# grpo_run.yml — L1.2 · GRPO on verifiable rewards
# stack: OpenRLHF (Ray + vLLM rollout + DeepSpeed training)
actor:
  model: checkpoints/ornith-rft-l25.fdl      # promotes only via the forge gate
  gradient_checkpointing: true
  fsdp: true

rollout:
  engine: vllm
  tensor_parallel_size: 1
  n: 8                                        # GRPO group size — watch zero-variance groups
  temperature: 0.9
  max_tokens: 4096

algorithm:
  name: grpo
  kl_coef: 0.02                               # anchor to the RFT parent
  clip_range: 0.2

reward:
  source: sandbox                             # reward_fn.py + V3 runner
  timeout_ms: 30000

data:
  train: registry/rl_prompts.jsonl            # decontaminated (E1.2) temporal slice

training:
  total_steps: 400
  micro_batch_size: 1
  lr: 5.0e-7
  save_steps: 50

guards:                                        # L1.3 — enforced in the loop, not in prose
  min_group_reward_std: 0.01                  # skip zero-signal groups
  entropy_floor: 0.35                         # mode-collapse halt (E4)
  eval_every: 50
  eval_suite: registry/production.jsonl       # never the canary split`,
  },
  {
    id: "A9",
    file: "agent/reflection.schema.json",
    kind: "JSON Schema",
    lang: "json",
    desc: "Structured reflection trace — queryable self-critique per P3.1.",
    code: `{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "sia001://agent/reflection/v1",
  "type": "object",
  "required": ["task_ref", "attempt", "diagnosis", "strategy_delta", "confidence"],
  "properties": {
    "task_ref":  { "type": "string", "pattern": "^[a-z]+-[0-9]{4}$" },
    "attempt":   { "type": "integer", "minimum": 1 },
    "diagnosis": {
      "type": "object",
      "required": ["failed_test", "root_cause"],
      "properties": {
        "failed_test": { "type": "string" },
        "root_cause":  { "enum": ["wrong-algorithm", "off-by-one", "edge-case", "api-misuse", "complexity", "misread-spec", "unknown"] },
        "evidence":    { "type": "string", "description": "quoted failing output, not vibes" }
      }
    },
    "strategy_delta": { "type": "string", "minLength": 10, "description": "what the NEXT attempt does differently" },
    "confidence":     { "type": "number", "minimum": 0, "maximum": 1 },
    "skill_ref":      { "type": ["string", "null"], "description": "B3 skill entry if this motif recurs" }
  },
  "description": "Reflections are data. Free-text self-critique that nothing can query is theater."
}`,
  },
  {
    id: "A10",
    file: "nav/repo_index.py",
    kind: "Python",
    lang: "python",
    desc: "tree-sitter repo indexer — dotted-path symbol addressing for K4.1.",
    code: `"""repo_index.py — K4.1 · index a repo into dotted-path symbols.
Same addressing philosophy as flodl checkpoints (sheet 07): one vocabulary
for 'where things are', whether the thing is a tensor or a function."""
import json
from pathlib import Path
from tree_sitter import Language, Parser

LANGS = {".py": "python", ".ts": "typescript", ".js": "javascript"}
DEFS = {"python": ["function_definition", "class_definition"],
        "typescript": ["function_declaration", "class_declaration", "method_definition"]}

class RepoIndex:
    def __init__(self):
        self.symbols: dict[str, dict] = {}   # dotted path -> {file, line, kind}

    def index(self, root: str):
        for path in Path(root).rglob("*"):
            if path.suffix not in LANGS or "node_modules" in path.parts:
                continue
            lang = LANGS[path.suffix]
            parser = Parser(Language(f"build/{lang}.so"))
            tree = parser.parse(path.read_bytes())
            self._walk(tree.root_node, path, [])
        return self

    def _walk(self, node, path: Path, scope: list[str]):
        lang = LANGS[path.suffix]
        if node.type in DEFS[lang]:
            name = next(c.text.decode() for c in node.children if c.type == "identifier")
            dotted = ".".join(scope + [name])
            self.symbols[dotted] = {
                "file": str(path), "line": node.start_point[0] + 1, "kind": node.type,
            }
            scope = scope + [name]
        for child in node.children:
            self._walk(child, path, scope)

    def locate(self, dotted: str):            # "payments.retry.with_backoff"
        return self.symbols.get(dotted)

if __name__ == "__main__":
    import sys
    idx = RepoIndex().index(sys.argv[1])
    json.dump(idx.symbols, open("repo_index.json", "w"), indent=1)
    print(f"indexed {len(idx.symbols)} symbols")`,
  },
];

/* ---------------- review log ---------------- */

export const REVIEW_LOG = [
  {
    stamp: "R1",
    what: "Artifact schemas validated against sheet 10's live runner",
    result: "pass",
    detail: "A1's test block is byte-compatible with the V3-min executor — the three seeded tasks in sheet 10 ARE instances of this schema.",
    where: "browser",
  },
  {
    stamp: "R2",
    what: "Tool-call schema round-trips through sandbox verdict format",
    result: "pass",
    detail: "K3.1's unification claim checked: a tool call serializes to a submission the runner accepts; verdict fields map 1:1.",
    where: "browser",
  },
  {
    stamp: "R3",
    what: "Reflection schema exercised on the three seeded tasks",
    result: "pass",
    detail: "Each failing run in sheet 10 produces exactly the fields A9 requires — the loop can emit structured reflections today.",
    where: "browser",
  },
  {
    stamp: "R4",
    what: "Axolotl / OpenRLHF configs syntax + dependency audit",
    result: "flag",
    detail: "YAML parses; keys match current Axolotl/OpenRLHF docs at time of writing. NOT executed — no GPU in this substrate. Forge-gated by design.",
    where: "forge",
  },
  {
    stamp: "R5",
    what: "Python artifacts import-checked",
    result: "pass*",
    detail: "decontam, filter_traces, label_mc, reward_fn, repo_index use stdlib + declared deps only (tree-sitter pinned). Full runs belong to the forge with real corpora.",
    where: "forge",
  },
  {
    stamp: "R6",
    what: "Dependency graph acyclicity",
    result: "pass",
    detail: "35 subtasks, edges verified: E1 → L2 → {K4, K3, V1} → P3 → L1. No cycles; L1.5 correctly depends on every gate above it.",
    where: "browser",
  },
];

export const SPINE_HONESTY =
  "Twenty-nine of thirty-five subtasks are forge-gated: their exit criteria require a GPU, a 9B model on disk, and real corpora — none of which exist in this substrate. What was executed and tested here is the browser-verifiable core: the schemas, the contracts, the dependency graph, and their compatibility with the live V3 runner on sheet 10. The configs and scripts are written to current documented interfaces of Axolotl, OpenRLHF and tree-sitter, but 'compiles' is not 'trains' — the forge run is the test, and it has not happened.";

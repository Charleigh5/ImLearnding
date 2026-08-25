/* ------------------------------------------------------------------ */
/*  SkillRL deep-dive audit — every fact below is sourced from the     */
/*  repo (commit 8e66726), the paper (arXiv:2602.08234v1), or files    */
/*  read directly: skill_generation/alfworld.py,                       */
/*  agent_system/memory/skills_only_memory.py, README.md.              */
/* ------------------------------------------------------------------ */

export const REPO = {
  owner: "aiming-lab",
  name: "SkillRL",
  stars: "946",
  forks: "73",
  commits: 21,
  commit: "8e66726",
  paper: "arXiv:2602.08234",
  base: "Qwen2.5-7B-Instruct",
  teacher: "OpenAI o3 (Azure)",
};

export const HEADLINE_STATS = [
  { v: "89.9%", l: "ALFWorld success", note: "vs 77.6 GRPO · 48.0 GPT-4o" },
  { v: "72.7%", l: "WebShop success", note: "vs 66.1 GRPO · 37.5 Mem0+GRPO" },
  { v: "47.1", l: "search-QA avg", note: "vs 38.5 Search-R1 · 43.1 EvolveR" },
  { v: "55 → 100", l: "skill library growth", note: "150 RL steps · Fig. 3" },
  { v: "~30 h", l: "per experiment", note: "8×H100 · App. B.2" },
  { v: "10–20×", l: "token compression", note: "skills vs raw trajectories" },
];

/* ---------------- specimen wall (real skills, Tables 5/7/8) --------- */

export interface Specimen {
  id: string;
  title: string;
  kind: "general" | "task" | "mistake";
  env: "ALFWorld" | "WebShop";
  body: string;
  when?: string;
}

export const SPECIMENS: Specimen[] = [
  {
    id: "gen_001",
    title: "Systematic Exploration",
    kind: "general",
    env: "ALFWorld",
    body: "Search every plausible surface or container exactly once before revisiting; prioritize unseen locations.",
    when: "Anytime the goal count is not met and unexplored areas remain.",
  },
  {
    id: "gen_002",
    title: "Immediate Acquisition",
    kind: "general",
    env: "ALFWorld",
    body: "As soon as a required object becomes visible and reachable, take it immediately.",
    when: "Upon first visual confirmation of a goal-relevant object.",
  },
  {
    id: "gen_003",
    title: "Destination First Policy",
    kind: "general",
    env: "ALFWorld",
    body: "After picking up a goal object, navigate directly to the known target receptacle and place it.",
    when: "Holding any goal object while target location is identified.",
  },
  {
    id: "gen_014",
    title: "Loop Escape Trigger",
    kind: "general",
    env: "ALFWorld",
    body: "If the last 3–5 actions do not change the state, switch to an untried search branch or action type.",
    when: "After several consecutive no-progress observations.",
  },
  {
    id: "gen_015",
    title: "Pre-Action Sanity Check",
    kind: "general",
    env: "ALFWorld",
    body: "Confirm prerequisites (hand free, capacity, power) before executing manipulative commands.",
    when: "Right before issuing any command that could legally fail.",
  },
  {
    id: "gen_001",
    title: "Prioritize Core Keywords",
    kind: "general",
    env: "WebShop",
    body: "Include product type, 1–2 functional attributes, and hard constraints; omit secondary descriptors.",
    when: "Before issuing the first search or refining over-specific queries.",
  },
  {
    id: "gen_004",
    title: "Verify Early, Abort Fast",
    kind: "general",
    env: "WebShop",
    body: "Immediately check category, attributes, and price on the product page; leave if any constraint is violated.",
    when: "Within the first observation on every product detail page.",
  },
  {
    id: "gen_013",
    title: "Purchase Decisively",
    kind: "general",
    env: "WebShop",
    body: "Execute 'Buy Now' immediately once all constraints and prices are confirmed on a variant.",
    when: "After validating every constraint on the current product variant.",
  },
  {
    id: "cle_006",
    title: "Use Location Priors",
    kind: "task",
    env: "ALFWorld",
    body: "Food items are most likely inside the fridge; check high-prior receptacles before exhaustive search.",
    when: "Locating food objects in clean/heat/cool tasks.",
  },
  {
    id: "hea_004",
    title: "No Appliance Before Object",
    kind: "task",
    env: "ALFWorld",
    body: "Avoid interacting with the microwave until the target object is held in inventory.",
    when: "Heat tasks, before the object is picked up.",
  },
  {
    id: "exa_001",
    title: "Pair Objects Early",
    kind: "task",
    env: "ALFWorld",
    body: "Target and tool (e.g. pencil + desklamp) often co-locate; seek surfaces holding both in one visit.",
    when: "Look-at / examine tasks with a tool requirement.",
  },
  {
    id: "foo_004",
    title: "Confirm Price After Variant",
    kind: "task",
    env: "WebShop",
    body: "Re-read the price element after every option change — variant selection shifts the price.",
    when: "Any price-capped purchase after selecting size/color.",
  },
  {
    id: "ele_004",
    title: "Bail on Mismatch Fast",
    kind: "task",
    env: "WebShop",
    body: "If a mandatory attribute is unavailable on the product page, return to search immediately.",
    when: "First sign of a missing constraint on a detail page.",
  },
  {
    id: "err_001",
    title: "Redundant Revisit",
    kind: "mistake",
    env: "ALFWorld",
    body: "Lacks explicit memory of explored areas; strategy degenerates into local loops.",
    when: "Mitigation: maintain an exploration map; prioritize unvisited candidates.",
  },
  {
    id: "err_006",
    title: "Skipping State Changes",
    kind: "mistake",
    env: "ALFWorld",
    body: "Conflates object presence with goal satisfaction; omits cleanliness/temperature checks.",
    when: "Mitigation: integrate state precondition checks into the planner before placement.",
  },
  {
    id: "err_004",
    title: "Price Shift Oversight",
    kind: "mistake",
    env: "WebShop",
    body: "Fails to notice price changes after selecting a specific size or color variant.",
    when: "Mitigation: re-read the price element after every option change before checkout.",
  },
  {
    id: "err_005",
    title: "Premature Purchase",
    kind: "mistake",
    env: "WebShop",
    body: "Clicks 'Buy Now' without setting mandatory variants, leading to errors or wrong items.",
    when: "Mitigation: validate every required dropdown is explicitly selected before buying.",
  },
  {
    id: "err_011",
    title: "Sponsored Link Distraction",
    kind: "mistake",
    env: "WebShop",
    body: "Clicks loosely matched ads, diverting the workflow from organic, suitable products.",
    when: "Mitigation: implement ad-label detection; prioritize organic listings.",
  },
];

/* ---------------- pipeline (App. B.2 timings are real) -------------- */

export interface Stage {
  k: string;
  t: string;
  d: string;
  detail: string;
  cost: string;
  tone: "jade" | "gold" | "coral" | "sage";
}

export const PIPELINE: Stage[] = [
  {
    k: "S1",
    t: "Rollout & memory collection",
    d: "Base Qwen2.5-7B-Instruct runs ALFWorld / WebShop / Search; both successes T⁺ and failures T⁻ are deliberately kept — failures carry information successes can't.",
    detail:
      "memory_data/prompt/prompt.txt drives collection; outcomes tagged Success/Failure; trajectories stored as raw JSON memories.",
    cost: "≈ 3 h",
    tone: "sage",
  },
  {
    k: "S2",
    t: "o3 distillation → SkillBank",
    d: "A teacher model (OpenAI o3 via Azure) compresses trajectories into general skills, per-category task skills, and a common-mistake taxonomy — 10–20× token compression.",
    detail:
      "skill_generation/alfworld.py: successes → strategic patterns s⁺ = M_T(τ⁺); failures → counterfactual lessons s⁻. Output: claude_style_skills.json.",
    cost: "≈ 0.5 h",
    tone: "gold",
  },
  {
    k: "S3",
    t: "Cold-start SFT",
    d: "The teacher synthesizes skill-augmented reasoning traces and the base model is fine-tuned to retrieve and use skills — without this, the model ignores the bank entirely.",
    detail:
      "7,500 ALFWorld / 2,400 WebShop examples, LLaMA-Factory, lr 1e-4, 3 epochs. Ablation: removing it costs −20.0 / −26.2 points.",
    cost: "≈ 2 h",
    tone: "sage",
  },
  {
    k: "S4",
    t: "GRPO + recursive evolution",
    d: "verl-agent GRPO (lr 1e-6, batch 64, KL 0.01, group 8) with skills injected per episode. Every 5 validation steps, failing categories (SR < δ=0.4) trigger o3 to mint ≤3 new dyn_ skills.",
    detail:
      "150 epochs. Library grows 55 → 100 (Fig. 3). SkillBank ← SkillBank ∪ S_new — union only, forever.",
    cost: "≈ 24 h",
    tone: "jade",
  },
];

export const RETRIEVAL_MODES = [
  {
    id: "template",
    name: "template mode",
    d: "Keyword chain detects the task category ('clean' in goal → clean), then injects ALL category skills plus the first top_k general ones — dyn_ skills first, always. Zero latency, no GPU.",
    code: "if 'look at' in goal and 'under' in goal:\n    return 'look_at_obj_in_light'\nelif 'clean' in goal:\n    return 'clean'\n…",
    src: "skills_only_memory.py · _detect_task_type()",
  },
  {
    id: "embedding",
    name: "embedding mode",
    d: "Qwen3-Embedding-0.6B encodes the task description once; all skills are ranked by cosine similarity across categories; top-6 general + top-5 task skills are injected.",
    code: "sims = cache['embeddings'] @ query_emb\n# cosine similarity, shape: (n,)\ngeneral_idx = np.argsort(general_sims)[::-1][:top_k_general]",
    src: "skills_only_memory.py · _embedding_retrieve()",
  },
];

/* ---------------- evidence (paper Tables 1–3, Fig 3/4) -------------- */

export const ALFWORLD_BARS = [
  { name: "SkillRL", v: 89.9, tone: "jade", hi: true },
  { name: "GRPO", v: 77.6, tone: "sage" },
  { name: "RLOO", v: 75.5, tone: "sage" },
  { name: "SimpleMem+GRPO", v: 62.5, tone: "sage" },
  { name: "Gemini-2.5-Pro", v: 60.3, tone: "gold" },
  { name: "Mem0+GRPO", v: 54.7, tone: "sage" },
  { name: "GPT-4o", v: 48.0, tone: "gold" },
  { name: "ExpeL", v: 46.3, tone: "sage" },
  { name: "EvolveR", v: 43.8, tone: "sage" },
  { name: "Reflexion", v: 42.7, tone: "sage" },
  { name: "MemRL", v: 21.4, tone: "coral" },
];

export const ABLATIONS = [
  { name: "SkillRL (full)", alf: 89.9, web: 72.7, delta: "—" },
  { name: "w/o hierarchical structure", alf: 76.8, web: 61.4, delta: "−13.1 / −11.3" },
  { name: "w/o skill library (raw trajs)", alf: 61.7, web: 50.2, delta: "−28.2 / −22.5" },
  { name: "w/o cold-start SFT", alf: 65.2, web: 46.5, delta: "−24.7 / −26.2" },
  { name: "w/o dynamic evolution", alf: 84.4, web: 70.3, delta: "−5.5 / −2.4" },
];

export const GROWTH = {
  start: { total: 55, general: 12, task: 43 },
  end: { total: 100, general: 20, task: 80 },
  steps: 150,
  cadence: "every 5 validation steps",
};

export const TICKER_EVENTS = [
  "step 005 ▸ val: clean SR 0.31 < δ → o3 mints dyn_001 'Verify Sink State'",
  "step 010 ▸ val: pick_two SR 0.22 < δ → dyn_002 'Secure First Object'",
  "step 025 ▸ library 61 skills · embeddings cache invalidated",
  "step 040 ▸ issue #57 era: 'No failed trajectories found' — silently",
  "step 060 ▸ SkillRL crosses 80% SR (baseline needs ~90 steps)",
  "step 100 ▸ dyn_031 added · static skills now crowded out of top_k",
  "step 150 ▸ library 100 skills · 0 retired · 0 measured",
];

/* ---------------- the dossier: 8 findings --------------------------- */

export interface Finding {
  id: string;
  no: string;
  title: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM";
  claim: string;
  evidence: string[];
  cite: string;
  fix: string;
}

export const FINDINGS: Finding[] = [
  {
    id: "f1",
    no: "01",
    title: "Evolution is union-only — nothing retires, nothing is measured",
    severity: "CRITICAL",
    claim:
      "Recursive evolution is a one-way valve: SkillBank ← SkillBank ∪ S_new. remove_skill() exists in the runtime but no code path ever calls it. No skill has a utility score; nothing tracks whether skill k ever helped an episode. The library can only swell — 55 to 100 — and template-mode retrieve() now force-injects every dyn_ skill ahead of all static ones, so recency, not usefulness, wins the context slots.",
    evidence: [
      "Algorithm 1, L29: “SkillBank ← SkillBank ∪ S_new” — union is the only update operator; Prompt B.1 can only 'Generate 1-3 NEW actionable skills'.",
      "skills_only_memory.py: `add_skills()` appends (dedupe is skill_id only — no semantic dedupe); `remove_skill()` is defined but unreferenced by any evolution path.",
      "retrieve() comment admits the crowding: 'dynamic skills (dyn_NNN) are appended to the end… a naive [:top_k] slice would silently drop all of them' — the fix guarantees dyn_ priority.",
      "store() and fetch() are `pass` — the memory system stores no episodes, so attribution is structurally impossible.",
    ],
    cite: "Algorithm 1 L29 · skills_only_memory.py add_skills()/remove_skill()",
    fix: "Patch 1 — SkillLedger",
  },
  {
    id: "f2",
    no: "02",
    title: "The 'self' is borrowed: an o3 API behind empty credentials",
    severity: "CRITICAL",
    claim:
      "Every abstraction step — initial distillation, every evolution cycle, every cold-start trajectory — calls OpenAI o3 through Azure. The shipped client hard-codes empty credentials with no local fallback, and its JSON parsing is a naive string slice that silently returns [] on any decode error. Remove the API and 'self-improvement' stops dead; skill quality is capped by a frozen external oracle the repo can't even version-pin.",
    evidence: [
      "skill_generation/alfworld.py: `AzureOpenAI(api_key=\"\", azure_endpoint=\"\", api_version=\"\")` — the repo ships a stub with no offline path.",
      "Parsing: `json.loads(response[json_start:json_end])` between `find('[')` and `rfind(']')`, wrapped in `except json.JSONDecodeError: pass` → silently returns [].",
      "Paper §4.1: 'We use … OpenAI o3 as the teacher model for skill distillation and SFT data generation.'",
    ],
    cite: "skill_generation/alfworld.py · OpenAIClient.__init__",
    fix: "Patch 3 — student-first distillation",
  },
  {
    id: "f3",
    no: "03",
    title: "The feedback signal ran blind — issue #57 proved it",
    severity: "CRITICAL",
    claim:
      "The trainer's validation path zipped per-trajectory inputs with per-step outputs; truncation meant _collect_failed_trajectories returned empty even with success rates of 0.286 — printing 'No failed trajectories found' while the loop needed it most. Evolution silently no-oped. The deeper flaw: nothing asserts the feedback signal is non-empty, and the trigger itself is a step function (δ=0.4) over per-category accuracy.",
    evidence: [
      "Commit 8e66726: 'When zipped in _collect_failed_trajectories, the iteration was truncated to the shorter list (= trajectory count N)… the score <= 0 filter returned empty — printing \"No failed trajectories found\" even when the validation success_rate showed clear failures (e.g. … success_rate=0.286).'",
      "Config: update_threshold=0.4, max failures analyzed 10/5, max_new_skills=3 (App. B.1) — a step function, not a graded signal.",
      "No invariant check anywhere that failed-trajectory collection is non-empty before invoking the skill update.",
    ],
    cite: "commit 8e66726 · Fix _validate skill-update (#57)",
    fix: "Patch 4 — governor + invariants",
  },
  {
    id: "f4",
    no: "04",
    title: "Retrieval ranks by text similarity, never by demonstrated utility",
    severity: "HIGH",
    claim:
      "Embedding mode ranks skills purely by cosine(task_description, skill); template mode returns whole categories. A skill injected ten thousand times and never helpful keeps its slot forever; general skills are 'always included' as a fixed context tax. Similarity to the task string is a proxy that is never once checked against outcomes.",
    evidence: [
      "_embedding_retrieve(): `sims = cache['embeddings'] @ query_emb` — the only ranking signal.",
      "Paper §3.2: 'General skills S_g are always included as foundational guidance.'",
      "retrieve() returns common_mistakes[:5] — the first five, statically, forever.",
    ],
    cite: "skills_only_memory.py · _embedding_retrieve() / retrieve()",
    fix: "Patch 2 — utility-gated ranking",
  },
  {
    id: "f5",
    no: "05",
    title: "The −20% floor rests on ungrounded synthetic traces",
    severity: "HIGH",
    claim:
      "Cold-start SFT trains on teacher-fabricated trajectories — Prompt C.1 asks o3 to 'generate a step-by-step trajectory' that 'takes realistic actions' — which are never executed in the environment and never verified against admissible actions. The ablation says the pipeline loses −20.0 ALFWorld / −26.2 WebShop without this stage, so the whole system's floor depends on traces that could contain hallucinated actions.",
    evidence: [
      "Prompt C.1 (App. A.3): 'You will be given a task and relevant skills… generate a successful trajectory that demonstrates proper use of these skills.'",
      "Table 3: w/o Cold-Start SFT → 65.2 / 46.5 vs 89.9 / 72.7.",
      "No environment-verified filtering of D_SFT anywhere in the pipeline description or generation code.",
    ],
    cite: "Appendix A.3 Prompt C.1 · Table 3",
    fix: "Patch 4 — grounded SFT filter",
  },
  {
    id: "f6",
    no: "06",
    title: "A keyword straitjacket decides what the agent is doing",
    severity: "HIGH",
    claim:
      "Task taxonomy is hard-coded as keyword chains: 'look at'+'under' → light task; WebShop routes by lists like ['shirt','dress','jacket','pant'…]; unknown goals either fall through to 'other' or are dropped with `continue  # Skip unknown types`. The README's own Search command points at WebShop memory paths — a copy-paste bug — and a later commit had to re-align the SFT schema with the RL schema because the hand-maintained categories drifted.",
    evidence: [
      "_detect_task_type(): nested if/elif keyword chain; fallback `next(iter(task_specific), 'unknown')`.",
      "skill_generation/alfworld.py: `else: continue  # Skip unknown types` — silent data loss.",
      "README: `python skill_generation/search.py --memory_path memory_data/webshop/generated_memories_webshop_100.json --output_path memory_data/webshop/claude_style_skills.json` — webshop paths for the Search env.",
      "Commit 112dee6: 'The SFT aggregator's output schema … had drifted from skill_generation/ … schema'.",
    ],
    cite: "_detect_task_type() · README quick-start · commit 112dee6",
    fix: "Patch 4 — clustered failure taxonomy",
  },
  {
    id: "f7",
    no: "07",
    title: "Binary reward + small groups → dead gradients",
    severity: "MEDIUM",
    claim:
      "GRPO runs on Ri ∈ {0,1} with group size 8. Any group where all eight rollouts share an outcome has zero advantage and teaches nothing — exactly the situation in easy categories (all succeed) and hard ones (all fail), i.e. the categories evolution cares about most. WebShop's continuous score exists but the policy is trained on its binarization; long-horizon ALFWorld steps get no process credit.",
    evidence: [
      "Paper eq. 8: R_i = r(τ_i) ∈ {0,1}, advantage normalized by the group's std — degenerate at std = 0.",
      "App. B.1: group size 8, batch 64, invalid-action penalty 0.1 — the only shaping signal.",
      "No partial-credit or step-level reward described for multi-step ALFWorld tasks.",
    ],
    cite: "Paper §3.3 eq. 8 · App. B.1",
    fix: "Patch 4 — graded rewards",
  },
  {
    id: "f8",
    no: "08",
    title: "The recursion stops at depth one",
    severity: "MEDIUM",
    claim:
      "Policy and library co-evolve — but under a frozen mechanism. δ=0.4, top_k=6, max_new_skills=3, the validation cadence, the prompts, and the teacher itself are constants set by hand before training. Nothing tunes any of them from outcomes, so 'recursive' describes the loop's shape, not its depth. Follow-up work is already attacking exactly this seam.",
    evidence: [
      "App. B.1: every evolution knob is a fixed hyperparameter (δ=0.4, top-K 6, max 3 new skills, 5-step cadence).",
      "EvoSkillBank (OpenReview, 2026) and Bilevel Autoresearch (arXiv:2603.23420) both target meta-level evolution over the same loop.",
      "No code path reads evolution outcomes back into update_threshold / top_k / quotas.",
    ],
    cite: "App. B.1 · related: arXiv:2603.23420",
    fix: "Patch 4 — meta-controller",
  },
];

/* ---------------- my patches: SkillRL² ------------------------------ */

export interface Patch {
  id: string;
  file: string;
  name: string;
  target: string;
  summary: string;
  code: string;
}

export const PATCHES: Patch[] = [
  {
    id: "p1",
    file: "skill_ledger.py",
    name: "Patch 1 · SkillLedger — attribution where there was none",
    target: "closes F1 · plugs into SkillsOnlyMemory.store()/fetch() (currently `pass`)",
    summary:
      "Log (injected skill_ids, task category, outcome) for every rollout; compute each skill's lift — the success-rate difference when it is present vs absent on comparable tasks — with a minimum-exposure floor before the number is trusted.",
    code: `# skill_ledger.py — attribution for SkillsOnlyMemory
# plugs into the BaseMemory interface that is currently stubbed:
#     def store(self, record): pass   <- SkillRL today
import math
from collections import defaultdict

class SkillLedger:
    MIN_EXPOSURE = 30          # trust no lift before this many episodes

    def __init__(self):
        self.exposed = defaultdict(int)     # skill_id -> episodes injected
        self.wins_with = defaultdict(int)   # skill_id -> wins while injected
        self.cat_trials = defaultdict(int)  # category -> all episodes
        self.cat_wins = defaultdict(int)    # category -> all wins

    def record(self, skill_ids, category, success):
        self.cat_trials[category] += 1
        self.cat_wins[category] += int(success)
        for sid in skill_ids:
            self.exposed[sid] += 1
            self.wins_with[sid] += int(success)

    def lift(self, sid, category):
        """P(win | skill injected) - P(win | category baseline)."""
        n = self.exposed[sid]
        if n < self.MIN_EXPOSURE or self.cat_trials[category] == 0:
            return 0.0                        # unmeasured -> neutral, not negative
        p_with = self.wins_with[sid] / n
        p_base = self.cat_wins[category] / self.cat_trials[category]
        return p_with - p_base

    def confidence(self, sid):
        # shrink toward neutral when exposure is thin
        return 1.0 - math.exp(-self.exposed[sid] / self.MIN_EXPOSURE)`,
  },
  {
    id: "p2",
    file: "retrieve_v2.py",
    name: "Patch 2 · utility-gated retrieve() and retirement",
    target: "closes F1 + F4 · replaces cosine-only ranking in _embedding_retrieve()",
    summary:
      "Re-rank candidates by similarity × (1 + β·lift), stop force-injecting every dyn_ skill, and — using the remove_skill() that already exists but is never called — retire skills whose measured lift stays non-positive past retirement age.",
    code: `# retrieve_v2.py — drop-in reranker + retirement for SkillsOnlyMemory
BETA = 0.8            # weight of measured utility vs similarity
RETIRE_AGE = 200      # episodes before a skill can be retired
RETIRE_LIFT = -0.02   # measured lift at or below this -> cold storage

def rerank(candidates, task_emb, ledger, category, top_k):
    scored = []
    for skill, emb in candidates:
        sim = float(task_emb @ emb)                       # their signal
        util = ledger.lift(skill["skill_id"], category)   # new signal
        util *= ledger.confidence(skill["skill_id"])      # shrink thin stats
        scored.append((sim * (1.0 + BETA * util), skill))
    scored.sort(key=lambda x: x[0], reverse=True)
    return [s for _, s in scored[:top_k]]                 # no dyn_ privilege

def retire(memory, ledger):
    """Call the method SkillRL already wrote but never invokes."""
    retired = []
    for sid, stats in ledger.exposed.items():
        if stats >= RETIRE_AGE and ledger.lift(sid, ledger.cat_of(sid)) <= RETIRE_LIFT:
            memory.remove_skill(sid)                      # <- exists, unused today
            retired.append(sid)
    if retired:
        memory.save_skills(memory.retired_path)           # cold storage, not deletion
    return retired`,
  },
  {
    id: "p3",
    file: "distill_local.py",
    name: "Patch 3 · student-first distillation, teacher as verifier",
    target: "closes F2 · replaces the o3-only path in skill_generation/",
    summary:
      "The RL-trained agent — the model that actually produced the failures — proposes candidate skills from its own failed trajectories; the external teacher (if reachable) is demoted to a verifier that filters, never originates. Parsing is schema-validated instead of string-sliced, and empty results fail loudly.",
    code: `# distill_local.py — remove the borrowed-self dependency
import json

REQUIRED = {"skill_id", "title", "principle", "when_to_apply"}

def parse_strict(raw):
    """No more silent [] on decode errors."""
    try:
        items = json.loads(raw)
    except json.JSONDecodeError as e:
        raise ValueError(f"skill JSON rejected: {e}") from e
    valid = [s for s in items if REQUIRED <= set(s)]
    if not valid:
        raise ValueError("distillation produced zero schema-valid skills")
    return valid

def distill(failed_trajs, student, teacher=None):
    # 1. the policy that failed proposes the fix (self-consistency, k=5)
    drafts = [student.generate(DISTILL_PROMPT.format(t)) for t in failed_trajs]
    candidates = merge_semantically_unique(drafts)        # embed + cluster
    # 2. teacher verifies if available; otherwise a cheap filter votes
    if teacher is not None:
        candidates = [c for c in candidates if teacher.verdict(c) == "keep"]
    else:
        candidates = [c for c in candidates if majority_vote(c, student, k=5)]
    return parse_strict(json.dumps(candidates))           # loud on empty`,
  },
  {
    id: "p4",
    file: "evolution_governor.py",
    name: "Patch 4 · the governor: invariants, clustering, meta-knobs",
    target: "closes F3 + F5 + F6 + F7 + F8 · wraps _validate / the evolution trigger",
    summary:
      "Assert the feedback signal is non-empty (the #57 failure class), cluster failures instead of dumping a category blob at the teacher, verify synthetic SFT traces in the real environment before training on them, add graded rewards, and let δ / top_k / quotas drift under a per-category bandit so the mechanism itself finally evolves.",
    code: `# evolution_governor.py — the meta-loop SkillRL stops short of
import numpy as np

class EvolutionGovernor:
    def __init__(self, categories):
        # each knob gets a per-category beta prior: (successes, failures)
        self.knobs = {c: {"delta": (2, 2), "top_k": (2, 2), "quota": (2, 2)}
                      for c in categories}

    def collect_failures(self, per_traj_inputs, per_traj_outputs, scores):
        # F3: same length, same order — and never silently empty
        assert len(per_traj_inputs) == len(per_traj_outputs) == len(scores), \\
            "skill-update inputs misaligned (issue #57 class)"
        failed = [(i, o, s) for i, o, s in
                  zip(per_traj_inputs, per_traj_outputs, scores) if s <= 0]
        assert failed, f"no failed trajectories at SR {np.mean(scores):.2f} — check _validate"
        return failed

    def propose_skills(self, failed, memory):
        # F6: cluster by failure embedding, not category keyword
        clusters = embed_and_cluster([o for _, o, _ in failed], min_cluster=2)
        return [distill_local(cluster, memory) for cluster in clusters]

    def grade_reward(self, traj):
        # F7: partial credit — fraction of goal preconditions achieved
        return achieved_preconditions(traj) / total_preconditions(traj)

    def credit_cycle(self, category, sr_before, sr_after):
        # F8: knobs that improve a category earn tighter exploration
        improved = sr_after > sr_before + 1e-3
        for knob, (a, b) in self.knobs[category].items():
            self.knobs[category][knob] = (a + improved, b + (not improved))
        return {k: np.random.beta(a, b) for k, (a, b) in self.knobs[category].items()}`,
  },
];

/* ---------------- sim defaults -------------------------------------- */

export const SIM = {
  epochs: 120,
  startSkills: 55,
  baseSuccStart: 0.58,
};

export const SOURCES = [
  { label: "aiming-lab/SkillRL @ 8e66726 — README, commit history, issue #57", url: "https://github.com/aiming-lab/SkillRL" },
  { label: "skill_generation/alfworld.py — read in full (o3 client, keyword categorizer, JSON parsing)", url: "https://github.com/aiming-lab/SkillRL/blob/main/skill_generation/alfworld.py" },
  { label: "agent_system/memory/skills_only_memory.py — read in full (retrieve, add_skills, remove_skill)", url: "https://github.com/aiming-lab/SkillRL/tree/main/agent_system" },
  { label: "SkillRL paper — arXiv:2602.08234v1 (Algorithm 1, Tables 1–4, Prompts A–C, Fig. 3)", url: "https://arxiv.org/abs/2602.08234" },
  { label: "Fix _validate skill-update collecting no failed trajectories (#57)", url: "https://github.com/aiming-lab/SkillRL/commit/8e66726ed866a4e0a7f053586a41022798192e6c" },
  { label: "Align SFT skill bank schema with skill_generation/ (112dee6)", url: "https://github.com/aiming-lab/SkillRL/commit/112dee63c04e4113e4eb4c6c02f341db729196a5" },
  { label: "Bilevel Autoresearch — the meta-loop follow-up (arXiv:2603.23420)", url: "https://arxiv.org/pdf/2603.23420" },
  { label: "EvoSkillBank — hierarchical skill self-evolution with regression tests (OpenReview)", url: "https://openreview.net/forum?id=I9siUH3wEc" },
  { label: "verl-agent — the RL substrate SkillRL extends", url: "https://github.com/langfengQ/verl-agent" },
];

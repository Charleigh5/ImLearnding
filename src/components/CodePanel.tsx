import { useState } from "react";
import { Highlight } from "../lib/highlight";
import { Reveal, SectionHead } from "./Reveal";

interface Tab {
  name: string;
  note: string;
  code: string;
}

const TYPES = `// types.ts — RECUR kernel · shared vocabulary
// Drop-in wrapper around autoresearch's propose-train-measure loop.

export type OperatorId =
  | "arch" | "optimizer" | "schedule" | "batch" | "datamix";

export interface Metrics {
  valBpb: number;
  vramGb: number;
  unstable: boolean;          // NaN / loss spikes within the 5 min
}

export interface Experiment {
  id: string;                 // exp-014
  parentId: string | null;    // W-02: lineages, not orphan resets
  operator: OperatorId;       // which mutation family proposed it
  diff: string;               // unified diff against train.py
  seeds: number[];            // W-03: replicates — never a single run
  metrics: Metrics;
  verdict: "accept" | "reject" | "tamper" | "noise";
  gpuMinutes: number;         // W-07: every run is billed
  failureContext?: string;    // W-06: dead ends keep their "why"
}

export interface Lesson {
  id: string;
  text: string;               // one distilled, transferable statement
  embedding: number[];        // for recall()
  sourceRuns: string[];
  confidence: number;
}

export interface ReproManifest {   // W-08: results that travel
  commit: string;
  seeds: number[];
  flops: number;              // compute-normalized, not wall-clock
  harnessSha: string;
}`;

const MEMORY = `// memory.ts — MemoryCore · fixes W-01 (amnesia) and W-06 (flat curriculum)
import type { Experiment, Lesson } from "./types";

const cosine = (a: number[], b: number[]) => {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-9);
};

type Embed = (s: string) => number[];

export class MemoryCore {
  private episodes: Experiment[] = [];
  private lessons: Lesson[] = [];
  private retryQueue: Experiment[] = [];

  // Nothing evaporates on git reset anymore.
  record(run: Experiment) {
    this.episodes.push(run);
    if (run.verdict === "reject" || run.verdict === "noise") {
      this.retryQueue.push(run);              // W-06: failure keeps its why
    }
  }

  // Compress a 5-minute run into a transferable statement,
  // e.g. "SSSL window pattern costs ~11% bpb at DEPTH=4".
  distill(run: Experiment, summary: string, embed: Embed) {
    this.lessons.push({
      id: run.id + "-L",
      text: summary,
      embedding: embed(summary),
      sourceRuns: [run.id],
      confidence: run.seeds.length >= 3 ? 0.9 : 0.5,   // W-01 + W-03 linked
    });
  }

  // Semantic recall — injected into every proposal prompt.
  recall(query: string, embed: Embed, k = 6): Lesson[] {
    const q = embed(query);
    return [...this.lessons]
      .sort((a, b) => cosine(b.embedding, q) - cosine(a.embedding, q))
      .slice(0, k);
  }

  // Resurrect failed ideas once the archive moved on without them.
  resurrect(archiveChanged: boolean): Experiment[] {
    if (!archiveChanged || this.retryQueue.length === 0) return [];
    return this.retryQueue.splice(0, 4);
  }

  get size() { return { episodes: this.episodes.length, lessons: this.lessons.length }; }
}`;

const VERIFIER = `// verifier.ts — AdversarialVerifier · fixes W-03 (noise) and W-04 (self-grading)
// The proposer never sees, mounts, or parses raw eval internals.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const SEEDS = [1337, 27182, 31415];   // paired replicates, every verdict

export class TamperError extends Error {}

export class Verifier {
  constructor(private harnessSha: string) {}   // sha256(prepare.py) at boot

  evaluate(workdir: string): number[] {
    // W-04: harness is hash-locked and mounted read-only. The Markdown
    // promise "do not modify prepare.py" becomes a mechanical fact.
    const sha = createHash("sha256")
      .update(readFileSync(join(workdir, "prepare.py")))
      .digest("hex");
    if (sha !== this.harnessSha) throw new TamperError("prepare.py mutated mid-run");

    return SEEDS.map((s) => {
      const out = execFileSync("uv", ["run", "train.py", "--seed=" + s, "--eval-only"], {
        cwd: workdir,
        env: { RECUR_SANDBOX: "ro" },
      });
      return parseFloat(out.toString().split("val_bpb=")[1]);
    });
  }

  // W-03: paired significance against the parent — not vibes vs a scalar.
  gate(child: number[], parent: number[]): boolean {
    const d = child.map((c, i) => parent[i] - c);        // positive = child better
    const mean = d.reduce((a, b) => a + b, 0) / d.length;
    const sd = Math.sqrt(d.reduce((a, b) => a + (b - mean) ** 2, 0) / (d.length - 1));
    const t = mean / (sd / Math.sqrt(d.length) + 1e-12);
    return mean > 0 && t > 2.92;                          // one-sided, df = 2, p < .05
  }

  // Hunt the easy gradients: eval shrinkage, leakage, eval-early-stop.
  tamperScan(diff: string): string[] {
    const redFlags = [/EVAL_TOKENS\\s*=/, /val[^\\n]*split/i, /early.?stop/i, /manual_seed\\(\\s*0/];
    return redFlags.filter((re) => re.test(diff)).map((re) => "suspicious edit: " + re);
  }
}`;

const BANDIT = `// bandit.ts — MetaController · fixes W-05 (frozen proposal distribution)
// UCB1 over mutation-operator families: the loop learns HOW to search.
import type { OperatorId } from "./types";

const OPS: OperatorId[] = ["arch", "optimizer", "schedule", "batch", "datamix"];

export class MetaController {
  private wins = new Map<OperatorId, number>();
  private tries = new Map<OperatorId, number>();
  private explore = 0.9;          // UCB's c — itself adapted, not frozen
  private lastAccept = 0;
  private t = 0;

  select(): OperatorId {
    this.t++;
    const ucb = (op: OperatorId) => {
      const n = this.tries.get(op) ?? 0;
      const mean = n ? (this.wins.get(op) ?? 0) / n : 0.5;
      return mean + this.explore * Math.sqrt(Math.log(this.t + 1) / (n + 1));
    };
    return [...OPS].sort((a, b) => ucb(b) - ucb(a))[0];
  }

  report(op: OperatorId, accepted: boolean) {
    this.tries.set(op, (this.tries.get(op) ?? 0) + 1);
    if (accepted) {
      this.wins.set(op, (this.wins.get(op) ?? 0) + 1);
      this.lastAccept = this.t;
      this.explore = Math.max(0.65, this.explore * 0.92);  // winning → exploit
    } else if (this.stagnant) {
      this.explore = Math.min(2.1, this.explore * 1.15);   // stuck → explore harder
    }
  }

  // Triggers archive crossover + retry-queue resurrection upstream.
  get stagnant(): boolean { return this.t - this.lastAccept > 6; }

  table() {
    return OPS.map((op) => ({ op, tries: this.tries.get(op) ?? 0, wins: this.wins.get(op) ?? 0 }));
  }
}`;

const LOOP = `// recur.ts — the kernel loop. train.py and program.md are untouched;
// RECUR wraps the existing agent instead of replacing it.
import { MemoryCore } from "./memory";
import { Verifier } from "./verifier";
import { MetaController } from "./bandit";
import { LineageArchive } from "./archive";
import { Governor } from "./governor";
import type { OperatorId } from "./types";

export async function recurNight(budgetGpuHours: number) {
  const mem = new MemoryCore();
  const meta = new MetaController();
  const archive = new LineageArchive();
  const verifier = new Verifier(sha256("prepare.py"));   // W-04: locked at boot
  const gov = new Governor(budgetGpuHours);              // W-07: the wallet

  while (gov.spend(5 / 60)) {                            // 5 min per experiment
    const op: OperatorId = meta.select();                // learned search policy
    const context = [
      "program.md", "train.py",
      ...mem.recall(hypothesisFor(op), embed, 6),        // W-01: memory in prompt
      ...mem.resurrect(archive.changed).map(whyItFailed),// W-06: second lives
    ];

    const diff = await propose(context, op);             // the agent's usual job
    const flags = verifier.tamperScan(diff);
    if (flags.length > 0) { gov.audit({ diff, flags }); continue; }

    const child = verifier.evaluate(sandbox(diff));      // 3 seeds · ro harness
    const accepted = verifier.gate(child, archive.bestSeeds());
    meta.report(op, accepted);                           // EVOLVE feeds PROPOSE

    const run = seal(diff, child, op, accepted);
    mem.record(run);                                     // nothing evaporates
    if (accepted) archive.admit(run); else mem.distill(run, summarize(run), embed);
    gov.audit(run);                                      // full ledger: kept AND lost
  }
  return { best: archive.best(), ledger: gov.ledger, lessons: mem.size };
}`;

const TABS: Tab[] = [
  { name: "types.ts", note: "shared vocabulary — verdicts, lineages, repro manifests", code: TYPES },
  { name: "memory.ts", note: "MemoryCore — episodic store, semantic lessons, retry queue", code: MEMORY },
  { name: "verifier.ts", note: "AdversarialVerifier — hash-locked harness, 3-seed gate, tamper scan", code: VERIFIER },
  { name: "bandit.ts", note: "MetaController — UCB1 over operator families, adaptive exploration", code: BANDIT },
  { name: "recur.ts", note: "the kernel loop — wraps the agent, touches neither train.py nor program.md", code: LOOP },
];

export default function CodePanel() {
  const [sel, setSel] = useState(0);
  const tab = TABS[sel];
  const lines = tab.code.split("\n").length;

  return (
    <section id="code" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="04"
          kicker="implementation"
          tone="text-teal"
          title={
            <>
              The kernel, <span className="text-teal">as code</span> —
              <br />
              not as a diagram.
            </>
          }
          sub="RECUR is a wrapper, not a fork: it intercepts the loop around the agent, so train.py and program.md stay exactly as Karpathy designed them. Five files. Every comment is pinned to the finding it closes."
        />

        <Reveal>
          <div className="panel overflow-hidden">
            <div className="flex flex-wrap items-stretch border-b hairline bg-deep/70">
              {TABS.map((t, i) => (
                <button
                  key={t.name}
                  onClick={() => setSel(i)}
                  className={`font-mono text-[12px] px-4 md:px-5 py-3.5 border-r hairline transition-colors duration-200 cursor-pointer ${
                    i === sel ? "text-teal bg-panel border-b-2 border-b-teal" : "text-fog hover:text-snow hover:bg-panel/50"
                  }`}
                >
                  {t.name}
                </button>
              ))}
              <div className="ml-auto hidden md:flex items-center pr-5 font-mono text-[10px] text-dim">
                {lines} lines · TypeScript
              </div>
            </div>
            <div className="px-5 md:px-6 py-3 border-b hairline bg-deep/40 font-mono text-[11px] text-dim">
              <span className="text-teal mr-2">▸</span>
              {tab.note}
            </div>
            <pre className="codebox p-5 md:p-7 overflow-x-auto scroll-slim max-h-[560px] overflow-y-auto">
              <code>
                <Highlight code={tab.code} />
              </code>
            </pre>
          </div>
        </Reveal>

        <Reveal delay={120} className="mt-6 grid sm:grid-cols-3 gap-px bg-line border hairline">
          {[
            { v: "0", l: "changes to train.py" },
            { v: "0", l: "changes to program.md" },
            { v: "8/8", l: "findings addressed" },
          ].map((s) => (
            <div key={s.l} className="bg-deep p-5 text-center">
              <div className="display text-3xl font-bold text-teal">{s.v}</div>
              <div className="font-mono text-[10px] text-dim tracking-[0.16em] uppercase mt-1.5">{s.l}</div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

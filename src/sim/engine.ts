/* ------------------------------------------------------------------ */
/*  RECUR sim engine — a miniature of the kernel, racing the baseline  */
/*  autoresearch loop head-to-head on identical (synthetic) terrain.   */
/* ------------------------------------------------------------------ */

export interface OperatorState {
  id: string;
  name: string;
  quality: number; // hidden ground truth
  wins: number;
  tries: number;
  score: number; // current UCB score (display)
}

export interface LogLine {
  epoch: number;
  text: string;
  kind: "keep" | "reset" | "block" | "meta" | "crossover" | "info";
}

export interface SimSnapshot {
  epoch: number;
  recurSeries: number[];
  baseSeries: number[];
  recurBest: number;
  baseBest: number;
  accepts: number;
  resets: number;
  blocks: number;
  lessons: number;
  explore: number; // meta-controller exploration coefficient
  ops: OperatorState[];
  log: LogLine[];
}

export const BASELINE_START = 0.9979; // the real program.md baseline

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const OPERATOR_SEEDS: { id: string; name: string; quality: number }[] = [
  { id: "arch", name: "architecture", quality: 1.25 },
  { id: "opt", name: "optimizer", quality: 0.95 },
  { id: "sched", name: "lr schedule", quality: 0.7 },
  { id: "batch", name: "batch / seq", quality: 0.55 },
  { id: "data", name: "data mix", quality: 0.85 },
];

export class RecurEngine {
  private rng: () => number;
  private epoch = 0;
  private recurBpb = BASELINE_START;
  private baseBpb = BASELINE_START;
  private recurSeries: number[] = [BASELINE_START];
  private baseSeries: number[] = [BASELINE_START];
  private accepts = 0;
  private resets = 0;
  private blocks = 0;
  private lessons = 0;
  private explore = 0.9;
  private lastAccept = 0;
  private stormLeft = 0;
  private ops: OperatorState[];
  private log: LogLine[] = [];

  constructor(seed = 1337) {
    this.rng = makeRng(seed);
    this.ops = OPERATOR_SEEDS.map((o) => ({ ...o, wins: 0, tries: 0, score: 1 }));
    this.pushLog(0, "recur kernel online · harness checksum ok · 3-seed verifier armed", "info");
    this.pushLog(0, "baseline loop online · single-run val_bpb · greedy keep/reset", "info");
  }

  private pushLog(epoch: number, text: string, kind: LogLine["kind"]) {
    this.log = [{ epoch, text, kind }, ...this.log].slice(0, 42);
  }

  injectStorm() {
    this.stormLeft = 10;
    this.pushLog(this.epoch, "noise storm injected — GPU nondeterminism ×3 for 10 epochs", "meta");
  }

  step(): SimSnapshot {
    this.epoch += 1;
    const e = this.epoch;
    const r = this.rng;
    const noisy = this.stormLeft > 0;
    if (noisy) this.stormLeft -= 1;
    const noiseMul = noisy ? 3 : 1;

    /* ---------- baseline: greedy hill-climb, single run ---------- */
    // empirical success rate of blind mutation on this loop ≈ 18%
    if (r() < 0.18) {
      const gain = (0.0038 / (1 + e / 22)) * (0.4 + r());
      this.baseBpb = Math.max(0.885, this.baseBpb - gain);
      this.pushLog(e, `base ▸ Δ-${gain.toFixed(4)} keep (single run, no seeds)`, "keep");
    } else {
      // revert — and the knowledge of why it failed evaporates
      this.pushLog(e, `base ▸ Δ+${(0.002 * r() * noiseMul).toFixed(4)} git reset --hard`, "reset");
    }

    /* ---------- RECUR ---------- */
    // 1. meta-controller: stagnation → explore more; acceptance → exploit
    const stagnant = e - this.lastAccept;
    if (stagnant > 6) {
      this.explore = Math.min(2.1, this.explore + 0.14);
      if (stagnant === 7) this.pushLog(e, `meta ▸ stagnation ${stagnant} epochs → exploration ε ${this.explore.toFixed(2)}`, "meta");
    } else {
      this.explore = Math.max(0.65, this.explore - 0.05);
    }

    // 2. UCB1 over operator families
    const totalTries = this.ops.reduce((a, o) => a + o.tries, 0) + 1;
    for (const o of this.ops) {
      const mean = o.tries ? o.wins / o.tries : 0.5;
      o.score = mean + this.explore * Math.sqrt(Math.log(totalTries) / (o.tries + 1));
    }
    const op = this.ops.reduce((a, b) => (b.score > a.score ? b : a));
    op.tries += 1;

    // 3. propose — success odds grow with semantic memory (compounding)
    const memoryBoost = Math.min(0.2, this.lessons * 0.0055);
    const p = Math.min(0.62, 0.1 + 0.24 * op.quality + memoryBoost);

    if (r() < p) {
      let gain = 0.0034 * op.quality * (0.4 + r());
      // 4. archive crossover when deep in stagnation
      if (stagnant > 5 && r() < 0.3) {
        gain *= 1.9;
        this.pushLog(e, `archive ▸ crossover of two Pareto lineages → amplified proposal`, "crossover");
      }
      // 5. adversarial verifier: 3 paired seeds + significance gate
      if (gain < 0.00045 * noiseMul && r() < 0.55) {
        this.blocks += 1;
        this.pushLog(e, `verifier ▸ rejected Δ${gain.toFixed(4)} — within seed noise (3-seed gate)`, "block");
      } else if (noisy && r() < 0.3) {
        this.blocks += 1;
        this.pushLog(e, `verifier ▸ rejected spurious storm-gain — harness checksum re-verified`, "block");
      } else {
        op.wins += 1;
        this.lastAccept = e;
        this.recurBpb = Math.max(0.878, this.recurBpb - gain);
        this.accepts += 1;
        this.pushLog(e, `recur ▸ [${op.name}] Δ-${gain.toFixed(4)} accepted · p<0.05 paired`, "keep");
      }
    } else {
      this.resets += 1;
      this.pushLog(e, `recur ▸ [${op.name}] no gain — failure context stored to retry-queue`, "reset");
    }

    // 6. distill lesson into semantic memory every epoch
    this.lessons += 1;

    this.recurSeries = [...this.recurSeries, this.recurBpb + (r() - 0.5) * 0.0006];
    this.baseSeries = [...this.baseSeries, this.baseBpb + (r() - 0.5) * 0.0009];

    return {
      epoch: e,
      recurSeries: this.recurSeries,
      baseSeries: this.baseSeries,
      recurBest: this.recurBpb,
      baseBest: this.baseBpb,
      accepts: this.accepts,
      resets: this.resets,
      blocks: this.blocks,
      lessons: this.lessons,
      explore: this.explore,
      ops: this.ops.map((o) => ({ ...o })),
      log: [...this.log],
    };
  }
}

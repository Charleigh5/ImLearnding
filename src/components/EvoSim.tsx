import { useEffect, useRef, useState } from "react";
import { Reveal, SectionHead } from "./Reveal";

/* ------------------------------------------------------------------ */
/*  Evolution sandbox: the same val-checkpoint loop, two governance    */
/*  regimes, one shared seed. Append-only = SkillRL today (union,      */
/*  dyn-priority injection, no measurement). Attributed = the patches  */
/*  (lift estimates, utility rerank, retirement).                      */
/* ------------------------------------------------------------------ */

interface Snap {
  epoch: number;
  srAppend: number[];
  srAttrib: number[];
  libAppend: number[];
  libAttrib: number[];
  retired: number;
  added: number;
  avgLift: number;
  log: { e: number; t: string; k: "add" | "retire" | "val" | "storm" | "info" }[];
}

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

class DuoSim {
  private r: () => number;
  private epoch = 0;
  private storm = 0;
  // shared skill universe, injected differently
  private skills: { id: string; q: number; exposure: number; wins: number; retired: boolean }[] = [];
  private nextId = 56;
  private srA = 0.58;
  private srB = 0.58;
  private added = 0;
  private retired = 0;
  private log: Snap["log"] = [
    { e: 0, t: "cold-start complete · library 55 skills (12 general / 43 task)", k: "info" },
    { e: 0, t: "val cadence 5 · δ=0.4 · top_k=6+5 · group G=8", k: "info" },
  ];

  constructor(seed: number) {
    this.r = makeRng(seed);
    for (let i = 0; i < 55; i++) {
      this.skills.push({ id: i < 12 ? `gen_${i + 1}` : `tsk_${i - 11}`, q: clamp(0.25 + this.r() * 0.6, 0.1, 0.9), exposure: 0, wins: 0, retired: false });
    }
  }

  injectStorm() {
    this.storm = 12;
    this.push(this.epoch, "environment shift injected — failure burst for 12 epochs", "storm");
  }

  private push(e: number, t: string, k: Snap["log"][0]["k"]) {
    this.log = [{ e, t, k }, ...this.log].slice(0, 40);
  }

  private baseSr(e: number) {
    return 0.58 + 0.26 * (1 - Math.exp(-e / 42));
  }

  private injectedQuality(rankedBest: boolean): number {
    const active = this.skills.filter((s) => !s.retired);
    const k = Math.min(11, active.length);
    const pool = rankedBest
      ? [...active].sort((a, b) => b.q - a.q).slice(0, k) // utility rerank
      : active.slice(-k); // dyn_-priority: newest 11
    return pool.reduce((a, s) => a + s.q, 0) / k;
  }

  private observe() {
    // ledger: every epoch, injected skills accrue exposure + noisy outcomes
    const active = this.skills.filter((s) => !s.retired);
    const k = Math.min(11, active.length);
    const ranked = [...active].sort((a, b) => b.q - a.q).slice(0, k);
    for (const s of ranked) {
      s.exposure += 1;
      s.wins += this.r() < clamp(this.srB + 0.3 * (s.q - 0.5), 0.05, 0.98) ? 1 : 0;
    }
  }

  private liftOf(s: (typeof this.skills)[0]): number {
    if (s.exposure < 20) return 0;
    return s.wins / s.exposure - this.srB; // vs policy baseline
  }

  step(): Snap {
    this.epoch += 1;
    const e = this.epoch;
    const stormPen = this.storm > 0 ? (this.storm -= 1) && 0.16 : 0;
    const base = this.baseSr(e) - stormPen;

    // ---- append-only regime (SkillRL as shipped) ----
    const uA = this.injectedQuality(false);
    const dilution = Math.max(0, this.skills.filter((s) => !s.retired).length - 45) / 45;
    this.srA = clamp(base + 0.3 * (uA - 0.55) - 0.1 * dilution + (this.r() - 0.5) * 0.02, 0.05, 0.97);

    // ---- attributed regime (patches applied) ----
    const uB = this.injectedQuality(true);
    this.srB = clamp(base + 0.34 * (uB - 0.55) + (this.r() - 0.5) * 0.02, 0.05, 0.97);
    this.observe();

    // ---- validation checkpoint every 5 epochs ----
    if (e % 5 === 0) {
      // both regimes mint skills from failures (union operator, as in Algorithm 1)
      const n = 1 + Math.floor(this.r() * 3);
      for (let i = 0; i < n; i++) {
        const golden = this.r() < 0.12;
        this.skills.push({
          id: `dyn_${String(this.nextId++).padStart(3, "0")}`,
          q: clamp((golden ? 0.62 : 0.28) + this.r() * 0.3, 0.1, 0.92),
          exposure: 0,
          wins: 0,
          retired: false,
        });
        this.added += 1;
      }
      this.push(e, `val ▸ minted ${n} dyn skills from failed trajectories`, "add");

      // attributed regime also retires (calls the unused remove_skill path)
      let ret = 0;
      for (const s of this.skills) {
        if (!s.retired && s.exposure >= 40 && this.liftOf(s) < -0.015) {
          s.retired = true;
          this.retired += 1;
          ret += 1;
          if (ret <= 2) this.push(e, `retire ▸ ${s.id} · lift ${this.liftOf(s).toFixed(3)} over ${s.exposure} eps`, "retire");
        }
      }
      if (ret > 2) this.push(e, `retire ▸ …and ${ret - 2} more cold-stored`, "retire");
      this.push(e, `val ▸ SR append ${this.srA.toFixed(3)} · attributed ${this.srB.toFixed(3)} · active ${this.skills.filter((s) => !s.retired).length}`, "val");
    }

    const activeCount = this.skills.filter((s) => !s.retired).length;
    const measured = this.skills.filter((s) => s.exposure >= 20);
    const avgLift = measured.length ? measured.reduce((a, s) => a + this.liftOf(s), 0) / measured.length : 0;

    return {
      epoch: e,
      srAppend: [...(this._srA ??= []), this.srA],
      srAttrib: [...(this._srB ??= []), this.srB],
      libAppend: [...(this._libA ??= []), this.skills.length],
      libAttrib: [...(this._libB ??= []), activeCount],
      retired: this.retired,
      added: this.added,
      avgLift,
      log: [...this.log],
    };
  }
  private _srA?: number[];
  private _srB?: number[];
  private _libA?: number[];
  private _libB?: number[];
}

const W = 640;
const H = 240;
const P = 36;

function toPts(series: number[], lo: number, hi: number): string {
  if (series.length < 2) return "";
  const y = (v: number) => P + ((hi - clamp(v, lo, hi)) / (hi - lo)) * (H - 2 * P);
  return series.map((v, i) => `${(P + (i / (series.length - 1)) * (W - 2 * P)).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
}

const LOG_TONE: Record<string, string> = {
  add: "text-gold",
  retire: "text-coral",
  val: "text-dim",
  storm: "text-coral",
  info: "text-dim",
};

export default function EvoSim() {
  const simRef = useRef<DuoSim | null>(null);
  const [snap, setSnap] = useState<Snap | null>(null);
  const [running, setRunning] = useState(false);
  const [tempo, setTempo] = useState(220);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!simRef.current) simRef.current = new DuoSim(20260218);
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const s = simRef.current?.step();
      if (!s) return;
      setSnap(s);
      if (s.epoch >= 150) {
        setRunning(false);
        setDone(true);
      }
    }, tempo);
    return () => clearInterval(id);
  }, [running, tempo]);

  const reset = () => {
    simRef.current = new DuoSim(Math.floor(Math.random() * 1e9));
    setSnap(null);
    setRunning(false);
    setDone(false);
  };

  const srGrid = [0.55, 0.65, 0.75, 0.85, 0.95];
  const libGrid = [60, 80, 100, 120, 140];
  const lastA = snap?.srAppend[snap.srAppend.length - 1];
  const lastB = snap?.srAttrib[snap.srAttrib.length - 1];

  return (
    <section id="evsim" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="05"
          kicker="live sandbox"
          tone="text-gold"
          title={
            <>
              Run both regimes on <span className="text-gold">one seed.</span>
            </>
          }
          sub="A miniature of the val-checkpoint loop from Algorithm 1: both regimes mint 1–3 dyn skills every 5 epochs exactly as SkillRL does. The only difference is governance — append-only (union, dyn-priority injection, no measurement) vs attributed (lift estimates, utility rerank, retirement via the unused remove_skill). Throw an environment shift at both and watch the library that can't forget."
        />

        <Reveal className="mb-6 flex flex-wrap items-center gap-3">
          <button onClick={() => setRunning((r) => !r)} disabled={done} className={`btn ${running ? "" : "btn-solid"} ${done ? "opacity-40 cursor-not-allowed" : ""}`}>
            {running ? "❚❚ pause" : done ? "run complete" : "▶ run 150 steps"}
          </button>
          <button onClick={reset} className="btn">↺ reseed</button>
          <button
            onClick={() => {
              simRef.current?.injectStorm();
              if (!running) setRunning(true);
            }}
            className="btn btn-gold"
            title="12 epochs of elevated failures"
          >
            ⚡ environment shift
          </button>
          <div className="flex items-center gap-3 ml-auto">
            <span className="font-mono text-[10px] text-dim tracking-widest uppercase">tempo</span>
            <input
              type="range"
              min={60}
              max={560}
              step={20}
              value={620 - tempo}
              onChange={(e) => setTempo(620 - Number(e.target.value))}
              className="accent-[#45e0a8] w-36"
              aria-label="simulation tempo"
            />
          </div>
        </Reveal>

        <div className="grid lg:grid-cols-12 gap-6">
          <Reveal dir="rv-l" className="lg:col-span-8">
            <div className="panel p-5 md:p-6">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                <div className="flex items-center gap-5 font-mono text-[11px]">
                  <span className="flex items-center gap-2 text-jade">
                    <span className="w-5 h-0.5 bg-jade inline-block" /> attributed (patches)
                  </span>
                  <span className="flex items-center gap-2 text-coral">
                    <span className="w-5 h-0.5 inline-block border-t-2 border-dashed border-coral" /> append-only (shipped)
                  </span>
                </div>
                <span className="font-mono text-[11px] text-fog">
                  step <span className="text-snow font-semibold">{snap?.epoch ?? 0}</span> / 150
                </span>
              </div>

              {/* success-rate chart */}
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
                {srGrid.map((g) => (
                  <g key={g}>
                    <line x1={P} x2={W - P} y1={P + ((0.98 - g) / 0.43) * (H - 2 * P)} y2={P + ((0.98 - g) / 0.43) * (H - 2 * P)} stroke="#1d3327" strokeWidth="1" strokeDasharray="3 5" />
                    <text x={P - 8} y={P + ((0.98 - g) / 0.43) * (H - 2 * P) + 3} textAnchor="end" fontSize="9" fill="#62806f" fontFamily="IBM Plex Mono">{g.toFixed(2)}</text>
                  </g>
                ))}
                <text x={W / 2} y={15} textAnchor="middle" fontSize="9" fill="#9db8ab" fontFamily="IBM Plex Mono" letterSpacing="1.5">
                  VALIDATION SUCCESS RATE
                </text>
                {snap && <polyline points={toPts(snap.srAppend, 0.55, 0.98)} fill="none" stroke="#ff7a5c" strokeWidth="1.6" strokeDasharray="5 4" opacity="0.85" />}
                {snap && <polyline points={toPts(snap.srAttrib, 0.55, 0.98)} fill="none" stroke="#45e0a8" strokeWidth="2.2" />}
              </svg>

              {/* library size chart */}
              <svg viewBox={`0 0 ${W} 130`} className="w-full h-auto mt-1">
                {libGrid.map((g) => (
                  <line key={g} x1={P} x2={W - P} y1={10 + ((150 - g) / 100) * 100} y2={10 + ((150 - g) / 100) * 100} stroke="#1d3327" strokeWidth="1" strokeDasharray="3 5" />
                ))}
                <text x={W / 2} y={126} textAnchor="middle" fontSize="9" fill="#9db8ab" fontFamily="IBM Plex Mono" letterSpacing="1.5">
                  LIBRARY SIZE — SOLID: ACTIVE (ATTRIBUTED) · DASHED: EVERYTHING KEPT (APPEND-ONLY)
                </text>
                {snap && <polyline points={snap.libAppend.map((v, i) => `${(P + (i / Math.max(1, snap.libAppend.length - 1)) * (W - 2 * P)).toFixed(1)},${(10 + ((150 - Math.min(150, v)) / 100) * 100).toFixed(1)}`).join(" ")} fill="none" stroke="#ff7a5c" strokeWidth="1.4" strokeDasharray="5 4" opacity="0.8" />}
                {snap && <polyline points={snap.libAttrib.map((v, i) => `${(P + (i / Math.max(1, snap.libAttrib.length - 1)) * (W - 2 * P)).toFixed(1)},${(10 + ((150 - Math.min(150, v)) / 100) * 100).toFixed(1)}`).join(" ")} fill="none" stroke="#e8b64c" strokeWidth="1.8" />}
              </svg>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-line border hairline mt-4">
                {[
                  { l: "sr · append", v: lastA ? lastA.toFixed(3) : "—", t: "text-coral" },
                  { l: "sr · attributed", v: lastB ? lastB.toFixed(3) : "—", t: "text-jade" },
                  { l: "skills minted", v: String(snap?.added ?? 0), t: "text-gold" },
                  { l: "skills retired", v: String(snap?.retired ?? 0), t: "text-coral" },
                ].map((s) => (
                  <div key={s.l} className="bg-deep p-4">
                    <div className={`display text-xl font-bold ${s.t}`}>{s.v}</div>
                    <div className="font-mono text-[9px] text-dim tracking-[0.14em] uppercase mt-1">{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal dir="rv-r" delay={100} className="lg:col-span-4">
            <div className="panel p-5 md:p-6 h-full flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <div className="kicker">val-checkpoint log</div>
                <span className="font-mono text-[10px] text-dim">avg lift {snap ? snap.avgLift.toFixed(3) : "0.000"}</span>
              </div>
              <div className="codebox text-[11px] space-y-1 overflow-y-auto scroll-slim flex-1 max-h-[430px] pr-1">
                {(snap?.log ?? []).map((l, i) => (
                  <div key={`${l.e}-${i}`} className={LOG_TONE[l.k]}>
                    <span className="text-dim">[{String(l.e).padStart(3, "0")}]</span> {l.t}
                  </div>
                ))}
                {!snap && <div className="text-dim">— library idle at 55 skills. press run. —</div>}
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={80} className="mt-8 border hairline bg-deep/50 p-5 flex flex-col md:flex-row gap-4 md:items-center">
          <span className="font-mono text-[11px] text-gold tracking-widest shrink-0">READING THE GAP ▸</span>
          <p className="text-fog text-sm leading-relaxed">
            Early on both regimes climb together — the union operator is genuinely useful when the library is small.
            The divergence is late-game: append-only keeps injecting the <em>newest</em> skills (dyn-priority), so a
            swelling library of unmeasured proposals dilutes the context and the curve flattens. The attributed regime
            retires dead weight and re-ranks by measured lift, so its library stays small and its injection quality
            stays high. During an environment shift, append-only mints panic skills into an already-bloated bank;
            attributed absorbs the same failures and prunes on the next checkpoint.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

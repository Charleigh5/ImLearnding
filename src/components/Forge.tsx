import { useEffect, useRef, useState } from "react";
import { BRIDGE, FDL_SNIPPET, FLODL, PLAYBOOK, PROOF_LAYERS, UNPROVABLE } from "../data/forge";
import { chainHash } from "../core/ledger";
import { useSIA } from "../core/SIAContext";
import { Highlight } from "../lib/highlight";
import { Reveal, SectionHead } from "./Reveal";

/* ---------------- deterministic mini-run ---------------- */

const STEPS = 40;
const PARENT = 0.16;
const CHAOS_AT = 27;

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function curve(seed: number, chaos: boolean): number[] {
  const r = mulberry(seed);
  const out: number[] = [];
  for (let i = 0; i < STEPS; i++) {
    let v = 0.95 * Math.exp(-i / 13) + 0.05 + (r() - 0.5) * 0.012;
    if (chaos && i === CHAOS_AT) v += 0.045; // nondeterminism injected mid-run
    out.push(v);
  }
  return out;
}

interface Verdict {
  ok: boolean;
  reason: string;
  finalLoss: number;
  replayOk: boolean;
  hashOk: boolean;
  liftOk: boolean;
}

interface Ckpt {
  step: number;
  hash: string;
}

function Chart({ series }: { series: number[] }) {
  const W = 640;
  const H = 210;
  const P = 34;
  const yOf = (v: number) => P + ((1.05 - Math.min(1.05, v)) / 1.05) * (H - 2 * P);
  const pts = series
    .map((v, i) => `${(P + (i / (STEPS - 1)) * (W - 2 * P)).toFixed(1)},${yOf(v).toFixed(1)}`)
    .join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
      {[0.2, 0.4, 0.6, 0.8, 1.0].map((g) => (
        <g key={g}>
          <line x1={P} x2={W - P} y1={yOf(g)} y2={yOf(g)} stroke="#1c3050" strokeWidth="1" strokeDasharray="3 5" />
          <text x={P - 8} y={yOf(g) + 3.5} textAnchor="end" fontSize="9.5" fill="#5c7492" fontFamily="IBM Plex Mono">
            {g.toFixed(1)}
          </text>
        </g>
      ))}
      {/* parent line */}
      <line x1={P} x2={W - P} y1={yOf(PARENT)} y2={yOf(PARENT)} stroke="#f2c14e" strokeWidth="1.2" strokeDasharray="6 5" />
      <text x={W - P} y={yOf(PARENT) - 6} textAnchor="end" fontSize="9.5" fill="#f2c14e" fontFamily="IBM Plex Mono">
        parent checkpoint · {PARENT.toFixed(4)}
      </text>
      <text x={W / 2} y={15} textAnchor="middle" fontSize="9.5" fill="#94a9c4" fontFamily="IBM Plex Mono" letterSpacing="2">
        TRAINING LOSS · SEEDED RUN · LOWER IS BETTER
      </text>
      {series.length > 1 && <polyline points={pts} fill="none" stroke="#ff8a4d" strokeWidth="2.2" style={{ filter: "drop-shadow(0 0 6px rgba(255,138,77,0.4))" }} />}
      {series.length > 0 && (
        <circle cx={P + ((series.length - 1) / (STEPS - 1)) * (W - 2 * P)} cy={yOf(series[series.length - 1])} r="4" fill="#ff8a4d" className="pulse-dot" />
      )}
    </svg>
  );
}

function ForgeConsole() {
  const { record } = useSIA();
  const [seed] = useState(20260825);
  const [n, setN] = useState(0);
  const [chaos, setChaos] = useState(false);
  const [running, setRunning] = useState(false);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [ckpts, setCkpts] = useState<Ckpt[]>([]);
  const liveRef = useRef<{ n: number; ckpts: Ckpt[] }>({ n: 0, ckpts: [] });

  const series = curve(seed, chaos).slice(0, n);
  const delta = Math.max(0, n - 1);
  const dNorms = [
    { l: "classifier", v: 0.028 + 0.05 * Math.exp(-delta / 9) },
    { l: "encoder.scan", v: 0.011 + 0.03 * Math.exp(-delta / 11) },
    { l: "encoder.read", v: 0.004 + 0.012 * Math.exp(-delta / 14) },
  ];

  const seal = (step: number, loss: number, prev: Ckpt[]) => {
    const prevHash = prev.length ? prev[prev.length - 1].hash : "genesis0";
    const hash = chainHash(prevHash, `ckpt:${step}:${loss.toFixed(6)}`);
    return [...prev, { step, hash }];
  };

  const finish = (finalN: number, finalCkpts: Ckpt[]) => {
    const actual = curve(seed, chaos);
    const replay = curve(seed, false);
    const replayOk = actual.every((v, i) => v === replay[i]);
    let hashOk = true;
    let prev = "genesis0";
    for (const c of finalCkpts) {
      if (chainHash(prev, `ckpt:${c.step}:${actual[c.step - 1].toFixed(6)}`) !== c.hash) hashOk = false;
      prev = c.hash;
    }
    const finalLoss = actual[STEPS - 1];
    const liftOk = finalLoss < PARENT;
    const ok = replayOk && hashOk && liftOk;
    const reason = !replayOk
      ? `replay mismatch — curve diverged from its seeded recipe (nondeterminism at step ${CHAOS_AT + 1})`
      : !hashOk
      ? "checkpoint chain broken — a sealed hash failed re-verification"
      : !liftOk
      ? `no lift — final loss ${finalLoss.toFixed(4)} did not beat parent ${PARENT.toFixed(4)}`
      : `proven on all four evidences — final loss ${finalLoss.toFixed(4)} < parent ${PARENT.toFixed(4)}`;
    const v: Verdict = { ok, reason, finalLoss, replayOk, hashOk, liftOk };
    setVerdict(v);
    record("verdict", "forge:run", {
      detail: JSON.stringify({ seed, chaos, finalLoss: +finalLoss.toFixed(6), replayOk, hashOk, liftOk, verdict: ok ? "prove" : "reject" }),
    });
  };

  const advance = () => {
    const cur = liveRef.current;
    if (cur.n >= STEPS) return;
    const next = cur.n + 1;
    const loss = curve(seed, chaos)[next - 1];
    const nextCkpts = next % 10 === 0 ? seal(next, loss, cur.ckpts) : cur.ckpts;
    liveRef.current = { n: next, ckpts: nextCkpts };
    setN(next);
    setCkpts(nextCkpts);
    if (next >= STEPS) {
      setRunning(false);
      finish(next, nextCkpts);
    }
  };

  useEffect(() => {
    if (!running) return;
    const id = setInterval(advance, 80);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, chaos]);

  const reset = () => {
    liveRef.current = { n: 0, ckpts: [] };
    setN(0);
    setCkpts([]);
    setVerdict(null);
    setRunning(false);
  };

  return (
    <div className="panel p-5 md:p-7 h-full flex flex-col">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
        <div className="kicker text-heat">forge console — deterministic run, seed {seed}</div>
        <label className="flex items-center gap-2 font-mono text-[10.5px] text-fog cursor-pointer select-none">
          <input type="checkbox" checked={chaos} onChange={(e) => { setChaos(e.target.checked); reset(); }} className="accent-[#ff8a4d]" />
          inject nondeterminism
        </label>
      </div>

      <Chart series={series} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-line border hairline mt-3">
        <div className="bg-deep p-3">
          <div className="display text-xl text-heat">{n}<span className="text-dim text-sm">/{STEPS}</span></div>
          <div className="font-mono text-[9px] text-dim tracking-[0.14em] uppercase mt-1">step</div>
        </div>
        <div className="bg-deep p-3">
          <div className="display text-xl text-paper">{n ? series[n - 1].toFixed(4) : "—"}</div>
          <div className="font-mono text-[9px] text-dim tracking-[0.14em] uppercase mt-1">loss</div>
        </div>
        <div className="bg-deep p-3">
          <div className="display text-xl text-paper">{ckpts.length}</div>
          <div className="font-mono text-[9px] text-dim tracking-[0.14em] uppercase mt-1">sealed ckpts</div>
        </div>
        <div className="bg-deep p-3">
          <div className={`display text-xl ${verdict ? (verdict.ok ? "text-jade" : "text-stamp") : "text-dim"}`}>
            {verdict ? (verdict.ok ? "PROVE" : "REJECT") : "—"}
          </div>
          <div className="font-mono text-[9px] text-dim tracking-[0.14em] uppercase mt-1">eval gate</div>
        </div>
      </div>

      {/* Δ-norm bars */}
      <div className="mt-4 space-y-2">
        {dNorms.map((d) => (
          <div key={d.l} className="flex items-center gap-3">
            <span className="font-mono text-[10px] text-fog w-28 shrink-0">{d.l}</span>
            <div className="h-1.5 flex-1 bg-line overflow-hidden">
              <div className="h-full bg-heat/80 transition-all duration-300" style={{ width: `${Math.min(100, (d.v / 0.09) * 100)}%` }} />
            </div>
            <span className="font-mono text-[10px] text-dim w-14 text-right shrink-0">‖Δ‖ {d.v.toFixed(4)}</span>
          </div>
        ))}
      </div>

      {/* checkpoint chain */}
      <div className="mt-4 flex flex-wrap gap-2">
        {ckpts.map((c, i) => (
          <span key={c.step} className="font-mono text-[10px] border border-heat/40 bg-heat/5 text-heat px-2 py-1">
            ckpt-{String(c.step).padStart(2, "0")} …{c.hash.slice(0, 6)}
            {i > 0 && <span className="text-dim ml-1.5">← {ckpts[i - 1].hash.slice(0, 6)}</span>}
          </span>
        ))}
        {ckpts.length === 0 && <span className="font-mono text-[10px] text-dim">checkpoints seal every 10 steps — hashes chain like ledger events</span>}
      </div>

      {/* verdict */}
      {verdict && (
        <div className={`mt-4 border p-4 stamp-in ${verdict.ok ? "border-jade/50 bg-jade/5" : "border-stamp/50 bg-stamp/5"}`}>
          <div className={`font-mono text-[11px] tracking-[0.22em] uppercase ${verdict.ok ? "text-jade" : "text-stamp"}`}>
            {verdict.ok ? "⊢ proven — promote to eval gate" : "✕ rejected — weights never leave the forge"}
          </div>
          <p className="font-mono text-[11px] text-fog mt-2 leading-relaxed">{verdict.reason}</p>
          <div className="flex gap-4 mt-3 font-mono text-[10px]">
            <span className={verdict.replayOk ? "text-jade" : "text-stamp"}>replay {verdict.replayOk ? "✓" : "✗"}</span>
            <span className={verdict.hashOk ? "text-jade" : "text-stamp"}>hash chain {verdict.hashOk ? "✓" : "✗"}</span>
            <span className={verdict.liftOk ? "text-jade" : "text-stamp"}>lift vs parent {verdict.liftOk ? "✓" : "✗"}</span>
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <button onClick={() => setRunning(true)} disabled={running || n >= STEPS} className={`btn ${!running && n < STEPS ? "btn-solid" : ""} ${n >= STEPS ? "opacity-40 cursor-not-allowed" : ""}`}>
          ▶ run forge
        </button>
        <button onClick={advance} disabled={running || n >= STEPS} className="btn">⏭ step</button>
        <button onClick={reset} className="btn">⟲ reset</button>
        <span className="font-mono text-[10px] text-dim self-center ml-auto hidden md:inline">verdicts append to the live ledger — sheet 04</span>
      </div>
    </div>
  );
}

/* ---------------- the sheet ---------------- */

export default function Forge() {
  return (
    <section id="forge" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          sheet="07"
          kicker="the forge — L−1 bridge"
          tone="text-heat"
          title={
            <>
              The floor gets a <span className="text-heat">bridge</span>:
              <br />
              provable local training, by way of flodl.
            </>
          }
          sub="Deep dive on flodl-labs/flodl — a Rust-native, libtorch-bound training framework whose design axis is verification, not convenience. It does not make this browser deployment trainable; it draws the bridge by which a local companion process could host L−1 — weights, fine-tuning, post-training — while the anchor never moves."
        />

        {/* repo as found */}
        <Reveal>
          <div className="panel p-6 md:p-8 relative">
            <div className="absolute top-6 right-6 hidden sm:block">
              <span className="stamp stamp-gold text-[11px]" style={{ color: "#ff8a4d", borderColor: "#ff8a4d" }}>real chassis</span>
            </div>
            <div className="kicker text-heat mb-3">{FLODL.verdict}</div>
            <p className="text-fog max-w-3xl leading-relaxed text-[14.5px]">{FLODL.what}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-line border hairline mt-6 font-mono text-[10px]">
              {FLODL.facts.map((f) => (
                <div key={f.l} className="bg-deep px-3 py-2.5">
                  <div className="text-dim tracking-[0.18em] uppercase text-[9px]">{f.l}</div>
                  <div className="mt-1 text-paper">{f.v}</div>
                </div>
              ))}
            </div>
            <p className="font-mono text-[10.5px] text-dim mt-4 leading-relaxed">
              <span className="text-heat">name-collision note ▸</span> {FLODL.nameCollision}
            </p>
          </div>
        </Reveal>

        {/* console + proof stack */}
        <div className="grid lg:grid-cols-12 gap-6 mt-6">
          <Reveal dir="rv-l" className="lg:col-span-7">
            <ForgeConsole />
          </Reveal>
          <div className="lg:col-span-5 flex flex-col gap-4">
            {PROOF_LAYERS.map((p, i) => (
              <Reveal dir="rv-r" key={p.p} delay={i * 70}>
                <div className="panel p-5 group hover:border-line2 transition-colors duration-300">
                  <div className="flex items-center gap-3">
                    <span className={`display text-xl ${p.tone}`}>{p.p}</span>
                    <h3 className="display text-[14.5px] text-paper leading-snug">{p.name}</h3>
                  </div>
                  <p className="text-fog text-[12.5px] leading-relaxed mt-2.5">{p.evidence}</p>
                  <div className={`h-0.5 ${p.bar} mt-3 opacity-40 group-hover:opacity-100 transition-opacity duration-300`} />
                  <p className="font-mono text-[10.5px] text-dim mt-2.5 leading-relaxed">{p.why}</p>
                </div>
              </Reveal>
            ))}
            <Reveal dir="rv-r" delay={380}>
              <div className="border border-gold/30 bg-gold/5 p-4">
                <p className="font-mono text-[10.5px] text-gold/90 leading-relaxed">{UNPROVABLE}</p>
              </div>
            </Reveal>
          </div>
        </div>

        {/* playbook + snippet */}
        <div className="mt-20">
          <Reveal>
            <div className="flex items-center gap-4 mb-8">
              <div className="kicker text-heat">the weight-manipulation playbook — five gated moves</div>
              <div className="flex-1 h-px bg-line" />
              <span className="font-mono text-[10px] text-dim">each move is an envelope constraint, not a suggestion</span>
            </div>
          </Reveal>
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-px bg-line border hairline">
              {PLAYBOOK.map((p, i) => (
                <Reveal key={p.step} delay={i * 60} className={`h-full ${i === 4 ? "sm:col-span-2" : ""}`}>
                  <div className="bg-panel p-5 h-full group hover:bg-raise transition-colors duration-300 relative">
                    <div className="flex items-baseline justify-between">
                      <span className="display text-2xl text-heat">{p.step}</span>
                      <span className="font-mono text-[9.5px] text-dim">{p.sys}</span>
                    </div>
                    <h3 className="display text-[14.5px] text-paper mt-2 leading-snug">{p.name}</h3>
                    <p className="text-fog text-[12.5px] leading-relaxed mt-2">{p.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal dir="rv-r" delay={120} className="lg:col-span-5">
              <div className="panel overflow-hidden h-full flex flex-col">
                <div className="px-5 py-3 border-b hairline bg-deep/70 flex items-center justify-between">
                  <span className="font-mono text-[11px] text-heat">phased fine-tune — flodl API, as documented</span>
                  <span className="font-mono text-[9.5px] text-dim">rust</span>
                </div>
                <pre className="codebox p-5 overflow-x-auto scroll-slim flex-1">
                  <code>
                    <Highlight code={FDL_SNIPPET} />
                  </code>
                </pre>
              </div>
            </Reveal>
          </div>
        </div>

        {/* the bridge */}
        <div className="mt-20">
          <Reveal>
            <div className="flex items-center gap-4 mb-8">
              <div className="kicker">the bridge — two processes, one contract</div>
              <div className="flex-1 h-px bg-line" />
              <span className="font-mono text-[10px] text-dim">fig. 07</span>
            </div>
          </Reveal>
          <div className="grid md:grid-cols-2 gap-6 relative">
            <Reveal dir="rv-l">
              <div className={`panel p-6 md:p-7 h-full border-t-2 ${BRIDGE.left.border}`}>
                <div className={`kicker ${BRIDGE.left.tone} mb-4`}>{BRIDGE.left.title}</div>
                <ul className="space-y-3">
                  {BRIDGE.left.items.map((it) => (
                    <li key={it} className="flex items-start gap-3">
                      <span className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${BRIDGE.left.tone === "text-cyan" ? "bg-cyan" : "bg-heat"}`} />
                      <span className="text-fog text-[13.5px] leading-relaxed">{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal dir="rv-r" delay={100}>
              <div className={`panel p-6 md:p-7 h-full border-t-2 ${BRIDGE.right.border}`}>
                <div className={`kicker ${BRIDGE.right.tone} mb-4`}>{BRIDGE.right.title}</div>
                <ul className="space-y-3">
                  {BRIDGE.right.items.map((it) => (
                    <li key={it} className="flex items-start gap-3">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-heat shrink-0" />
                      <span className="text-fog text-[13.5px] leading-relaxed">{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
              <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden>
                <circle cx="28" cy="28" r="27" fill="#0b1626" stroke="#2a4368" />
                <path d="M14 24h22M14 32h22" stroke="#ff8a4d" strokeWidth="1.6" className="dashflow" />
                <path d="M32 19l6 5-6 5M24 27l-6 5 6 5" stroke="#7fd9ea" strokeWidth="1.6" fill="none" />
              </svg>
            </div>
          </div>
          <Reveal delay={140} className="mt-6">
            <div className="border hairline bg-deep/50 p-5 flex flex-col md:flex-row gap-4 md:items-center">
              <span className="font-mono text-[11px] text-gold tracking-widest shrink-0">GN-05 ▸</span>
              <p className="text-fog text-sm leading-relaxed">{BRIDGE.law}</p>
            </div>
          </Reveal>
        </div>

        {/* limits */}
        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FLODL.limits.map((l, i) => (
            <Reveal key={l.l} delay={i * 70}>
              <div className="panel p-5 h-full border-l-2 border-l-stamp/60">
                <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-stamp">{l.l}</div>
                <p className="text-fog text-[12.5px] leading-relaxed mt-2.5">{l.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

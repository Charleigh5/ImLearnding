import { useEffect, useRef, useState } from "react";
import { BASELINE_START, RecurEngine, type SimSnapshot } from "../sim/engine";
import { Reveal, SectionHead } from "./Reveal";

const W = 640;
const H = 250;
const P = 36;
const LO = 0.872;
const HI = 1.005;

const clamp = (v: number) => Math.min(HI, Math.max(LO, v));
const yOf = (v: number) => P + ((HI - clamp(v)) / (HI - LO)) * (H - 2 * P);

function toPoints(series: number[]): string {
  if (series.length < 2) return "";
  return series
    .map((v, i) => `${(P + (i / (series.length - 1)) * (W - 2 * P)).toFixed(1)},${yOf(v).toFixed(1)}`)
    .join(" ");
}

function Chart({ snap }: { snap: SimSnapshot | null }) {
  const recur = snap?.recurSeries ?? [BASELINE_START, BASELINE_START];
  const base = snap?.baseSeries ?? [BASELINE_START, BASELINE_START];
  const gridVals = [0.88, 0.9, 0.92, 0.94, 0.96, 0.98, 1.0];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
      {gridVals.map((g) => (
        <g key={g}>
          <line x1={P} x2={W - P} y1={yOf(g)} y2={yOf(g)} stroke="#1d2b44" strokeWidth="1" strokeDasharray={g === 1.0 ? "" : "3 5"} />
          <text x={P - 8} y={yOf(g) + 3.5} textAnchor="end" fontSize="9.5" fill="#5d7298" fontFamily="IBM Plex Mono">
            {g.toFixed(2)}
          </text>
        </g>
      ))}
      <text x={W / 2} y={16} textAnchor="middle" fontSize="9.5" fill="#8ba1c4" fontFamily="IBM Plex Mono" letterSpacing="2">
        VAL_BPB · LOWER IS BETTER · 1 EPOCH = 1 EXPERIMENT (5 MIN)
      </text>
      {/* baseline loop */}
      <polyline points={toPoints(base)} fill="none" stroke="#ff5d8f" strokeWidth="1.6" strokeDasharray="5 4" opacity="0.85" />
      {/* RECUR */}
      <polyline points={toPoints(recur)} fill="none" stroke="#2fd6c3" strokeWidth="2.2" className="chart-line" />
      {/* live heads */}
      {base.length > 1 && (
        <circle cx={W - P} cy={yOf(base[base.length - 1])} r="3.5" fill="#ff5d8f" className="pulse-dot" />
      )}
      {recur.length > 1 && (
        <circle cx={W - P} cy={yOf(recur.length ? recur[recur.length - 1] : HI)} r="4" fill="#2fd6c3" className="pulse-dot" />
      )}
    </svg>
  );
}

const LOG_TONE: Record<string, string> = {
  keep: "text-teal",
  reset: "text-rose/80",
  block: "text-amber",
  meta: "text-cobalt",
  crossover: "text-amber",
  info: "text-dim",
};

function Stat({ l, v, tone = "text-snow" }: { l: string; v: string; tone?: string }) {
  return (
    <div className="bg-deep p-4">
      <div className={`display text-xl md:text-2xl font-bold ${tone}`}>{v}</div>
      <div className="font-mono text-[9px] text-dim tracking-[0.15em] uppercase mt-1">{l}</div>
    </div>
  );
}

export default function Simulation() {
  const engineRef = useRef<RecurEngine | null>(null);
  const [snap, setSnap] = useState<SimSnapshot | null>(null);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(240);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!engineRef.current) engineRef.current = new RecurEngine(20260306);
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const e = engineRef.current;
      if (!e) return;
      const s = e.step();
      setSnap(s);
      if (s.epoch >= 120) {
        setRunning(false);
        setDone(true);
      }
    }, speed);
    return () => clearInterval(id);
  }, [running, speed]);

  const reset = () => {
    engineRef.current = new RecurEngine(Math.floor(Math.random() * 1e9));
    setSnap(null);
    setRunning(false);
    setDone(false);
  };

  const delta = snap ? BASELINE_START - snap.recurBest : 0;
  const baseDelta = snap ? BASELINE_START - snap.baseBest : 0;
  const maxScore = snap ? Math.max(...snap.ops.map((o) => o.score), 0.01) : 1;

  return (
    <section id="sim" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="05"
          kicker="live simulation"
          tone="text-teal"
          title={
            <>
              Race night one: <span className="text-rose">baseline loop</span>
              <br />
              vs <span className="text-teal">the RECUR kernel.</span>
            </>
          }
          sub="A miniature of both systems on identical synthetic terrain, starting at the real baseline — val_bpb 0.997900. Same 18% blind-mutation odds, same diminishing returns. The only difference is the organs: memory, verifier, archive, bandit. Run it, and throw a noise storm at both."
        />

        {/* controls */}
        <Reveal className="mb-6 flex flex-wrap items-center gap-3">
          <button onClick={() => setRunning((r) => !r)} disabled={done} className={`btn ${running ? "" : "btn-solid"} ${done ? "opacity-40 cursor-not-allowed" : ""}`}>
            {running ? "❚❚ pause" : done ? "run complete" : "▶ run overnight"}
          </button>
          <button onClick={reset} className="btn">↺ reset</button>
          <button
            onClick={() => {
              engineRef.current?.injectStorm();
              if (!running) setRunning(true);
            }}
            className="btn"
            title="triples GPU nondeterminism for 10 epochs"
          >
            ⚡ inject noise storm
          </button>
          <div className="flex items-center gap-3 ml-auto">
            <span className="font-mono text-[10px] text-dim tracking-widest uppercase">tempo</span>
            <input
              type="range"
              min={60}
              max={600}
              step={20}
              value={660 - speed}
              onChange={(e) => setSpeed(660 - Number(e.target.value))}
              className="accent-[#2fd6c3] w-36"
              aria-label="simulation speed"
            />
          </div>
        </Reveal>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* chart + stats */}
          <Reveal dir="rv-l" className="lg:col-span-8">
            <div className="panel p-5 md:p-6">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                <div className="flex items-center gap-5 font-mono text-[11px]">
                  <span className="flex items-center gap-2 text-teal">
                    <span className="w-5 h-0.5 bg-teal inline-block" /> RECUR kernel
                  </span>
                  <span className="flex items-center gap-2 text-rose">
                    <span className="w-5 h-0.5 inline-block border-t-2 border-dashed border-rose" /> baseline keep/reset
                  </span>
                </div>
                <span className="font-mono text-[11px] text-fog">
                  epoch <span className="text-snow font-semibold">{snap?.epoch ?? 0}</span> / 120
                </span>
              </div>
              <Chart snap={snap} />
              <div className="grid grid-cols-3 md:grid-cols-6 gap-px bg-line border hairline mt-4">
                <Stat l="epoch" v={String(snap?.epoch ?? 0)} />
                <Stat l="recur best" v={snap ? snap.recurBest.toFixed(4) : "0.9979"} tone="text-teal" />
                <Stat l="recur Δ" v={snap ? `−${delta.toFixed(4)}` : "—"} tone="text-teal" />
                <Stat l="base best" v={snap ? snap.baseBest.toFixed(4) : "0.9979"} tone="text-rose" />
                <Stat l="base Δ" v={snap ? `−${baseDelta.toFixed(4)}` : "—"} tone="text-rose" />
                <Stat l="verifier blocks" v={String(snap?.blocks ?? 0)} tone="text-amber" />
              </div>
            </div>
          </Reveal>

          {/* bandit + log */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <Reveal dir="rv-r" delay={80}>
              <div className="panel p-5 md:p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="kicker">operator bandit — UCB scores</div>
                  <span className="font-mono text-[10px] text-cobalt">ε {snap ? snap.explore.toFixed(2) : "0.90"}</span>
                </div>
                <div className="space-y-3">
                  {(snap?.ops ?? []).map((o) => (
                    <div key={o.id}>
                      <div className="flex justify-between font-mono text-[10.5px] mb-1">
                        <span className="text-fog">{o.name}</span>
                        <span className="text-dim">
                          {o.wins}/{o.tries} wins
                        </span>
                      </div>
                      <div className="h-1.5 bg-line overflow-hidden">
                        <div
                          className="h-full bg-cobalt transition-all duration-500"
                          style={{ width: `${Math.min(100, (o.score / maxScore) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  {!snap && <p className="font-mono text-[11px] text-dim leading-relaxed">press run — the bandit starts uniform and migrates toward winning families.</p>}
                </div>
                <div className="mt-4 border-t hairline pt-3 flex justify-between font-mono text-[10.5px] text-dim">
                  <span>lessons in memory: <span className="text-amber">{snap?.lessons ?? 0}</span></span>
                  <span>accepts: <span className="text-teal">{snap?.accepts ?? 0}</span> · resets: <span className="text-rose">{snap?.resets ?? 0}</span></span>
                </div>
              </div>
            </Reveal>

            <Reveal dir="rv-r" delay={160} className="flex-1">
              <div className="panel p-5 md:p-6 h-full flex flex-col">
                <div className="kicker mb-3">overnight log — newest first</div>
                <div className="codebox text-[11px] space-y-1 overflow-y-auto scroll-slim max-h-64 flex-1 pr-1">
                  {(snap?.log ?? []).map((l, i) => (
                    <div key={`${l.epoch}-${i}`} className={LOG_TONE[l.kind]}>
                      <span className="text-dim">[{String(l.epoch).padStart(3, "0")}]</span> {l.text}
                    </div>
                  ))}
                  {!snap && <div className="text-dim">— idle. the GPUs are cold. —</div>}
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <Reveal delay={100} className="mt-8 border hairline bg-deep/50 p-5 flex flex-col md:flex-row gap-4 md:items-center">
          <span className="font-mono text-[11px] text-amber tracking-widest shrink-0">READING THE RACE ▸</span>
          <p className="text-fog text-sm leading-relaxed">
            The baseline climbs fast early — greedy always does — then flattens into a random walk of 18%-odds
            coin flips. RECUR starts slower (the verifier throws away lucky noise the baseline happily keeps), then
            compounds: memory lifts success odds, the bandit abandons losing operator families, and the archive
            breeds through stagnation. During a noise storm, watch the verifier block false gains the baseline
            silently accepts. That divergence is the entire thesis of this audit.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

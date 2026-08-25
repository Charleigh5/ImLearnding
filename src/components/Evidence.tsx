import { useEffect, useRef, useState } from "react";
import { ABLATIONS, ALFWORLD_BARS, GROWTH } from "../data/skillrl";
import { Reveal, SectionHead } from "./Reveal";

const BAR_TONE: Record<string, string> = {
  jade: "bg-jade",
  gold: "bg-gold",
  sage: "bg-sage/60",
  coral: "bg-coral/70",
};

function GrowthCurve() {
  const [t, setT] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          const t0 = performance.now();
          const tick = (now: number) => {
            const p = Math.min(1, (now - t0) / 2200);
            setT(1 - Math.pow(1 - p, 3));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.35 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const W = 420;
  const H = 180;
  const P = 30;
  const yOf = (v: number) => H - P - (v / 110) * (H - 2 * P);
  const xOf = (s: number) => P + (s / 150) * (W - 2 * P);

  // total: 55 -> 100 with validation-step staircase; task skills drive it
  const totalPts: string[] = [];
  const taskPts: string[] = [];
  for (let s = 0; s <= 150; s += 5) {
    const prog = s / 150;
    const total = 55 + 45 * Math.pow(prog, 0.9) * t;
    const task = 43 + 37 * Math.pow(prog, 0.95) * t;
    totalPts.push(`${xOf(s).toFixed(1)},${yOf(total).toFixed(1)}`);
    taskPts.push(`${xOf(s).toFixed(1)},${yOf(task).toFixed(1)}`);
  }
  const curTotal = Math.round(55 + 45 * t);
  const curTask = Math.round(43 + 37 * t);

  return (
    <div ref={ref} className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
        {[0, 25, 50, 75, 100].map((g) => (
          <g key={g}>
            <line x1={P} x2={W - P} y1={yOf(g)} y2={yOf(g)} stroke="#1d3327" strokeWidth="1" strokeDasharray="3 5" />
            <text x={P - 7} y={yOf(g) + 3} textAnchor="end" fontSize="8.5" fill="#62806f" fontFamily="IBM Plex Mono">
              {g}
            </text>
          </g>
        ))}
        <text x={W / 2} y={14} textAnchor="middle" fontSize="8.5" fill="#9db8ab" fontFamily="IBM Plex Mono" letterSpacing="1.5">
          LIBRARY SIZE · RL STEP 0 → 150 · UPDATE EVERY 5 VAL STEPS
        </text>
        <polyline points={taskPts.join(" ")} fill="none" stroke="#e8b64c" strokeWidth="1.6" strokeDasharray="5 4" opacity="0.85" />
        <polyline points={totalPts.join(" ")} fill="none" stroke="#45e0a8" strokeWidth="2.2" />
        <circle cx={xOf(150)} cy={yOf(55 + 45 * t)} r="3.5" fill="#45e0a8" className="pulse-dot" />
      </svg>
      <div className="flex items-center justify-between mt-2">
        <div className="flex gap-4 font-mono text-[10px]">
          <span className="text-jade">— total {curTotal}</span>
          <span className="text-gold">- - task-specific {curTask}</span>
        </div>
        <span className="font-mono text-[10px] text-dim">general: 12 → 20 · Fig. 3</span>
      </div>
    </div>
  );
}

export default function Evidence() {
  return (
    <section id="evidence" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="02"
          kicker="what holds up"
          tone="text-jade"
          title={
            <>
              Give credit where it's <span className="text-jade">earned.</span>
            </>
          }
          sub="An audit that only attacks is theater. SkillRL's core claim — abstraction beats memorization, and a co-evolving library beats a static one — is backed by the strongest numbers in its field. These are the paper's own tables."
        />

        <div className="grid lg:grid-cols-12 gap-8">
          {/* ALFWorld bars */}
          <Reveal dir="rv-l" className="lg:col-span-7">
            <div className="panel p-6 md:p-8 h-full">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="kicker">ALFWorld overall success % — Table 1</div>
                  <div className="display font-semibold text-xl mt-1">a 7B model past the frontier</div>
                </div>
                <span className="font-mono text-[10px] text-dim">fig. 02</span>
              </div>
              <div className="space-y-2.5">
                {ALFWORLD_BARS.map((b) => (
                  <div key={b.name} className="group">
                    <div className="flex justify-between font-mono text-[10.5px] mb-1">
                      <span className={b.hi ? "text-jade font-semibold" : "text-fog"}>{b.name}</span>
                      <span className={b.hi ? "text-jade" : "text-dim"}>{b.v.toFixed(1)}</span>
                    </div>
                    <div className="h-[7px] bg-deep border hairline overflow-hidden">
                      <div className={`bar-anim h-full ${BAR_TONE[b.tone]}`} style={{ width: `${(b.v / 100) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="font-mono text-[10.5px] text-dim mt-5 leading-relaxed">
                // +12.3 pts over its own GRPO substrate — the gain is the skill mechanism, not the optimizer.
                <br />// the 7B student beats GPT-4o by 41.9 and Gemini-2.5-Pro by 29.6 points.
              </p>
            </div>
          </Reveal>

          {/* growth + ablation */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            <Reveal dir="rv-r" delay={80}>
              <div className="panel p-6">
                <div className="kicker mb-4">skill library growth — Fig. 3</div>
                <GrowthCurve />
                <p className="font-mono text-[10.5px] text-dim mt-4 leading-relaxed">
                  // monotone by construction. growth is the only thing the loop can do;
                  <br />// nothing in it can shrink, merge, or prune.
                </p>
              </div>
            </Reveal>

            <Reveal dir="rv-r" delay={160} className="flex-1">
              <div className="panel p-6 h-full">
                <div className="kicker mb-4">ablations — Table 3 (avg SR %)</div>
                <div className="space-y-2">
                  {ABLATIONS.map((a, i) => (
                    <div
                      key={a.name}
                      className={`grid grid-cols-12 gap-2 items-center px-3 py-2.5 border transition-colors duration-200 ${
                        i === 0 ? "border-jade/40 bg-jade/5" : "border-line bg-deep/40 hover:border-line2"
                      }`}
                    >
                      <span className={`col-span-6 text-[12px] ${i === 0 ? "text-jade font-medium" : "text-fog"}`}>{a.name}</span>
                      <span className="col-span-2 font-mono text-[11.5px] text-snow text-right">{a.alf.toFixed(1)}</span>
                      <span className="col-span-2 font-mono text-[11.5px] text-fog text-right">{a.web.toFixed(1)}</span>
                      <span className="col-span-2 font-mono text-[10px] text-coral text-right">{a.delta}</span>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-12 gap-2 px-3 mt-2 font-mono text-[9px] text-dim tracking-widest uppercase">
                  <span className="col-span-6">variant</span>
                  <span className="col-span-2 text-right">alf</span>
                  <span className="col-span-2 text-right">web</span>
                  <span className="col-span-2 text-right">Δ</span>
                </div>
                <p className="font-mono text-[10.5px] text-dim mt-4 leading-relaxed">
                  // read the last line twice: evolution is worth only 5.5 pts —
                  <br />// the cheapest component, and the one this audit rebuilds.
                </p>
              </div>
            </Reveal>
          </div>
        </div>

        {/* compression strip */}
        <Reveal delay={100} className="mt-8 grid md:grid-cols-3 gap-px bg-line border hairline">
          {[
            { v: "~1,450 → <1,300", l: "avg prompt tokens", d: "10.3% leaner than raw-memory baseline at higher success (Fig. 4)" },
            { v: "80% in 60 steps", l: "convergence", d: "SkillRL reaches 80% SR 30 steps before the no-evolution variant (Fig. 5)" },
            { v: "73.8 vs 54.4", l: "Bamboogle OOD", d: "largest search-QA margin over EvolveR — skills transfer out-of-domain (Table 2)" },
          ].map((s) => (
            <div key={s.l} className="bg-deep p-5">
              <div className="display text-2xl font-bold text-gold">{s.v}</div>
              <div className="font-mono text-[10px] text-fog tracking-[0.14em] uppercase mt-1.5">{s.l}</div>
              <p className="text-[12.5px] text-dim leading-relaxed mt-2">{s.d}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

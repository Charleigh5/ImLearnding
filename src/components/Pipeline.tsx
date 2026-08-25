import { useState } from "react";
import { PIPELINE, RETRIEVAL_MODES } from "../data/skillrl";
import { Highlight } from "../lib/highlight";
import { Reveal, SectionHead } from "./Reveal";

const TONE = {
  jade: { text: "text-jade", border: "border-jade/50", bg: "bg-jade/10", dot: "bg-jade" },
  gold: { text: "text-gold", border: "border-gold/50", bg: "bg-gold/10", dot: "bg-gold" },
  coral: { text: "text-coral", border: "border-coral/50", bg: "bg-coral/10", dot: "bg-coral" },
  sage: { text: "text-sage", border: "border-sage/50", bg: "bg-sage/10", dot: "bg-sage" },
};

export default function Pipeline() {
  const [mode, setMode] = useState(0);
  const rm = RETRIEVAL_MODES[mode];

  return (
    <section id="anatomy" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="01"
          kicker="system anatomy"
          tone="text-jade"
          title={
            <>
              Thirty hours, four stages,
              <br />
              one <span className="text-jade">∪</span> operation at the heart.
            </>
          }
          sub="The pipeline, with the paper's own timings (App. B.2): collect both successes and failures, distill them through o3, cold-start the model to use skills, then run GRPO while the library grows. Everything downstream of the union symbol is where the audit begins."
        />

        <div className="grid lg:grid-cols-12 gap-10">
          {/* stages */}
          <div className="lg:col-span-7">
            <Reveal dir="rv-l">
              <div className="panel p-6 md:p-8 h-full">
                <div className="flex items-center justify-between mb-8">
                  <div className="kicker">the training pipeline — 8×H100, ~30 h</div>
                  <span className="font-mono text-[10px] text-dim">fig. 01</span>
                </div>
                <div className="relative">
                  <svg className="absolute left-[19px] top-3 bottom-3 w-px h-[calc(100%-24px)]" aria-hidden>
                    <line x1="0.5" y1="0" x2="0.5" y2="100%" stroke="#2a4636" strokeWidth="1" strokeDasharray="4 6" className="dashflow" />
                  </svg>
                  <div className="space-y-8">
                    {PIPELINE.map((s, i) => {
                      const t = TONE[s.tone];
                      return (
                        <div key={s.k} className="flex gap-5 group">
                          <div className="relative shrink-0">
                            <div className={`w-10 h-10 border bg-deep flex items-center justify-center font-mono text-[11px] transition-colors duration-300 ${t.border} ${t.text}`}>
                              {s.k}
                            </div>
                            <span className={`pulse-dot absolute -right-1 -top-1 w-2 h-2 rounded-full ${t.dot}`} style={{ animationDelay: `${i * 0.6}s` }} />
                          </div>
                          <div className="pt-0.5 flex-1">
                            <div className="flex items-baseline justify-between gap-3 flex-wrap">
                              <div className="display font-semibold text-xl text-snow group-hover:text-jade transition-colors duration-300">{s.t}</div>
                              <span className={`font-mono text-[10.5px] px-2 py-0.5 border ${t.border} ${t.bg} ${t.text}`}>{s.cost}</span>
                            </div>
                            <p className="text-fog text-sm leading-relaxed mt-1.5 max-w-xl">{s.d}</p>
                            <p className="font-mono text-[10.5px] text-dim leading-relaxed mt-2 border-l border-line pl-3">{s.detail}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          {/* retrieval modes + the union */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal dir="rv-r" delay={80}>
              <div className="panel p-6">
                <div className="kicker mb-4">how skills reach the prompt</div>
                <div className="flex gap-2 mb-4">
                  {RETRIEVAL_MODES.map((m, i) => (
                    <button
                      key={m.id}
                      onClick={() => setMode(i)}
                      className={`font-mono text-[11px] px-3 py-2 border cursor-pointer transition-colors duration-200 ${
                        mode === i ? "border-jade/60 bg-jade/10 text-jade" : "border-line text-fog hover:border-line2"
                      }`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
                <p className="text-fog text-sm leading-relaxed min-h-[96px]">{rm.d}</p>
                <pre className="codebox mt-4 p-4 bg-deep/70 border hairline overflow-x-auto scroll-slim text-[11.5px]">
                  <code>
                    <Highlight code={rm.code} />
                  </code>
                </pre>
                <div className="font-mono text-[10px] text-dim mt-3">▸ {rm.src}</div>
              </div>
            </Reveal>

            <Reveal dir="rv-r" delay={160} className="flex-1">
              <div className="panel p-6 border-l-2 border-l-gold h-full">
                <div className="kicker text-gold mb-3">the entire evolution operator</div>
                <div className="display text-2xl md:text-[1.7rem] font-bold text-snow leading-snug">
                  SkillBank <span className="text-dim">←</span> SkillBank <span className="text-gold">∪</span> 𝒮<sub>new</sub>
                </div>
                <p className="font-mono text-[11px] text-dim mt-1.5">Algorithm 1 · line 29</p>
                <p className="text-fog text-sm leading-relaxed mt-4">
                  Union is the only update rule. No intersection with measured utility, no subtraction of dead weight.
                  The prompt that feeds it can only <span className="text-gold">"Generate 1-3 NEW actionable skills"</span>{" "}
                  — it has no verb for <em>remove</em>, <em>merge</em>, or <em>retire</em>. The runtime even ships a{" "}
                  <code className="font-mono text-jade">remove_skill()</code> that nothing ever calls.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

import { ANATOMY_FILES, LOOP_STEPS } from "../data/dossier";
import { Reveal, SectionHead } from "./Reveal";

const TONE = {
  amber: { badge: "text-amber border-amber/40 bg-amber/10", dot: "bg-amber" },
  teal: { badge: "text-teal border-teal/40 bg-teal/10", dot: "bg-teal" },
  cobalt: { badge: "text-cobalt border-cobalt/40 bg-cobalt/10", dot: "bg-cobalt" },
};

export default function Anatomy() {
  return (
    <section id="anatomy" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="01"
          kicker="system anatomy"
          tone="text-teal"
          title={
            <>
              Three files, one loop,
              <br />a <span className="text-teal">five-minute</span> heartbeat.
            </>
          }
          sub="The whole research org is three files. prepare.py is the frozen substrate, train.py is the mutable genome, and program.md — the part Karpathy says humans should actually edit — is the code that programs the agent."
        />

        <div className="grid lg:grid-cols-12 gap-10">
          {/* file ledger */}
          <div className="lg:col-span-5">
            <Reveal dir="rv-l">
              <div className="panel p-6 md:p-7 h-full">
                <div className="kicker mb-6">repo — 3 files that matter</div>
                <div className="space-y-3">
                  {ANATOMY_FILES.map((f, i) => (
                    <div
                      key={f.file}
                      className="group border hairline bg-deep/50 p-5 transition-all duration-300 hover:border-line2 hover:translate-x-1.5"
                      style={{ transitionDelay: `${i * 40}ms` }}
                    >
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <span className="font-mono text-snow font-semibold text-sm">{f.file}</span>
                        <span className={`font-mono text-[10px] tracking-[0.18em] px-2 py-1 border ${TONE[f.tone].badge}`}>
                          {f.editable}
                        </span>
                      </div>
                      <div className={`display text-lg font-semibold mt-2 ${f.tone === "amber" ? "text-amber" : f.tone === "teal" ? "text-teal" : "text-cobalt"}`}>
                        {f.role}
                      </div>
                      <p className="text-fog text-sm leading-relaxed mt-2">{f.desc}</p>
                    </div>
                  ))}
                </div>
                <p className="font-mono text-[11px] text-dim mt-6 leading-relaxed">
                  // the agent touches exactly one file. everything it knows
                  <br />// about the other two comes from reading them fresh.
                </p>
              </div>
            </Reveal>
          </div>

          {/* loop stepper */}
          <div className="lg:col-span-7">
            <Reveal dir="rv-r" delay={100}>
              <div className="panel p-6 md:p-8 h-full">
                <div className="flex items-center justify-between mb-8">
                  <div className="kicker">the overnight loop — repeat ≈100×</div>
                  <span className="font-mono text-[10px] text-dim">fig. 01</span>
                </div>
                <div className="relative">
                  <svg className="absolute left-[19px] top-3 bottom-3 w-px h-[calc(100%-24px)]" aria-hidden>
                    <line x1="0.5" y1="0" x2="0.5" y2="100%" stroke="#28395a" strokeWidth="1" strokeDasharray="4 6" className="dashflow" />
                  </svg>
                  <div className="space-y-7">
                    {LOOP_STEPS.map((s, i) => (
                      <div key={s.k} className="flex gap-5 group">
                        <div className="relative shrink-0">
                          <div className="w-10 h-10 border border-line2 bg-deep flex items-center justify-center font-mono text-[11px] text-fog group-hover:text-amber group-hover:border-amber/50 transition-colors duration-300">
                            {s.k}
                          </div>
                          <span
                            className="pulse-dot absolute -right-1 -top-1 w-2 h-2 rounded-full bg-teal"
                            style={{ animationDelay: `${i * 0.55}s` }}
                          />
                        </div>
                        <div className="pt-1">
                          <div className="display font-semibold text-xl text-snow group-hover:text-amber transition-colors duration-300">
                            {s.t}
                          </div>
                          <p className="text-fog text-sm leading-relaxed mt-1 max-w-lg">{s.d}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-line mt-10 border hairline">
                  {[
                    { v: "5:00", l: "wall-clock budget", tone: "text-snow" },
                    { v: "12", l: "experiments / hour", tone: "text-snow" },
                    { v: "~100", l: "experiments overnight", tone: "text-snow" },
                    { v: "0", l: "lessons retained", tone: "text-rose" },
                  ].map((s) => (
                    <div key={s.l} className="bg-deep p-4 text-center">
                      <div className={`display text-2xl md:text-3xl font-bold ${s.tone}`}>{s.v}</div>
                      <div className="font-mono text-[9.5px] text-dim tracking-[0.14em] uppercase mt-1.5">{s.l}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from "react";
import { RECUR_COMPONENTS } from "../data/dossier";
import { Reveal, SectionHead } from "./Reveal";

const TONE = {
  amber: { text: "text-amber", border: "border-amber/50", bg: "bg-amber/10", dot: "bg-amber", bar: "bg-amber" },
  teal: { text: "text-teal", border: "border-teal/50", bg: "bg-teal/10", dot: "bg-teal", bar: "bg-teal" },
  rose: { text: "text-rose", border: "border-rose/50", bg: "bg-rose/10", dot: "bg-rose", bar: "bg-rose" },
  cobalt: { text: "text-cobalt", border: "border-cobalt/50", bg: "bg-cobalt/10", dot: "bg-cobalt", bar: "bg-cobalt" },
};

export default function Architecture() {
  const [sel, setSel] = useState(0);
  const comp = RECUR_COMPONENTS[sel];
  const tone = TONE[comp.tone];

  return (
    <section id="recur" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="03"
          kicker="the fix — RECUR kernel"
          tone="text-amber"
          title={
            <>
              Meet <span className="text-amber">RECUR</span> — five organs
              <br />
              the loop was born without.
            </>
          }
          sub="RECUR (Recursive Experimentation with Curated Utility & Recall) wraps the existing propose–execute–evaluate loop instead of replacing it. train.py stays the genome, program.md stays the org chart — but now the system remembers, verifies, archives, re-weights its own search, and answers to a budget."
        />

        {/* kernel pipeline */}
        <Reveal className="mb-10">
          <div className="panel p-6 md:p-8 relative">
            <div className="absolute inset-3 border border-dashed border-amber/25 pointer-events-none" />
            <div className="absolute top-5 right-6 font-mono text-[10px] tracking-[0.2em] text-amber/80 bg-deep px-2">
              GOVERNOR — budget · risk tiers · audit ledger
            </div>
            <div className="kicker mb-8 mt-3">kernel loop — click a stage</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {RECUR_COMPONENTS.map((c, i) => {
                const t = TONE[c.tone];
                const active = i === sel;
                return (
                  <div key={c.id} className="relative">
                    <button
                      onClick={() => setSel(i)}
                      className={`w-full text-left border p-4 transition-all duration-300 cursor-pointer ${
                        active
                          ? `${t.border} ${t.bg} -translate-y-1 shadow-[0_16px_40px_-18px_rgba(0,0,0,0.9)]`
                          : "border-line bg-deep/50 hover:border-line2 hover:-translate-y-0.5"
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <span className={`w-2 h-2 rounded-full ${t.dot} ${active ? "pulse-dot" : "opacity-50"}`} />
                        <span className="font-mono text-[10px] text-dim">0{i + 1}</span>
                      </div>
                      <div className={`display font-bold text-base md:text-lg leading-tight ${active ? t.text : "text-snow"}`}>
                        {c.name}
                      </div>
                      <div className="font-mono text-[10px] text-dim mt-2 leading-relaxed">{c.tag}</div>
                    </button>
                    {i < RECUR_COMPONENTS.length - 1 && (
                      <svg className="hidden lg:block absolute top-1/2 -right-3 w-3 h-3 -translate-y-1/2 z-10 text-line2" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M2 6h8M7 3l3 3-3 3" />
                      </svg>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-6 flex items-center gap-3 font-mono text-[11px] text-dim">
              <svg className="w-8 h-3 text-amber/60" viewBox="0 0 32 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M2 6h24M2 6c10-8 18 8 28 0" className="dashflow" />
                <path d="M26 3l4 3-4 3" />
              </svg>
              bilevel feedback — EVOLVE re-weights what PROPOSE tries next; the search policy is part of what improves
            </div>
          </div>
        </Reveal>

        {/* component inspector */}
        <div className="grid lg:grid-cols-12 gap-8">
          <Reveal dir="rv-l" className="lg:col-span-7">
            <div className={`panel p-6 md:p-8 h-full border-t-2 ${tone.border}`}>
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <div className={`font-mono text-[10px] tracking-[0.25em] ${tone.text}`}>{comp.tag}</div>
                  <h3 className="display text-3xl md:text-4xl font-bold mt-2">{comp.name}</h3>
                </div>
                <div className="flex gap-2">
                  {comp.fixes.map((fx) => (
                    <a
                      key={fx}
                      href={`#${fx.toLowerCase().replace("-", "")}`}
                      className={`font-mono text-[11px] px-2.5 py-1.5 border ${tone.border} ${tone.bg} ${tone.text} hover:-translate-y-0.5 transition-transform inline-block`}
                      title={`jumps to finding ${fx}`}
                    >
                      fixes {fx}
                    </a>
                  ))}
                </div>
              </div>
              <p className="text-fog leading-relaxed mt-6 md:text-[15.5px]">{comp.duty}</p>
              <div className={`border hairline mt-6 p-4 bg-deep/60 ${tone.text}`}>
                <div className="flex items-start gap-3">
                  <span className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${tone.dot}`} />
                  <p className="text-fog leading-relaxed text-[14.5px]">
                    <span className={`font-mono text-[11px] tracking-widest mr-2 ${tone.text}`}>DESIGN NOTE ▸</span>
                    {comp.detail}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal dir="rv-r" delay={100} className="lg:col-span-5">
            <div className="panel p-6 md:p-8 h-full">
              <div className="kicker mb-5">public interface — {comp.id}.ts</div>
              <div className="space-y-3">
                {comp.apis.map((api, i) => (
                  <div
                    key={api}
                    className="group flex items-center gap-3 border hairline bg-deep/50 px-4 py-3 hover:border-line2 hover:translate-x-1 transition-all duration-200"
                  >
                    <span className={`font-mono text-[10px] ${tone.text}`}>{String(i + 1).padStart(2, "0")}</span>
                    <code className="font-mono text-[12px] text-snow/90 group-hover:text-snow">{api}</code>
                  </div>
                ))}
              </div>
              <div className="mt-6 border-t hairline pt-5">
                <div className="kicker mb-3">lifecycle in the kernel</div>
                <div className="font-mono text-[12px] leading-loose text-fog">
                  <div><span className={tone.text}>init</span> ── attach to existing loop, zero changes to train.py</div>
                  <div><span className={tone.text}>tick</span> ── called once per experiment, before &amp; after</div>
                  <div><span className={tone.text}>seal</span> ── flush to audit ledger, checkpoint archive</div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

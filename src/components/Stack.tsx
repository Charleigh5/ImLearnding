import { useState } from "react";
import { LEVELS } from "../data/atlas";
import { Reveal, SectionHead } from "./Reveal";

const TONE = {
  sky: { text: "text-sky", border: "border-sky/50", bg: "bg-sky/10", dot: "bg-sky" },
  jade: { text: "text-jade", border: "border-jade/50", bg: "bg-jade/10", dot: "bg-jade" },
  gold: { text: "text-gold", border: "border-gold/50", bg: "bg-gold/10", dot: "bg-gold" },
  coral: { text: "text-coral", border: "border-coral/50", bg: "bg-coral/10", dot: "bg-coral" },
};

export default function Stack() {
  const [sel, setSel] = useState(0);
  const lvl = LEVELS[sel];
  const tone = TONE[lvl.tone];

  return (
    <section id="stack" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="01"
          kicker="the stack"
          tone="text-sky"
          title={
            <>
              Six levels of loop,
              <br />
              one law of <span className="text-sky">governance</span>.
            </>
          }
          sub="Organized by CoALA's cognitive-architecture lens and the two self-evolution surveys: each level changes something different, runs at a different speed, and inherits the ceiling of the level that scores it. The pivot is L2 — once a model can judge better than it acts, recursion becomes possible at every level above."
        />

        <div className="grid lg:grid-cols-12 gap-8">
          {/* strata selector */}
          <Reveal dir="rv-l" className="lg:col-span-5">
            <div className="space-y-2.5">
              {LEVELS.map((l, i) => {
                const t = TONE[l.tone];
                const active = i === sel;
                return (
                  <button
                    key={l.id}
                    onClick={() => setSel(i)}
                    className={`w-full text-left border p-4 md:p-5 transition-all duration-300 cursor-pointer group ${
                      active ? `${t.border} ${t.bg} translate-x-1.5` : "border-line bg-deep/50 hover:border-line2 hover:translate-x-1"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span className={`display font-bold text-xl md:text-2xl w-12 shrink-0 ${active ? t.text : "text-dim"}`}>{l.code}</span>
                      <span className="flex-1">
                        <span className={`display font-semibold text-[15px] md:text-base block ${active ? "text-snow" : "text-fog"}`}>{l.name}</span>
                        <span className="font-mono text-[10px] text-dim tracking-wider">changes {l.changes}</span>
                      </span>
                      <span className={`font-mono text-[10px] px-2 py-1 border shrink-0 ${active ? `${t.border} ${t.text}` : "border-line text-dim"}`}>
                        {l.loop}
                      </span>
                    </div>
                  </button>
                );
              })}
              <Reveal delay={150} className="pt-2">
                <p className="font-mono text-[10.5px] text-dim leading-relaxed">
                  // read bottom-up: each level is built from the one below,
                  <br />// and capped by the verifier of the one above.
                </p>
              </Reveal>
            </div>
          </Reveal>

          {/* detail panel */}
          <Reveal dir="rv-r" delay={100} className="lg:col-span-7">
            <div key={lvl.id} className={`panel border-t-2 ${tone.border} p-6 md:p-8 h-full`}>
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div>
                  <div className={`font-mono text-[10px] tracking-[0.25em] ${tone.text}`}>
                    {lvl.code} · LOOP {lvl.loop}
                  </div>
                  <h3 className="display text-3xl md:text-4xl font-bold mt-2">{lvl.name}</h3>
                  <p className="font-mono text-[11px] text-dim mt-1">what changes: {lvl.changes}</p>
                </div>
                <span className={`w-3 h-3 rounded-full ${tone.dot} pulse-dot mt-3`} />
              </div>

              <p className="text-fog leading-relaxed mt-6 md:text-[15.5px]">{lvl.detail}</p>

              <div className="mt-6">
                <div className="kicker mb-3">canonical frameworks</div>
                <div className="flex flex-wrap gap-2">
                  {lvl.frameworks.map((f) => (
                    <span key={f} className={`font-mono text-[11px] px-2.5 py-1.5 border ${tone.border} ${tone.bg} ${tone.text}`}>
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mt-6">
                <div className="border hairline bg-deep/60 p-4">
                  <div className={`font-mono text-[10px] tracking-widest mb-2 ${tone.text}`}>MEASURED LIFT</div>
                  <p className="text-snow/90 text-[13.5px] leading-relaxed">{lvl.evidence}</p>
                </div>
                <div className="border hairline bg-deep/60 p-4 border-l-2 border-l-coral">
                  <div className="font-mono text-[10px] tracking-widest mb-2 text-coral">KNOWN FAILURE MODE</div>
                  <p className="text-fog text-[13.5px] leading-relaxed">{lvl.failure}</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

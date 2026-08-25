import { useState } from "react";
import { PATCHES } from "../data/skillrl";
import { Highlight } from "../lib/highlight";
import { Reveal, SectionHead } from "./Reveal";

export default function Patches() {
  const [sel, setSel] = useState(0);
  const patch = PATCHES[sel];

  return (
    <section id="patches" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="04"
          kicker="the fix — SkillRL²"
          tone="text-jade"
          title={
            <>
              Four patches, written against
              <br />
              <span className="text-jade">their</span> files, not around them.
            </>
          }
          sub="No rewrite, no fork. Each patch plugs into a seam SkillRL already left open: the stubbed store()/fetch(), the uncalled remove_skill(), the distillation script, the evolution trigger. Python, in their style, closing specific findings."
        />

        {/* patch index */}
        <Reveal className="mb-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PATCHES.map((p, i) => (
            <button
              key={p.id}
              onClick={() => setSel(i)}
              className={`text-left border p-4 transition-all duration-300 cursor-pointer ${
                sel === i ? "border-jade/60 bg-jade/10 -translate-y-1" : "border-line bg-deep/50 hover:border-line2 hover:-translate-y-0.5"
              }`}
            >
              <div className="flex items-center gap-2 mb-2.5">
                <span className={`w-2 h-2 rounded-full ${sel === i ? "bg-jade pulse-dot" : "bg-line2"}`} />
                <span className="font-mono text-[10px] text-dim">{p.file}</span>
              </div>
              <div className={`display font-bold text-[15px] leading-snug ${sel === i ? "text-jade" : "text-snow"}`}>
                {p.name.split("·")[1]?.trim() ?? p.name}
              </div>
              <div className="font-mono text-[9.5px] text-dim mt-2 leading-relaxed">{p.target}</div>
            </button>
          ))}
        </Reveal>

        <div className="grid lg:grid-cols-12 gap-6">
          <Reveal dir="rv-l" className="lg:col-span-4">
            <div className="panel p-6 border-t-2 border-t-jade h-full">
              <div className="font-mono text-[10px] tracking-[0.22em] text-jade">{patch.name.split("·")[0].trim().toUpperCase()}</div>
              <h3 className="display text-2xl md:text-[1.7rem] font-bold mt-2 leading-tight">{patch.name.split("·")[1]?.trim()}</h3>
              <div className="font-mono text-[10.5px] text-dim mt-3 border hairline bg-deep/60 px-3 py-2 leading-relaxed">{patch.target}</div>
              <p className="text-fog leading-relaxed mt-5 text-[14.5px]">{patch.summary}</p>
              <div className="mt-6 border-t hairline pt-4 font-mono text-[10.5px] text-dim leading-relaxed">
                <div><span className="text-jade">drop-in</span> ── imports nothing beyond their existing deps</div>
                <div><span className="text-jade">tested by</span> ── the sandbox below runs exactly this logic</div>
                <div><span className="text-jade">risk</span> ── measured lift needs ~30 exposures; guard with MIN_EXPOSURE</div>
              </div>
            </div>
          </Reveal>

          <Reveal dir="rv-r" delay={80} className="lg:col-span-8">
            <div className="panel overflow-hidden h-full">
              <div className="flex items-center justify-between border-b hairline bg-deep/70 px-5 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-coral/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-gold/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-jade/80" />
                  </span>
                  <span className="font-mono text-[11px] text-fog">{patch.file}</span>
                </div>
                <span className="font-mono text-[10px] text-dim">{patch.code.split("\n").length} lines · python</span>
              </div>
              <pre className="codebox p-5 md:p-7 overflow-x-auto scroll-slim max-h-[520px] overflow-y-auto">
                <code>
                  <Highlight code={patch.code} />
                </code>
              </pre>
            </div>
          </Reveal>
        </div>

        <Reveal delay={100} className="mt-8 grid sm:grid-cols-3 gap-px bg-line border hairline">
          {[
            { v: "4", l: "patches", d: "each closing 1–5 cited findings" },
            { v: "0", l: "forks required", d: "plugs into stubs SkillRL already ships" },
            { v: "1", l: "missing instrument", d: "a ledger that measures what the loop injects" },
          ].map((s) => (
            <div key={s.l} className="bg-deep p-5">
              <div className="display text-3xl font-bold text-jade">{s.v}</div>
              <div className="font-mono text-[10px] text-fog tracking-[0.16em] uppercase mt-1.5">{s.l}</div>
              <p className="text-[12px] text-dim mt-1.5">{s.d}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

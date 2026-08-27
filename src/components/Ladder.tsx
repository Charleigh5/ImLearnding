import { useState } from "react";
import { LADDER, LAWS } from "../data/sia";
import { useSIA } from "../core/SIAContext";
import { Reveal, SectionHead } from "./Reveal";

const STATE_TONE: Record<string, string> = {
  "LIVE TODAY": "text-jade border-jade/50 bg-jade/10",
  STAGED: "text-sky border-sky/50 bg-sky/10",
  ANCHORED: "text-gold border-gold/50 bg-gold/10",
  "DEAD IN SUBSTRATE": "text-stamp border-stamp/50 bg-stamp/10",
};

const BAR: Record<string, string> = {
  "LIVE TODAY": "bg-jade",
  STAGED: "bg-sky",
  ANCHORED: "bg-gold",
  "DEAD IN SUBSTRATE": "bg-stamp",
};

const LEVEL_NUM_TONE: Record<string, string> = {
  "LIVE TODAY": "text-jade",
  STAGED: "text-sky",
  ANCHORED: "text-gold",
  "DEAD IN SUBSTRATE": "text-stamp",
};

export default function Ladder() {
  const [sel, setSel] = useState<string | null>(null);
  const { record } = useSIA();
  return (
    <section id="ladder" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          sheet="03"
          kicker="recursion ladder · general notes"
          tone="text-jade"
          title={
            <>
              How deep the recursion goes —
              <br />
              and where it <span className="text-gold">must stop.</span>
            </>
          }
          sub="Seven rows, each changing something deeper than the last — including the floor this substrate cannot cross. The honest map after REQ-02: four levels live for an inference-time agent today (L0–L3), one dead in substrate (L−1, weights), two anchored to a human by design (L4–L5). Below, the five general notes that make the ladder safe to climb."
        />

        <div className="grid lg:grid-cols-12 gap-8">
          {/* ladder */}
          <div className="lg:col-span-7">
            <Reveal dir="rv-l">
              <div className="panel p-5 md:p-7">
                <div className="flex items-center justify-between mb-6">
                  <div className="kicker">recursion depth — deeper = slower loop, heavier anchor</div>
                  <span className="font-mono text-[10px] text-dim">fig. 03</span>
                </div>
                <div className="space-y-2.5">
                  {LADDER.map((l, i) => (
                    <div
                      key={l.level}
                      onClick={() => {
                        record("select", `ladder:${l.level}`);
                        setSel(l.level);
                      }}
                      className={`group border hairline bg-deep/60 p-4 md:p-5 transition-all duration-300 hover:border-line2 hover:translate-x-1.5 relative cursor-pointer ${
                        sel === l.level ? "border-cyan/60 bg-cyan/5" : ""
                      }`}
                    >
                      {l.state === "LIVE TODAY" && (
                        <span className="absolute -left-px top-0 bottom-0 w-0.5 bg-jade" />
                      )}
                      <div className="flex items-center gap-4 flex-wrap">
                        <span className={`display text-2xl md:text-3xl w-14 shrink-0 ${LEVEL_NUM_TONE[l.state]}`}>
                          {l.level}
                        </span>
                        <div className="flex-1 min-w-[200px]">
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className="display text-[15px] text-paper">{l.name}</span>
                            <span className={`font-mono text-[9.5px] tracking-[0.16em] px-2 py-0.5 border ${STATE_TONE[l.state]}`}>
                              {l.state}
                            </span>
                            {l.level === "L1" && (
                              <span className="font-mono text-[9.5px] text-jade caret">you are here</span>
                            )}
                          </div>
                          <div className="font-mono text-[10.5px] text-dim mt-1">
                            changes: <span className="text-fog">{l.changes}</span> · loop: <span className="text-fog">{l.loop}</span>
                          </div>
                        </div>
                        <div className="w-20 shrink-0 hidden sm:block">
                          <div className="h-1.5 bg-line overflow-hidden">
                            <div className={`h-full ${BAR[l.state]}`} style={{ width: `${((i + 1) / LADDER.length) * 100}%` }} />
                          </div>
                          <div className="font-mono text-[9px] text-dim mt-1 text-right">depth {i + 1}/{LADDER.length}</div>
                        </div>
                      </div>
                      <p className="text-fog text-[13px] leading-relaxed mt-3">{l.how}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          {/* general notes */}
          <div className="lg:col-span-5">
            <Reveal dir="rv-r" delay={120}>
              <div className="panel p-6 md:p-7 lg:sticky lg:top-24">
                <div className="flex items-center justify-between mb-6">
                  <div className="kicker text-gold">general notes — read before climbing</div>
                  <span className="font-mono text-[10px] text-dim">as on drawing</span>
                </div>
                <div className="space-y-5">
                  {LAWS.map((g, i) => (
                    <div key={g.n} className="group flex gap-4">
                      <span className="font-mono text-[11px] text-gold shrink-0 pt-0.5">{g.n}</span>
                      <div className="border-b hairline pb-4 flex-1 group-last:border-b-0 group-last:pb-0">
                        <h3 className="display text-[15px] md:text-base text-paper leading-snug">{g.law}</h3>
                        <p className="text-fog text-[12.5px] leading-relaxed mt-2">{g.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 border border-gold/30 bg-gold/5 px-4 py-3">
                  <p className="font-mono text-[10.5px] text-gold/90 leading-relaxed">
                    CONTRACTOR NOTE: the five notes are not philosophy. They are the acceptance
                    criteria for REV 0.0.2 — any subsystem that cannot be checked against them
                    does not ship.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

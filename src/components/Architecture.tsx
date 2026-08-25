import { useState } from "react";
import { PLANES, SUBSYSTEMS } from "../data/sia";
import { useSIA } from "../core/SIAContext";
import { Reveal, SectionHead, StatusTag } from "./Reveal";

export default function Architecture() {
  const [sel, setSel] = useState("D4");
  const { record } = useSIA();
  const sub = SUBSYSTEMS.find((s) => s.code === sel)!;
  const plane = PLANES.find((p) => p.id === sub.plane)!;

  return (
    <section id="architecture" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          sheet="02"
          kicker="the drawing"
          tone="text-cyan"
          title={
            <>
              Five planes, fourteen subsystems,
              <br />
              <span className="text-cyan">every one specified.</span>
            </>
          }
          sub="Select any block for its full spec: role, interface, state it owns, the loop by which it improves itself, its known failure modes, and — traced to the audit that demanded it — its lineage. Eleven blocks are shippable today. Two are gated. One is honest research."
        />

        <div className="grid lg:grid-cols-12 gap-8">
          {/* plane map */}
          <div className="lg:col-span-7 space-y-5">
            {PLANES.map((p, pi) => (
              <Reveal key={p.id} delay={pi * 60}>
                <div className="panel p-4 md:p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`display text-xl ${p.tone}`}>{p.id}</span>
                    <span className="font-mono text-[10.5px] tracking-[0.22em] uppercase text-dim">{p.name}</span>
                    <div className="flex-1 h-px bg-line" />
                    <svg className="w-8 h-3 text-line2" viewBox="0 0 32 12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                      <path d="M2 6h24" className="dashflow" />
                      <path d="M26 3l4 3-4 3" />
                    </svg>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {SUBSYSTEMS.filter((s) => s.plane === p.id).map((s) => (
                      <button
                        key={s.code}
                        onClick={() => {
                          record("select", `subsystem:${s.code}`);
                          setSel(s.code);
                        }}
                        className={`subsys text-left border hairline bg-deep/60 px-4 py-3 ${sel === s.code ? "active" : ""}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-mono text-[11px] ${sel === s.code ? "text-cyan" : "text-dim"}`}>{s.code}</span>
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              s.status === "SHIPPABLE TODAY" ? "bg-jade" : s.status === "NEEDS ENV ACCESS" ? "bg-sky" : "bg-stamp"
                            }`}
                          />
                        </div>
                        <div className="display text-[13px] text-paper mt-1 leading-snug">{s.name}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
            <Reveal>
              <p className="font-mono text-[10.5px] text-dim leading-relaxed">
                <span className="text-stamp">◍</span> open research&nbsp;&nbsp;
                <span className="text-sky">◍</span> needs environment access&nbsp;&nbsp;
                <span className="text-jade">◍</span> shippable today&nbsp;&nbsp;—&nbsp;&nbsp;flow: A → C → B (consolidate) → D → back to A. E wraps all.
              </p>
            </Reveal>
          </div>

          {/* spec drawer */}
          <div className="lg:col-span-5">
            <Reveal dir="rv-r" delay={120}>
              <div className="panel lg:sticky lg:top-24 p-6 md:p-7 border-t-2 border-t-cyan">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <div className="flex items-baseline gap-3">
                      <span className="display text-4xl md:text-5xl text-cyan">{sub.code}</span>
                      <span className={`font-mono text-[10px] tracking-[0.2em] uppercase ${plane.tone}`}>
                        plane {plane.id} · {plane.name}
                      </span>
                    </div>
                    <h3 className="display text-xl md:text-2xl mt-2">{sub.name}</h3>
                  </div>
                  <StatusTag status={sub.status} />
                </div>

                <div className="mt-6 space-y-5">
                  <div>
                    <div className="kicker text-[10px] mb-1.5">role</div>
                    <p className="text-paper/90 text-[13.5px] leading-relaxed">{sub.role}</p>
                  </div>
                  <div className="border hairline bg-deep/60 px-4 py-3">
                    <div className="kicker text-[10px] mb-1.5">interface</div>
                    <p className="font-mono text-[11.5px] text-cyan leading-relaxed">{sub.io}</p>
                  </div>
                  <div>
                    <div className="kicker text-[10px] mb-1.5">owns state</div>
                    <p className="font-mono text-[11.5px] text-fog leading-relaxed">{sub.owns}</p>
                  </div>
                  <div className="border-l-2 border-jade/50 pl-4">
                    <div className="kicker text-[10px] mb-1.5">inner loop — how it improves itself</div>
                    <p className="text-fog text-[13px] leading-relaxed">{sub.innerLoop}</p>
                  </div>
                  <div>
                    <div className="kicker text-[10px] mb-2">known failure modes</div>
                    <div className="flex flex-wrap gap-2">
                      {sub.failureModes.map((f) => (
                        <span key={f} className="font-mono text-[10.5px] text-stamp border border-stamp/30 bg-stamp/5 px-2.5 py-1.5">
                          ⚠ {f}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t hairline">
                  <div className="kicker text-[10px] text-gold mb-1.5">lineage — the audit that demanded it</div>
                  <p className="text-fog text-[12.5px] leading-relaxed italic">{sub.lineage}</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

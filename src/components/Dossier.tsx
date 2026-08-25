import { useState } from "react";
import { CATEGORIES, FINDINGS, RESEARCH_PASSES, type Finding } from "../data/dossier";
import { Reveal, SectionHead } from "./Reveal";

const SEV: Record<Finding["severity"], { text: string; border: string; bg: string; fill: string; left: string }> = {
  CRITICAL: { text: "text-rose", border: "border-rose/50", bg: "bg-rose/10", fill: "bg-rose", left: "border-l-rose" },
  HIGH: { text: "text-amber", border: "border-amber/50", bg: "bg-amber/10", fill: "bg-amber", left: "border-l-amber" },
  MEDIUM: { text: "text-cobalt", border: "border-cobalt/50", bg: "bg-cobalt/10", fill: "bg-cobalt", left: "border-l-cobalt" },
};

const PASS_TONE = {
  amber: "border-l-amber",
  teal: "border-l-teal",
  rose: "border-l-rose",
  cobalt: "border-l-cobalt",
};

function FindingCard({ f, i }: { f: Finding; i: number }) {
  const [open, setOpen] = useState(i === 0);
  const sev = SEV[f.severity];
  return (
    <Reveal delay={Math.min(i * 60, 240)}>
      <div id={f.id.toLowerCase().replace("-", "")} className={`panel border-l-2 ${sev.left} transition-colors duration-300 ${open ? "border-line2" : "hover:border-line2"}`}>
        <button
          onClick={() => setOpen((v) => !v)}
          className="w-full text-left px-5 md:px-7 py-5 flex items-center gap-4 md:gap-6 cursor-pointer group"
          aria-expanded={open}
        >
          <span className={`font-mono text-sm md:text-base font-semibold shrink-0 ${sev.text}`}>{f.id}</span>
          <span className="flex-1 display font-semibold text-base md:text-xl leading-snug text-snow group-hover:text-amber transition-colors">
            {f.title}
          </span>
          <span className={`hidden sm:inline font-mono text-[10px] tracking-[0.18em] px-2.5 py-1 border ${sev.border} ${sev.bg} ${sev.text} shrink-0`}>
            {f.severity}
          </span>
          <span className="hidden md:inline font-mono text-[10px] tracking-[0.18em] text-dim border border-line px-2.5 py-1 shrink-0">
            {f.category}
          </span>
          <svg
            className={`w-4 h-4 shrink-0 text-fog transition-transform duration-400 ${open ? "rotate-45 text-amber" : ""}`}
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M8 2v12M2 8h12" />
          </svg>
        </button>

        <div className="px-5 md:px-7 pb-2">
          <div className="meter mb-4">
            <i className={sev.fill} style={{ maxWidth: "100%", width: `${f.weight * 100}%` }} />
          </div>
        </div>

        <div className={`expander ${open ? "open" : ""}`}>
          <div>
            <div className="px-5 md:px-7 pb-7 grid md:grid-cols-12 gap-6">
              <div className="md:col-span-7 space-y-5">
                <div>
                  <div className="kicker mb-2">symptom</div>
                  <p className="text-fog leading-relaxed text-[15px]">{f.symptom}</p>
                </div>
                <div>
                  <div className="kicker mb-2">why it costs you</div>
                  <p className="text-fog leading-relaxed text-[15px]">{f.cost}</p>
                </div>
              </div>
              <div className="md:col-span-5 space-y-5">
                <div className="border hairline bg-deep/60 p-4">
                  <div className="kicker mb-3 text-amber">evidence · {f.evidence.source}</div>
                  <p className="font-mono text-[12.5px] leading-relaxed text-snow/90">“{f.evidence.quote}”</p>
                </div>
                <div className="border hairline bg-deep/60 p-4">
                  <div className="kicker mb-3 text-teal">the fix</div>
                  <p className="text-fog leading-relaxed text-[15px]">{f.fix}</p>
                  <div className="mt-3 inline-flex items-center gap-2 font-mono text-[11px] text-teal border border-teal/40 bg-teal/10 px-2.5 py-1">
                    <svg className="w-3 h-3" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M8 1v14M1 8h14" />
                    </svg>
                    shipped in RECUR → {f.recurModule}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export default function Dossier() {
  const [cat, setCat] = useState("ALL");
  const list = cat === "ALL" ? FINDINGS : FINDINGS.filter((f) => f.category === cat);

  return (
    <section id="dossier" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="02"
          kicker="weakness dossier"
          tone="text-rose"
          title={
            <>
              Eight ways this loop
              <br />
              <span className="text-rose">fails to improve itself.</span>
            </>
          }
          sub="Not critiques of the training code — train.py is fine. These are failure modes of the self-improvement mechanism itself: memory, search, measurement, integrity, meta-learning, curriculum, governance, reproducibility. Each finding is pinned to repo evidence."
        />

        {/* research passes */}
        <Reveal className="mb-14">
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 panel p-6">
              <div className="kicker text-amber mb-4">method — four research passes</div>
              <h3 className="display text-2xl font-bold leading-tight">
                Audited like a team,
                <br />
                argued like opponents.
              </h3>
              <p className="text-fog text-sm leading-relaxed mt-4">
                The audit ran as four adversarial passes over the same artifact — forensics, theory, failure-hunting,
                synthesis — so no single lens got to grade its own homework. Sources are listed in the colophon.
              </p>
            </div>
            <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4">
              {RESEARCH_PASSES.map((p, i) => (
                <div
                  key={p.agent}
                  className={`border hairline border-l-2 ${PASS_TONE[p.tone]} bg-panel/60 p-5 transition-all duration-300 hover:bg-panel hover:-translate-y-1`}
                >
                  <div className="font-mono text-[10px] tracking-[0.22em] text-fog">{p.agent}</div>
                  <p className="text-fog text-[13px] leading-relaxed mt-3">{p.scope}</p>
                  <p className="text-snow text-[13px] leading-relaxed mt-3 border-t hairline pt-3">
                    <span className="font-mono text-[10px] text-teal tracking-widest mr-2">FOUND ▸</span>
                    {p.yield}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* filters */}
        <Reveal className="mb-8 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`font-mono text-[11px] tracking-[0.14em] px-3 py-2 border transition-all duration-200 cursor-pointer ${
                cat === c
                  ? "border-amber bg-amber/10 text-amber"
                  : "border-line text-fog hover:border-line2 hover:text-snow"
              }`}
            >
              {c}
              {c !== "ALL" && (
                <span className="text-dim ml-1.5">{FINDINGS.filter((f) => f.category === c).length}</span>
              )}
            </button>
          ))}
        </Reveal>

        <div className="space-y-4">
          {list.map((f, i) => (
            <FindingCard key={f.id} f={f} i={i} />
          ))}
        </div>

        <Reveal delay={100} className="mt-10 flex items-center gap-4">
          <div className="h-px flex-1 bg-line" />
          <p className="font-mono text-[11px] text-dim tracking-wider">
            3 CRITICAL · 3 HIGH · 2 MEDIUM — none of them are bugs. all of them are <span className="text-amber">missing organs</span>.
          </p>
          <div className="h-px flex-1 bg-line" />
        </Reveal>
      </div>
    </section>
  );
}

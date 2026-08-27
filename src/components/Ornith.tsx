import { useEffect, useState } from "react";
import {
  CARD,
  GAP_AUDIT,
  HONESTY,
  ORNITH_MAKER,
  ORNITH_NAME,
  PINS,
  PLAN,
  PUBLIC_PINS,
  TOTAL_PINS,
  defClass,
} from "../data/ornith";
import { useSIA } from "../core/SIAContext";
import { Reveal, SectionHead } from "./Reveal";

const STAMP_META: Record<string, { label: string; cls: string }> = {
  pinned: { label: "pinned · sourced", cls: "text-jade border-jade/50 bg-jade/10" },
  "vendor-claim": { label: "vendor claim", cls: "text-gold border-gold/50 bg-gold/10" },
  unknown: { label: "unknown", cls: "text-stamp border-stamp/50 bg-stamp/10" },
};

const KEY = "ornith-pins-v1";

function loadPins(): Record<string, number> {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function BirdMark() {
  return (
    <svg viewBox="0 0 220 120" className="w-full max-w-[260px]" aria-hidden>
      <g fill="none" stroke="#7fd9ea" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M18 86 L86 40 L150 58 L204 24" />
        <path d="M86 40 L104 86 L150 58" />
        <path d="M104 86 L74 100 L46 92 L18 86" />
        <path d="M150 58 L138 92 L104 86" strokeDasharray="5 6" className="dashflow" />
        <path d="M204 24 L188 34 M204 24 L196 44" stroke="#f2c14e" />
        <circle cx="97" cy="52" r="2.4" fill="#7fd9ea" stroke="none" />
      </g>
      <text x="18" y="115" fontSize="8" fontFamily="IBM Plex Mono" fill="#5c7492" letterSpacing="2">
        SPECIMEN PLATE · AGENTIC CODER
      </text>
    </svg>
  );
}

export default function Ornith() {
  const { record } = useSIA();
  const [pins, setPins] = useState<Record<string, number>>({});

  useEffect(() => {
    setPins(loadPins());
  }, []);

  const setPin = (id: string, idx: number, v: string) => {
    const next = { ...pins, [id]: idx };
    setPins(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* private mode — pins stay in-memory, honestly */
    }
    record("select", `ornith:${id}=${v}`);
  };

  const reset = () => {
    setPins({});
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* noop */
    }
    record("select", "ornith:card-reset");
  };

  const answered = PINS.filter((p) => pins[p.id] !== undefined).length;
  const pct = Math.round(((PUBLIC_PINS + answered) / TOTAL_PINS) * 100);
  const dc = defClass(pct);
  const clauses = PINS.filter((p) => pins[p.id] !== undefined).map(
    (p) => p.options[pins[p.id]].clause
  );

  return (
    <section id="ornith" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          sheet="08"
          kicker="ornith binding · the model contract"
          tone="text-cyan"
          title={
            <>
              Ornith already self-improves.
              <br />
              <span className="text-cyan">Definition</span> is what it's missing.
            </>
          }
          sub="Ornith-1.0 is DeepReinforce's RL-trained, self-scaffolding family for agentic coding — its recursion happens at training time, on the vendor's loop, against public benchmarks. The next course of action is not more self-improvement; it is the contract that makes improvement yours: what improves, who measures it, what is forbidden, what is sealed. This sheet manufactures that contract, pin by pin."
        />

        {/* specimen plate */}
        <Reveal>
          <div className="sheet-frame crop bg-deep/40 p-5 md:p-8">
            <div className="grid lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5">
                <div className="kicker">specimen · public record read aug 2026</div>
                <h3 className="display text-5xl md:text-6xl mt-4 leading-none">
                  ORNITH<span className="text-cyan">-1.0</span>
                </h3>
                <p className="font-mono text-[11px] text-dim mt-3 tracking-widest uppercase">{ORNITH_MAKER}</p>
                <div className="mt-6">
                  <BirdMark />
                </div>
                <blockquote className="mt-6 border-l-2 border-gold/50 pl-4">
                  <p className="text-fog text-[14px] italic leading-relaxed">
                    “a self-improving family of open-source models for agentic coding”
                  </p>
                  <p className="font-mono text-[10px] text-dim mt-2">— the model card's own words, stamped below as vendor claim</p>
                </blockquote>
                {/* definition meter */}
                <div className="mt-8 border hairline bg-panel/60 p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="kicker">definition completeness</span>
                    <span className={`display text-2xl ${dc.tone}`}>{pct}%</span>
                  </div>
                  <div className="flex gap-1 mt-3">
                    {Array.from({ length: TOTAL_PINS }).map((_, i) => {
                      const isPublic = i < PUBLIC_PINS;
                      const isAnswered = !isPublic && i - PUBLIC_PINS < answered;
                      return (
                        <div
                          key={i}
                          className={`h-2 flex-1 transition-colors duration-500 ${
                            isPublic ? "bg-cyan/70" : isAnswered ? "bg-jade" : "bg-line"
                          }`}
                        />
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between mt-2.5">
                    <span className={`font-mono text-[10px] tracking-[0.2em] ${dc.tone}`}>CLASS ▸ {dc.name}</span>
                    <span className="font-mono text-[9.5px] text-dim">
                      <span className="text-cyan">■</span> public record · <span className="text-jade">■</span> your pins ·{" "}
                      <span className="text-line2">■</span> open
                    </span>
                  </div>
                </div>
              </div>

              {/* dossier */}
              <div className="lg:col-span-7">
                <div className="kicker mb-4">model card dossier — provenance-stamped</div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {CARD.map((f) => {
                    const m = STAMP_META[f.stamp];
                    return (
                      <div key={f.k} className="group border hairline bg-panel/50 p-4 hover:border-line2 transition-colors duration-200">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[9.5px] text-dim tracking-[0.2em] uppercase">{f.k}</span>
                          <span className={`font-mono text-[8.5px] tracking-[0.12em] px-1.5 py-0.5 border ${m.cls}`}>{m.label}</span>
                        </div>
                        <p className="text-paper/90 text-[13px] leading-relaxed mt-2">{f.v}</p>
                        {f.source && <p className="font-mono text-[9.5px] text-dim mt-2 leading-relaxed">src ▸ {f.source}</p>}
                      </div>
                    );
                  })}
                </div>
                <p className="font-mono text-[10px] text-dim mt-4 leading-relaxed">
                  // the public record defines the model. it cannot define its envelope —
                  <br />// that is the part with your name on it, below.
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* gap audit */}
        <div className="grid lg:grid-cols-2 gap-6 mt-6">
          <Reveal dir="rv-l">
            <div className={`panel p-6 md:p-7 h-full border-t-2 ${GAP_AUDIT.theirs.border}`}>
              <div className={`kicker ${GAP_AUDIT.theirs.tone} mb-5`}>{GAP_AUDIT.theirs.title}</div>
              <div className="space-y-3">
                {GAP_AUDIT.theirs.rows.map((r) => (
                  <div key={r.dim} className="border-b hairline pb-3 last:border-b-0 last:pb-0">
                    <div className="font-mono text-[9.5px] text-dim tracking-[0.18em] uppercase">{r.dim}</div>
                    <div className="text-fog text-[13.5px] leading-relaxed mt-1">{r.v}</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal dir="rv-r" delay={90}>
            <div className={`panel p-6 md:p-7 h-full border-t-2 ${GAP_AUDIT.ours.border}`}>
              <div className={`kicker ${GAP_AUDIT.ours.tone} mb-5`}>{GAP_AUDIT.ours.title}</div>
              <div className="space-y-3">
                {GAP_AUDIT.ours.rows.map((r) => (
                  <div key={r.dim} className="border-b hairline pb-3 last:border-b-0 last:pb-0">
                    <div className="font-mono text-[9.5px] text-dim tracking-[0.18em] uppercase">{r.dim}</div>
                    <div className="text-paper/90 text-[13.5px] leading-relaxed mt-1">{r.v}</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
        <Reveal delay={120} className="mt-6 border hairline bg-deep/50 p-5 flex flex-col md:flex-row gap-4 md:items-center">
          <span className="font-mono text-[11px] text-cyan tracking-widest shrink-0">THE BINDING THESIS ▸</span>
          <p className="text-fog text-sm leading-relaxed">{GAP_AUDIT.thesis}</p>
        </Reveal>

        {/* the five pins */}
        <div className="mt-20">
          <Reveal>
            <div className="flex items-center gap-4 mb-8">
              <div className="kicker">intake — the five pins only you can set</div>
              <div className="flex-1 h-px bg-line" />
              <button onClick={reset} className="font-mono text-[10px] text-dim hover:text-stamp transition-colors cursor-pointer">
                ↺ reset card
              </button>
            </div>
          </Reveal>
          <div className="grid lg:grid-cols-2 gap-4">
            {PINS.map((p, i) => {
              const sel = pins[p.id];
              return (
                <Reveal key={p.id} delay={(i % 2) * 80} className={i === PINS.length - 1 ? "lg:col-span-2" : ""}>
                  <div className={`panel p-5 md:p-6 h-full transition-colors duration-300 ${sel !== undefined ? "border-jade/40" : ""}`}>
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-baseline gap-3">
                        <span className={`display text-xl ${sel !== undefined ? "text-jade" : "text-cyan"}`}>{p.id}</span>
                        <h3 className="display text-[15px] text-paper">{p.field}</h3>
                      </div>
                      {sel !== undefined && (
                        <span className="stamp stamp-gold text-[9px] !rotate-2">pinned</span>
                      )}
                    </div>
                    <p className="text-dim text-[12px] leading-relaxed mt-2">{p.why}</p>
                    <div className="grid sm:grid-cols-2 gap-2 mt-4">
                      {p.options.map((o, oi) => {
                        const active = sel === oi;
                        return (
                          <button
                            key={o.v}
                            onClick={() => setPin(p.id, oi, o.v)}
                            className={`text-left font-mono text-[11.5px] px-3 py-2.5 border transition-all duration-200 cursor-pointer ${
                              active
                                ? "border-jade/60 bg-jade/10 text-jade"
                                : "border-line bg-deep/50 text-fog hover:border-line2 hover:text-paper hover:-translate-y-0.5"
                            }`}
                          >
                            {active ? "◉ " : "○ "}
                            {o.v}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        {/* live binding */}
        <Reveal className="mt-6">
          <div className="panel p-6 md:p-8">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
              <div className="kicker">live binding — clauses write themselves as you pin</div>
              <span className={`font-mono text-[10px] tracking-[0.2em] ${dc.tone}`}>
                {answered}/{PINS.length} pins · {dc.name}
              </span>
            </div>
            {clauses.length === 0 ? (
              <p className="font-mono text-[12px] text-dim leading-relaxed">
                no clauses yet — the contract is unwritten.
                <br />
                <span className="text-fog">a definition this open is the risk the sheet exists to close.</span>
              </p>
            ) : (
              <div className="space-y-2.5">
                {clauses.map((c, i) => (
                  <div key={i} className="flex gap-3 items-start border-l-2 border-jade/50 bg-jade/5 px-4 py-3 stamp-in">
                    <span className="font-mono text-[10px] text-jade shrink-0 mt-0.5">§{i + 1}</span>
                    <p className="font-mono text-[12px] text-paper/90 leading-relaxed">{c}</p>
                  </div>
                ))}
              </div>
            )}
            {answered === PINS.length && (
              <div className="mt-5 flex items-center gap-4 flex-wrap border border-jade/40 bg-jade/10 px-5 py-4">
                <span className="stamp stamp-gold text-[10px] !rotate-0">binding v0.1 sealed</span>
                <p className="text-fog text-[13px] leading-relaxed flex-1 min-w-[240px]">
                  All five pins set — the module is now defined enough to build against. Ledger the binding, seed ORN-03's ground
                  truth, and run step 03.
                </p>
              </div>
            )}
          </div>
        </Reveal>

        {/* plan of action */}
        <div className="mt-20">
          <Reveal>
            <div className="flex items-center gap-4 mb-8">
              <div className="kicker">the course of action — four steps, exit-gated</div>
              <div className="flex-1 h-px bg-line" />
              <span className="font-mono text-[10px] text-dim">each step exits only when its criterion is met</span>
            </div>
          </Reveal>
          <div className="grid md:grid-cols-4 gap-px bg-line border hairline">
            {PLAN.map((s, i) => (
              <Reveal key={s.step} delay={i * 70} className="h-full">
                <div className="bg-panel p-5 h-full group hover:bg-raise transition-colors duration-300 relative">
                  <div className="display text-3xl text-cyan">{s.step}</div>
                  <h3 className="display text-[14px] text-paper mt-3 leading-snug">{s.name}</h3>
                  <div className="font-mono text-[10px] text-gold mt-2">owner ▸ {s.owner}</div>
                  <p className="text-fog text-[12px] leading-relaxed mt-3">{s.body}</p>
                  <div className="mt-4 pt-3 border-t hairline">
                    <div className="font-mono text-[9.5px] text-dim uppercase tracking-[0.14em]">exit criterion</div>
                    <div className="font-mono text-[10.5px] text-jade mt-1 leading-relaxed">{s.exit}</div>
                  </div>
                  {i < PLAN.length - 1 && (
                    <svg className="hidden md:block absolute top-1/2 -right-2.5 w-4 h-4 -translate-y-1/2 z-10 text-cyan/60" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                      <path d="M3 8h10M10 5l3 3-3 3" />
                    </svg>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* honesty */}
        <Reveal className="mt-8">
          <div className="border hairline bg-deep/50 p-5 flex flex-col md:flex-row gap-4 md:items-start">
            <span className="font-mono text-[11px] text-stamp tracking-widest shrink-0">HONESTY CLAUSE ▸</span>
            <p className="text-fog text-sm leading-relaxed">{HONESTY}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

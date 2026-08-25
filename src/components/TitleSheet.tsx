import { useState } from "react";
import { DWG, TICKER } from "../data/sia";
import { useSIA } from "../core/SIAContext";
import { Reveal } from "./Reveal";

const STAGES = [
  { k: "PERCEIVE", sys: "A1 · A2", note: "rank the world before spending budget on it" },
  { k: "PLAN", sys: "C1", note: "goal tree over ranked context" },
  { k: "ACT", sys: "C2 · B4", note: "dumb effector, versioned procedures" },
  { k: "OBSERVE", sys: "C2 → B2", note: "append episode, never edit" },
  { k: "CONSOLIDATE", sys: "D1 → B3", note: "failure lessons with recurrence predictions" },
  { k: "PROPOSE", sys: "D2", note: "self-changes at every permitted level" },
  { k: "VERIFY", sys: "C3 · D3", note: "evidence gate — nothing passes unmeasured" },
  { k: "INTEGRATE", sys: "D4", note: "ledger commits; rollback is an entry, not an erasure" },
];

const TONE: Record<string, string> = {
  "SHIPPABLE TODAY": "text-jade",
  "NEEDS ENV ACCESS": "text-sky",
  "OPEN RESEARCH": "text-stamp",
};

export default function TitleSheet() {
  const [sel, setSel] = useState(6); // start on VERIFY — the pivot
  const { record } = useSIA();
  const pick = (i: number, k: string) => {
    record("select", `loop-stage:${k}`);
    setSel(i);
  };
  const cx = 250;
  const cy = 250;
  const r = 148;
  const stage = STAGES[sel];

  return (
    <header id="boot" className="relative pt-24 md:pt-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        {/* drawing sheet */}
        <Reveal>
          <div className="sheet-frame crop bg-deep/40 px-5 py-6 md:px-10 md:py-8">
            {/* header strip */}
            <div className="flex items-center justify-between gap-4 flex-wrap border-b hairline pb-4 font-mono text-[10.5px] tracking-[0.22em] text-dim uppercase">
              <span>dwg {DWG.no} · cognitive architecture</span>
              <span className="hidden sm:inline">rev {DWG.rev}</span>
              <span className="hidden md:inline">scale {DWG.scale}</span>
              <span>sheet 1 / {DWG.sheets}</span>
            </div>

            <div className="grid lg:grid-cols-12 gap-10 mt-8 items-center">
              {/* schematic */}
              <div className="lg:col-span-6 order-2 lg:order-1">
                <svg viewBox="0 0 500 500" className="w-full max-w-[520px] mx-auto select-none" role="img" aria-label="The cognitive loop: eight stages inside a governance ring">
                  {/* outer governance ring */}
                  <g className="spin-rev" style={{ transformOrigin: "250px 250px" }}>
                    <circle cx={cx} cy={cy} r="212" fill="none" stroke="#ff5f4d" strokeWidth="1" strokeDasharray="3 9" opacity="0.5" />
                  </g>
                  <text x={cx} y="30" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono" fill="#ff5f4d" letterSpacing="3">
                    E · GOVERNANCE RING — E1 ENVELOPE / E2 META / E3 ANCHOR
                  </text>
                  {/* main loop ring */}
                  <circle cx={cx} cy={cy} r={r} fill="none" stroke="#2a4368" strokeWidth="1" />
                  <circle cx={cx} cy={cy} r={r} fill="none" stroke="#7fd9ea" strokeWidth="1.2" strokeDasharray="6 7" className="dashflow" opacity="0.7" />
                  {/* rotating head */}
                  <g className="spin-slow" style={{ transformOrigin: "250px 250px" }}>
                    <circle cx={cx + r} cy={cy} r="5" fill="#7fd9ea" className="pulse-dot" />
                  </g>
                  {/* stages */}
                  {STAGES.map((s, i) => {
                    const a = (i / STAGES.length) * Math.PI * 2 - Math.PI / 2;
                    const x = cx + r * Math.cos(a);
                    const y = cy + r * Math.sin(a);
                    const active = i === sel;
                    return (
                      <g key={s.k} onClick={() => pick(i, s.k)} className="cursor-pointer">
                        <rect
                          x={x - 46}
                          y={y - 15}
                          width="92"
                          height="30"
                          fill={active ? "rgba(127,217,234,0.14)" : "rgba(14,27,46,0.92)"}
                          stroke={active ? "#7fd9ea" : "#2a4368"}
                          strokeWidth={active ? 1.6 : 1}
                        />
                        <text
                          x={x}
                          y={y - 1}
                          textAnchor="middle"
                          fontSize="10"
                          fontFamily="Michroma"
                          fill={active ? "#7fd9ea" : "#94a9c4"}
                          letterSpacing="1.5"
                        >
                          {s.k}
                        </text>
                        <text x={x} y={y + 10} textAnchor="middle" fontSize="8" fontFamily="IBM Plex Mono" fill="#5c7492">
                          {s.sys}
                        </text>
                      </g>
                    );
                  })}
                  {/* center block */}
                  <rect x={cx - 78} y={cy - 52} width="156" height="104" fill="rgba(11,22,38,0.95)" stroke="#2a4368" strokeWidth="1" />
                  <text x={cx} y={cy - 26} textAnchor="middle" fontSize="17" fontFamily="Michroma" fill="#e9f1f7">
                    SIA-001
                  </text>
                  <text x={cx} y={cy - 8} textAnchor="middle" fontSize="8" fontFamily="IBM Plex Mono" fill="#7fd9ea" letterSpacing="2">
                    COGNITIVE LOOP
                  </text>
                  <text x={cx} y={cy + 10} textAnchor="middle" fontSize="8" fontFamily="IBM Plex Mono" fill="#5c7492">
                    5 planes · 14 subsystems
                  </text>
                  <text x={cx} y={cy + 26} textAnchor="middle" fontSize="8" fontFamily="IBM Plex Mono" fill="#5c7492">
                    1 ledger · 1 anchor
                  </text>
                  <text x={cx} y={cy + 42} textAnchor="middle" fontSize="8" fontFamily="IBM Plex Mono" fill="#f2c14e">
                    rev {DWG.rev} — first of kind
                  </text>
                </svg>
                <div className="mt-2 border hairline bg-panel/60 px-4 py-3 flex items-center gap-3 font-mono text-[11px]">
                  <span className="text-cyan shrink-0">{stage.k} ▸</span>
                  <span className="text-fog">{stage.note}</span>
                  <span className="ml-auto text-dim shrink-0 hidden sm:inline">{stage.sys}</span>
                </div>
              </div>

              {/* title side */}
              <div className="lg:col-span-6 order-1 lg:order-2">
                <div className="kicker text-cyan">engineering drawing · five planes · fourteen subsystems</div>
                <h1 className="display mt-6 text-[1.9rem] leading-[1.12] sm:text-5xl xl:text-[3.3rem]">
                  SELF-IMPROVING
                  <br />
                  <span className="text-cyan">AGENT</span>
                  <span className="text-dim">,</span>
                  <br />
                  <span className="text-[0.62em] text-fog">COMPLETE ARCHITECTURE</span>
                </h1>
                <div className="mt-6 flex flex-wrap gap-3 items-center">
                  <span className="stamp text-[11px]">rev 0.0.3</span>
                  <span className="stamp text-[11px]">substrate: api-only</span>
                  <span className="stamp stamp-gold text-[11px]">do not climb past L3 alone</span>
                </div>
                <p className="mt-7 text-fog leading-relaxed max-w-xl text-[15px] md:text-base">
                  A first-revision drawing for a self-improving agent, assembled from four forensically-read codebases:
                  autoresearch's budgeted loop, SkillRL's skill ledger, learn-anything's curriculum, argus's
                  evidence-gated runtime. Every subsystem carries its interface, its inner loop, its failure modes —
                  and an honest stamp for what is shippable today versus what is still research.{" "}
                  <span className="text-paper">The pivot is C3, the verifier:</span> nothing improves unless something
                  independent can say it did.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a href="#architecture" className="btn btn-solid">
                    Read the drawing <span aria-hidden>↓</span>
                  </a>
                  <a href="#epistemics" className="btn">
                    What's still missing <span aria-hidden>▸</span>
                  </a>
                </div>
              </div>
            </div>

            {/* title block */}
            <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-px bg-line border hairline font-mono text-[10px]">
              {[
                { l: "project", v: "SELF-IMPROVING AGENT" },
                { l: "dwg no", v: DWG.no },
                { l: "rev", v: DWG.rev },
                { l: "scale", v: DWG.scale },
                { l: "drafter", v: DWG.drafter },
                { l: "date", v: DWG.date },
                { l: "status", v: DWG.status, tone: "text-stamp" },
              ].map((c) => (
                <div key={c.l} className="bg-deep px-3 py-2.5">
                  <div className="text-dim tracking-[0.18em] uppercase text-[9px]">{c.l}</div>
                  <div className={`mt-1 ${c.tone ?? "text-paper"}`}>{c.v}</div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>

      {/* subsystem ticker */}
      <div className="mt-14 md:mt-16 border-y hairline bg-deep/60 overflow-hidden">
        <div className="ticker-track py-3">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0">
              {TICKER.map((t, i) => (
                <span key={`${dup}-${i}`} className="font-mono text-[11px] tracking-wider px-6 whitespace-nowrap">
                  <span className="text-cyan">{t.code}</span>
                  <span className="text-paper/85"> {t.name}</span>
                  <span className={`ml-2 ${TONE[t.status]}`}>◍ {t.status.toLowerCase()}</span>
                  <span className="text-dim"> ···· </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}

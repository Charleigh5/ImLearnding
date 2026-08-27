import { useMemo, useState } from "react";
import { Highlight } from "../lib/highlight";
import { useSIA } from "../core/SIAContext";
import {
  CASES,
  PASS_THRESHOLD,
  PHASES,
  RISKS,
  RUBRIC_DIMS,
  SCHEMA,
  SCHOOLS,
  SYNTHESIS,
  WIRING,
  graderStats,
} from "../data/req04";
import { Reveal, SectionHead } from "./Reveal";

function mean(a: number[]) {
  return a.reduce((x, y) => x + y, 0) / a.length;
}

function GradingBench() {
  const { record } = useSIA();
  const [active, setActive] = useState(0);
  const [grades, setGrades] = useState<Record<string, number[]>>(() =>
    Object.fromEntries(CASES.map((c) => [c.id, [3, 3, 3, 3]]))
  );
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});

  const c = CASES[active];
  const g = grades[c.id];
  const done = submitted[c.id];
  const userMean = mean(g);
  const refMean = mean(c.ref);
  const userVerdict = userMean >= PASS_THRESHOLD ? "PASS" : "FAIL";
  const refVerdict = refMean >= PASS_THRESHOLD ? "PASS" : "FAIL";
  const meanDelta = mean(g.map((v, i) => Math.abs(v - c.ref[i])));
  const protocolStamp = userVerdict === refVerdict && meanDelta <= 1 ? "MATCH" : "ADJUDICATE";

  const cohort = useMemo(() => {
    const pairs = CASES.filter((cs) => submitted[cs.id]).map((cs) => ({ user: grades[cs.id], ref: cs.ref }));
    return graderStats(pairs);
  }, [submitted, grades]);
  const gradedCount = CASES.filter((cs) => submitted[cs.id]).length;

  const submit = () => {
    if (done) return;
    setSubmitted((s) => ({ ...s, [c.id]: true }));
    record("verdict", `req04:${c.id}`, {
      detail: JSON.stringify({ user: g, ref: c.ref, verdict: userVerdict, protocol: protocolStamp }),
    });
  };

  return (
    <Reveal>
      <div className="panel p-5 md:p-8">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
          <div className="kicker">grading bench — blind-grade the specimens, then meet grader R</div>
          <div className="flex gap-2">
            {CASES.map((cs, i) => (
              <button
                key={cs.id}
                onClick={() => setActive(i)}
                className={`font-mono text-[10.5px] px-3 py-2 border transition-all duration-200 cursor-pointer ${
                  i === active
                    ? "border-cyan text-cyan bg-cyan/10"
                    : submitted[cs.id]
                    ? "border-jade/50 text-jade hover:border-jade"
                    : "border-line text-fog hover:border-line2 hover:text-paper"
                }`}
              >
                {cs.id.replace("case-", "specimen ")}
                {submitted[cs.id] ? " ✓" : ""}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* case card */}
          <div className="lg:col-span-6">
            <div className="border hairline bg-deep/60 p-5 md:p-6 h-full flex flex-col">
              <div className="flex items-center justify-between gap-3">
                <span className="display text-lg text-paper">{c.title}</span>
                <span className="font-mono text-[9.5px] text-dim tracking-[0.16em] uppercase">blind · author hidden</span>
              </div>
              <div className="mt-4">
                <div className="font-mono text-[9.5px] text-cyan tracking-[0.2em] uppercase mb-1.5">query</div>
                <p className="text-fog text-[13px] leading-relaxed">{c.query}</p>
              </div>
              <div className="mt-4">
                <div className="font-mono text-[9.5px] text-cyan tracking-[0.2em] uppercase mb-1.5">response under review</div>
                <p className="text-paper/85 text-[13px] leading-relaxed border-l-2 border-line2 pl-3">{c.excerpt}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {c.tags.map((t) => (
                  <span key={t} className="font-mono text-[9.5px] px-2 py-1 border hairline text-dim">
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-auto pt-5">
                <div className="font-mono text-[10px] text-dim leading-relaxed">
                  // these are real turns from this session. one of them is the failure
                  <br />// that taught the series its discipline. grade them anyway.
                </div>
              </div>
            </div>
          </div>

          {/* rubric */}
          <div className="lg:col-span-6">
            <div className="space-y-5">
              {RUBRIC_DIMS.map((d, di) => (
                <div key={d.key} className="border hairline bg-deep/40 p-4">
                  <div className="flex items-baseline justify-between gap-3 flex-wrap">
                    <span className="display text-[13.5px] text-paper">{d.name}</span>
                    <span className={`font-mono text-xl ${done ? "text-dim" : "text-cyan"}`}>{g[di]}</span>
                  </div>
                  <p className="text-dim text-[11.5px] mt-0.5">{d.question}</p>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    step={1}
                    value={g[di]}
                    disabled={done}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setGrades((gr) => ({ ...gr, [c.id]: gr[c.id].map((x, xi) => (xi === di ? v : x)) }));
                    }}
                    className="w-full mt-3 accent-[#7fd9ea] disabled:opacity-40"
                    aria-label={`${d.name} score`}
                  />
                  <div className="flex justify-between font-mono text-[9px] text-dim mt-1">
                    <span>1</span>
                    <span>5</span>
                  </div>
                  <div className={`mt-2 font-mono text-[10.5px] leading-relaxed ${done ? "text-dim" : "text-fog"}`}>
                    ▸ {d.anchors[g[di] - 1]}
                  </div>
                  {done && (
                    <div className="mt-2 border-t border-line/60 pt-2 flex gap-3 items-start">
                      <span className={`font-mono text-[11px] shrink-0 ${c.ref[di] === g[di] ? "text-jade" : Math.abs(c.ref[di] - g[di]) === 1 ? "text-gold" : "text-stamp"}`}>
                        R: {c.ref[di]}
                      </span>
                      <span className="text-dim text-[10.5px] leading-relaxed">{c.refNotes[di]}</span>
                    </div>
                  )}
                </div>
              ))}

              <div className="flex items-center gap-4 flex-wrap">
                {!done ? (
                  <button onClick={submit} className="btn btn-solid">
                    submit blind grade <span aria-hidden>⚖</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className={`stamp stamp-in text-[11px] ${userVerdict === "PASS" ? "" : ""}`} style={userVerdict === "PASS" ? { color: "#3ad6a0", borderColor: "#3ad6a0" } : undefined}>
                      case {userVerdict.toLowerCase()}
                    </span>
                    <span
                      className="stamp stamp-in text-[11px]"
                      style={
                        protocolStamp === "MATCH"
                          ? { color: "#3ad6a0", borderColor: "#3ad6a0", transform: "rotate(4deg)" }
                          : { color: "#f2c14e", borderColor: "#f2c14e", transform: "rotate(4deg)" }
                      }
                    >
                      {protocolStamp === "MATCH" ? "agrees with R" : "send to adjudication"}
                    </span>
                    <span className="font-mono text-[10px] text-dim">
                      mean {userMean.toFixed(2)} vs R {refMean.toFixed(2)} · pass line {PASS_THRESHOLD}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* cohort calibration */}
        <div className="mt-8 border hairline bg-deep/50 p-5 flex flex-col md:flex-row md:items-center gap-4">
          <span className="font-mono text-[11px] text-cyan tracking-widest shrink-0">CALIBRATION READOUT ▸</span>
          {gradedCount === 0 && (
            <p className="text-fog text-[13px] leading-relaxed">
              grade the three specimens blind — the reference grader (R, the drafter of this drawing) stays hidden until
              you commit. Your agreement with R is the miniature of the whole protocol: κ over every (case × dimension)
              cell, agree = |Δ| ≤ 1.
            </p>
          )}
          {gradedCount > 0 && (
            <p className="text-fog text-[13px] leading-relaxed">
              {gradedCount}/3 specimens graded · cell agreement {(cohort.po * 100).toFixed(0)}%
              {cohort.kappa !== null && (
                <>
                  {" "}
                  · Cohen's κ = <span className={cohort.kappa >= 0.61 ? "text-jade font-mono" : "text-gold font-mono"}>{cohort.kappa.toFixed(2)}</span>
                </>
              )}{" "}
              {gradedCount === 3 && (
                <span className="text-dim">
                  — production-ready is κ &gt; 0.6; below it, the rubric anchors need sharpening, not more cases. that sentence is the entire plan.
                </span>
              )}
            </p>
          )}
          <span className="md:ml-auto font-mono text-[10px] text-dim shrink-0">
            grades stream to the ledger → sheet 04
          </span>
        </div>
      </div>
    </Reveal>
  );
}

export default function Req04Plan() {
  return (
    <section id="req04" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          sheet="05"
          kicker="req-04 · ground-truth plan"
          tone="text-cyan"
          title={
            <>
              Two hundred cases, four dimensions,
              <br />
              one rule: <span className="text-cyan">agreement is the currency.</span>
            </>
          }
          sub="The research session read the evaluation-methods literature the plan has to stand on — Zheng et al. 2023 on judge bias, Prometheus and G-Eval on rubric judges, Novikova 2017 on the human-agreement ceiling, Landis–Koch on what “substantial” means. The plan below is six phases from seed to maintenance, and it opens where ground truth actually lives: a grading bench. Grade the three real specimens blind; your agreement with the reference grader is the protocol, miniaturized."
        />

        <GradingBench />

        {/* four schools */}
        <div className="mt-20">
          <Reveal>
            <div className="flex items-center gap-4 mb-8">
              <div className="kicker">the research session — four schools of ground truth</div>
              <div className="flex-1 h-px bg-line" />
              <span className="font-mono text-[10px] text-dim">none sufficient alone</span>
            </div>
          </Reveal>
          <div className="grid md:grid-cols-2 gap-4">
            {SCHOOLS.map((s, i) => (
              <Reveal key={s.n} delay={(i % 2) * 90}>
                <div className="group panel p-5 md:p-6 h-full border-l-2 border-l-line2 hover:border-l-cyan transition-colors duration-300">
                  <div className="flex items-baseline gap-4">
                    <span className="display text-3xl text-cyan">{s.n}</span>
                    <div>
                      <h3 className="display text-[16px] text-paper group-hover:text-cyan transition-colors duration-300">{s.name}</h3>
                      <div className="font-mono text-[10px] text-dim mt-1">{s.exemplars}</div>
                    </div>
                  </div>
                  <div className="mt-4 space-y-3">
                    <p className="text-fog text-[13px] leading-relaxed">
                      <span className="font-mono text-[9.5px] text-jade tracking-[0.18em] mr-2">STRENGTH</span>
                      {s.strength}
                    </p>
                    <p className="text-fog text-[13px] leading-relaxed">
                      <span className="font-mono text-[9.5px] text-stamp tracking-[0.18em] mr-2">WEAKNESS</span>
                      {s.weakness}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={120} className="mt-6">
            <div className="border hairline bg-deep/50 p-5 flex flex-col md:flex-row gap-4 md:items-center">
              <span className="font-mono text-[11px] text-cyan tracking-widest shrink-0">SYNTHESIS ▸</span>
              <p className="text-fog text-[13.5px] leading-relaxed">{SYNTHESIS}</p>
            </div>
          </Reveal>
        </div>

        {/* phases */}
        <div className="mt-20">
          <Reveal>
            <div className="flex items-center gap-4 mb-10">
              <div className="kicker">the plan — six phases, seed to maintenance</div>
              <div className="flex-1 h-px bg-line" />
              <span className="font-mono text-[10px] text-dim">each phase exits on evidence, not elapsed time</span>
            </div>
          </Reveal>
          <div className="relative">
            <svg className="absolute left-[27px] top-4 bottom-4 w-px h-[calc(100%-32px)] hidden md:block" aria-hidden>
              <line x1="0.5" y1="0" x2="0.5" y2="100%" stroke="#2a4368" strokeWidth="1" strokeDasharray="4 6" className="dashflow" />
            </svg>
            <div className="space-y-5">
              {PHASES.map((ph, i) => (
                <Reveal key={ph.p} delay={i * 60}>
                  <div className="md:pl-20 relative group">
                    <div className="hidden md:flex absolute left-0 top-1 w-14 h-14 border border-line2 bg-deep items-center justify-center group-hover:border-cyan/60 transition-colors duration-300">
                      <span className="display text-[15px] text-cyan">{ph.p}</span>
                    </div>
                    <div className="panel p-5 md:p-6 transition-all duration-300 hover:border-line2 hover:-translate-y-0.5">
                      <div className="flex items-baseline justify-between gap-3 flex-wrap">
                        <h3 className="display text-[17px] md:text-xl text-paper">
                          <span className="md:hidden text-cyan mr-2">{ph.p}</span>
                          {ph.name}
                        </h3>
                        <div className="flex gap-2 flex-wrap">
                          <span className="font-mono text-[9.5px] px-2 py-1 border border-jade/40 bg-jade/10 text-jade">{ph.artifacts}</span>
                          <span className="font-mono text-[9.5px] px-2 py-1 border hairline text-fog">owner: {ph.owner}</span>
                        </div>
                      </div>
                      <p className="text-fog text-[13.5px] leading-relaxed mt-3">{ph.body}</p>
                      <div className="mt-3 pt-3 border-t hairline font-mono text-[10.5px] text-gold">
                        EXIT ▸ {ph.exit}
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* rubric + schema */}
        <div className="grid lg:grid-cols-12 gap-6 mt-20">
          <Reveal dir="rv-l" className="lg:col-span-7">
            <div className="panel p-5 md:p-7 h-full">
              <div className="kicker mb-5">case schema v1 — every ground-truth atom</div>
              <pre className="codebox p-4 md:p-5 overflow-x-auto scroll-slim bg-deep/70 border hairline">
                <code>
                  <Highlight code={SCHEMA} />
                </code>
              </pre>
              <p className="font-mono text-[10.5px] text-dim mt-4 leading-relaxed">
                // split is trichotomous by law: calibration trains the judge, production grades the
                <br />// system, canary watches for leakage — and never mixes with the other two.
              </p>
            </div>
          </Reveal>
          <Reveal dir="rv-r" delay={100} className="lg:col-span-5">
            <div className="panel p-5 md:p-7 h-full">
              <div className="kicker mb-5">threshold wiring — eval set → kernel</div>
              <div className="space-y-3">
                {WIRING.map((w) => (
                  <div key={w.from} className="border hairline bg-deep/50 p-4 hover:border-line2 transition-colors duration-200">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-[11px] text-cyan">{w.from}</span>
                      <span className={`font-mono text-[8.5px] tracking-[0.14em] px-1.5 py-0.5 border ${w.live ? "border-jade/50 bg-jade/10 text-jade" : "border-gold/50 bg-gold/10 text-gold"}`}>
                        {w.live ? "LIVE PATH EXISTS" : "SPECIFIED"}
                      </span>
                    </div>
                    <p className="text-fog text-[12px] leading-relaxed mt-2">→ {w.to}</p>
                  </div>
                ))}
              </div>
              <p className="font-mono text-[10.5px] text-dim mt-5 leading-relaxed">
                // “live path exists” = sheet 04 already writes that event type.
                <br />// req-04 doesn't invent plumbing — it fills it with your ground truth.
              </p>
            </div>
          </Reveal>
        </div>

        {/* risks */}
        <div className="mt-20">
          <Reveal>
            <div className="flex items-center gap-4 mb-8">
              <div className="kicker text-stamp">risk register — how a ground-truth set dies</div>
              <div className="flex-1 h-px bg-line" />
              <span className="font-mono text-[10px] text-dim">each with its guard</span>
            </div>
          </Reveal>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-line border hairline">
            {RISKS.map((r, i) => (
              <Reveal key={r.r} delay={(i % 3) * 70} className="h-full">
                <div className="bg-panel p-5 h-full group hover:bg-raise transition-colors duration-300">
                  <div className="display text-[15px] text-paper group-hover:text-stamp transition-colors duration-300">{r.r}</div>
                  <p className="text-fog text-[12.5px] leading-relaxed mt-2">{r.detail}</p>
                  <div className="mt-3 pt-3 border-t hairline">
                    <span className="font-mono text-[9.5px] text-jade tracking-[0.18em]">GUARD ▸ </span>
                    <span className="text-fog text-[12px] leading-relaxed">{r.guard}</span>
                  </div>
                </div>
              </Reveal>
            ))}
            <Reveal delay={210} className="h-full">
              <div className="bg-deep p-5 h-full flex flex-col justify-center">
                <p className="font-mono text-[11.5px] text-fog leading-relaxed">
                  <span className="text-cyan">$ the shortest honest summary:</span>
                  <br />
                  <br />
                  grade 200 cases twice, blind.
                  <br />
                  calibrate a judge on the disagreement.
                  <br />
                  let its verdicts set the kernel's thresholds.
                  <br />
                  retire anything the canary catches.
                  <br />
                  <br />
                  <span className="text-dim">// everything else on this sheet is commentary.</span>
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

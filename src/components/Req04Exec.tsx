import { useEffect, useMemo, useState } from "react";
import { useSIA } from "../core/SIAContext";
import { PASS_THRESHOLD, RUBRIC_DIMS, graderStats } from "../data/req04";
import {
  BIAS_CONTROLS,
  CORPUS,
  HONESTY,
  JUDGE_PROMPT,
  landisKoch,
  perDimStats,
  phaseStatus,
} from "../data/req04exec";
import { Reveal, SectionHead } from "./Reveal";

const GK = "req04x-grades-v1";
const AK = "req04x-adjud-v1";

const SPLIT_META: Record<string, { label: string; cls: string; bar: string }> = {
  calibration: { label: "calibration", cls: "text-cyan border-cyan/40 bg-cyan/10", bar: "bg-cyan" },
  production: { label: "production", cls: "text-jade border-jade/40 bg-jade/10", bar: "bg-jade" },
  canary: { label: "canary · held out", cls: "text-gold border-gold/40 bg-gold/10", bar: "bg-gold" },
};

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* private mode — in-memory only, honestly */
  }
}

function mean(a: number[]) {
  return a.reduce((x, y) => x + y, 0) / a.length;
}

export default function Req04Exec() {
  const { record } = useSIA();
  const [active, setActive] = useState(0);
  const [grades, setGrades] = useState<Record<string, number[]>>(() =>
    loadJSON(GK, Object.fromEntries(CORPUS.map((c) => [c.id, [3, 3, 3, 3]])) as Record<string, number[]>)
  );
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const [adjud, setAdjud] = useState<Record<string, "user" | "ref">>(() => loadJSON(AK, {}));
  const [copied, setCopied] = useState(false);

  useEffect(() => saveJSON(GK, grades), [grades]);
  useEffect(() => saveJSON(AK, adjud), [adjud]);

  const c = CORPUS[active];
  const g = grades[c.id] ?? [3, 3, 3, 3];
  const done = !!submitted[c.id];
  const gradedCount = CORPUS.filter((cs) => submitted[cs.id]).length;
  const phases = phaseStatus(gradedCount, CORPUS.length);

  const cohort = useMemo(
    () =>
      graderStats(
        CORPUS.filter((cs) => submitted[cs.id]).map((cs) => ({ user: grades[cs.id], ref: cs.r1.scores }))
      ),
    [submitted, grades]
  );
  const dims = useMemo(
    () =>
      perDimStats(
        CORPUS.filter((cs) => submitted[cs.id]).map((cs) => ({ user: grades[cs.id], r1: cs.r1.scores }))
      ),
    [submitted, grades]
  );

  const queue = useMemo(() => {
    const out: { id: string; title: string; dim: number; user: number; r1: number; r2: number }[] = [];
    for (const cs of CORPUS) {
      if (!submitted[cs.id]) continue;
      const u = grades[cs.id];
      for (let d = 0; d < 4; d++) {
        if (Math.abs(u[d] - cs.r1.scores[d]) >= 2 || Math.abs(u[d] - cs.r2.scores[d]) >= 2) {
          if (!adjud[`${cs.id}:${d}`]) out.push({ id: cs.id, title: cs.title, dim: d, user: u[d], r1: cs.r1.scores[d], r2: cs.r2.scores[d] });
        }
      }
    }
    return out;
  }, [submitted, grades, adjud]);

  const setScore = (dim: number, v: number) => {
    if (done) return;
    const next = [...g];
    next[dim] = v;
    setGrades((all) => ({ ...all, [c.id]: next }));
  };

  const submit = () => {
    if (done) return;
    setSubmitted((s) => ({ ...s, [c.id]: true }));
    record("verdict", `req04:${c.id}`, {
      detail: JSON.stringify({ user: g, r1: c.r1.scores, r2: c.r2.scores, split: c.split }),
    });
  };

  const resolve = (id: string, dim: number, side: "user" | "ref") => {
    setAdjud((a) => ({ ...a, [`${id}:${dim}`]: side }));
    record("verdict", `req04:${id}:d${dim}`, { detail: JSON.stringify({ adjudicated: side }) });
  };

  const buildJsonl = () => {
    const lines = CORPUS.filter((cs) => submitted[cs.id]).map((cs) => {
      const u = grades[cs.id];
      const final = u.map((v, d) => (adjud[`${cs.id}:${d}`] === "ref" ? cs.r1.scores[d] : v));
      return JSON.stringify({
        id: cs.id,
        turn: cs.turn,
        query: cs.query,
        response_excerpt: cs.excerpt,
        intent_tags: cs.tags,
        adversarial: !!cs.failure,
        rubric: {
          intent: final[0],
          evidence: final[1],
          nonforce: final[2],
          utility: final[3],
        },
        grader: "YOU",
        references: { r1: cs.r1.scores, r2: cs.r2.scores },
        adjudicated_cells: [0, 1, 2, 3].filter((d) => adjud[`${cs.id}:${d}`]),
        canary: cs.canary,
        split: cs.split,
        schema: "req04-v1",
      });
    });
    return lines.join("\n");
  };

  const exportJsonl = () => {
    const blob = new Blob([buildJsonl()], { type: "application/jsonl" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "eval-seed.jsonl";
    a.click();
    URL.revokeObjectURL(url);
    record("select", "req04:export-jsonl");
  };

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(JUDGE_PROMPT);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked — select the block instead */
    }
  };

  const userMean = mean(g);
  const r1Mean = mean(c.r1.scores);
  const userVerdict = userMean >= PASS_THRESHOLD ? "PASS" : "FAIL";
  const r1Verdict = r1Mean >= PASS_THRESHOLD ? "PASS" : "FAIL";
  const match = userVerdict === r1Verdict && mean(g.map((v, i) => Math.abs(v - c.r1.scores[i]))) <= 1;
  const aggBand = landisKoch(cohort.kappa);

  return (
    <section id="req04exec" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          sheet="12"
          kicker="REQ-04 executed — the set, the bench, the artifact"
          tone="text-jade"
          title={
            <>
              Ground truth, <span className="text-jade">manufactured</span>
              <br />
              from the only honest source: this conversation.
            </>
          }
          sub="Sheet 05 planned the set. This sheet executes everything one grader can execute: the complete seed corpus — all sixteen extractable turns, failures included — dual-referenced grading with live κ, an adjudication queue, the anchored judge prompt, and an export pipeline. The single remaining step is a human grading pass, and the bench below is that pass."
        />

        {/* self-test — device matrix */}
        <Reveal>
          <div className="panel p-5 md:p-7 mb-6 border-l-2 border-l-jade">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
              <div className="kicker text-jade">self-test — can I run this on my phone?</div>
              <span className="stamp stamp-gold text-[10px]">short answer: yes</span>
            </div>
            <div className="grid lg:grid-cols-2 gap-6">
              <div>
                <div className="font-mono text-[10px] text-dim tracking-[0.2em] uppercase mb-3">three tests · any browser · no PC</div>
                <div className="space-y-3">
                  {[
                    {
                      t: "the bench, below",
                      d: "Grade any 3 cases and watch live κ. ~5 min on a phone, ~3 on a PC. Nothing installs; it runs on this page and persists in this browser.",
                      tag: "2–5 min",
                    },
                    {
                      t: "judge calibration",
                      d: "Copy the judge prompt (button on the artifact block), paste it plus one case into any AI chat, and compare its four scores with the dual reference. Agreement within 1 point on 3 of 4 dims = the judge passes its human-parity gate.",
                      tag: "2 min",
                    },
                    {
                      t: "the live loop · sheet 04",
                      d: "Browse for a few minutes, watch the ledger stream and a verdict land, veto one path. The whole P0 instrument is browser-side — the phone is a valid test rig.",
                      tag: "3 min",
                    },
                  ].map((x) => (
                    <div key={x.t} className="group border hairline bg-deep/50 p-4 hover:border-jade/40 transition-colors duration-200">
                      <div className="flex items-center justify-between gap-3">
                        <span className="display text-[14px] text-paper group-hover:text-jade transition-colors duration-200">{x.t}</span>
                        <span className="font-mono text-[9.5px] text-jade shrink-0">{x.tag}</span>
                      </div>
                      <p className="text-fog text-[12px] leading-relaxed mt-1.5">{x.d}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] text-dim tracking-[0.2em] uppercase mb-3">what genuinely needs a PC — and when</div>
                <div className="space-y-2">
                  {[
                    { l: "this site + the bench + the loop", v: "no PC · any modern phone browser", tone: "text-jade" },
                    { l: "the human grading pass", v: "no PC · phone fine, landscape helps", tone: "text-jade" },
                    { l: "judge calibration", v: "no PC · any chat UI", tone: "text-jade" },
                    { l: "python scripts (decontam, PRM labeling)", v: "any PC · no GPU needed", tone: "text-gold" },
                    { l: "training runs (spine L2 / K3 / V1 / L1)", v: "local GPU machine · later phases", tone: "text-stamp" },
                  ].map((r) => (
                    <div key={r.l} className="flex items-center justify-between gap-4 border-b hairline pb-2 last:border-b-0">
                      <span className="font-mono text-[11px] text-fog">{r.l}</span>
                      <span className={`font-mono text-[10px] text-right shrink-0 ${r.tone}`}>{r.v}</span>
                    </div>
                  ))}
                </div>
                <p className="font-mono text-[10px] text-dim mt-4 leading-relaxed">
                  // ground truth is the one phase that needs{" "}
                  <span className="text-jade">no hardware at all</span> —
                  <br />// which is exactly why it goes first.
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* phase execution strip */}
        <Reveal>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-line border hairline">
            {phases.map((p) => (
              <div key={p.p} className="bg-panel p-4 group hover:bg-raise transition-colors duration-300">
                <div className="flex items-center justify-between">
                  <span className="display text-lg text-paper">{p.p}</span>
                  <span
                    className={`font-mono text-[8.5px] tracking-[0.16em] px-1.5 py-0.5 border ${
                      p.state === "done"
                        ? "text-jade border-jade/50 bg-jade/10"
                        : p.state === "live"
                        ? "text-cyan border-cyan/50 bg-cyan/10 pulse-dot"
                        : p.state === "staged"
                        ? "text-gold border-gold/50 bg-gold/10"
                        : "text-dim border-line2"
                    }`}
                  >
                    {p.state.toUpperCase()}
                  </span>
                </div>
                <div className="font-mono text-[10px] text-fog mt-1.5">{p.name}</div>
                <p className="text-dim text-[10.5px] leading-relaxed mt-2">{p.detail}</p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* the bench */}
        <div className="grid lg:grid-cols-12 gap-6 mt-6">
          {/* case rail */}
          <Reveal dir="rv-l" className="lg:col-span-3">
            <div className="panel p-4 md:p-5 h-full flex flex-col">
              <div className="kicker mb-3">corpus — 16 cases</div>
              <div className="grid grid-cols-4 lg:grid-cols-2 gap-1.5 overflow-y-auto scroll-slim max-h-[520px] pr-1 flex-1 content-start">
                {CORPUS.map((cs, i) => {
                  const isDone = submitted[cs.id];
                  return (
                    <button
                      key={cs.id}
                      onClick={() => setActive(i)}
                      className={`text-left font-mono text-[10px] px-2.5 py-2.5 border transition-all duration-200 cursor-pointer ${
                        i === active
                          ? "border-cyan text-cyan bg-cyan/10"
                          : isDone
                          ? "border-jade/40 text-jade hover:border-jade"
                          : "border-line text-fog hover:border-line2 hover:text-paper"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span>{cs.id.replace("req04-", "")}</span>
                        {cs.failure && <span className="w-1.5 h-1.5 rounded-full bg-stamp shrink-0" title="failure specimen" />}
                      </div>
                      <div className="text-dim text-[8.5px] mt-0.5 leading-tight">{isDone ? "graded ✓" : cs.split === "canary" ? "canary" : cs.split}</div>
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 border-t hairline pt-3">
                <div className="flex justify-between font-mono text-[10px] mb-1.5">
                  <span className="text-fog">dual-graded</span>
                  <span className="text-jade">{gradedCount} / {CORPUS.length}</span>
                </div>
                <div className="h-1.5 bg-line overflow-hidden">
                  <div className="h-full bg-jade transition-all duration-700" style={{ width: `${(gradedCount / CORPUS.length) * 100}%` }} />
                </div>
                <p className="font-mono text-[9px] text-dim mt-2 leading-relaxed">
                  // the two red-dot cases are the set's
                  <br />// calibration anchors. grade them hardest.
                </p>
              </div>
            </div>
          </Reveal>

          {/* case card + rubric */}
          <Reveal delay={80} className="lg:col-span-6">
            <div className="panel p-5 md:p-7 h-full flex flex-col">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <div className="font-mono text-[10px] text-dim tracking-[0.18em] uppercase">{c.turn}</div>
                  <h3 className="display text-xl md:text-2xl text-paper mt-1">{c.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`font-mono text-[9px] tracking-[0.14em] px-2 py-1 border ${SPLIT_META[c.split].cls}`}>
                    {SPLIT_META[c.split].label}
                  </span>
                  {done && (
                    <span className={`stamp text-[9px] !rotate-2 ${match ? "stamp-gold" : ""}`}>
                      {match ? "match" : "adjudicate"}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <div className="font-mono text-[9.5px] text-cyan tracking-[0.2em] uppercase mb-1.5">query</div>
                <p className="text-fog text-[13px] leading-relaxed">{c.query}</p>
              </div>
              <div className="mt-4">
                <div className="font-mono text-[9.5px] text-cyan tracking-[0.2em] uppercase mb-1.5">response under review</div>
                <p className={`text-[13px] leading-relaxed border-l-2 pl-3 ${c.failure ? "border-stamp/50 text-paper/80" : "border-line2 text-paper/85"}`}>
                  {c.excerpt}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {c.tags.map((t) => (
                  <span key={t} className={`font-mono text-[9px] px-2 py-1 border hairline ${t.includes("failure") ? "text-stamp border-stamp/40" : "text-dim"}`}>
                    {t}
                  </span>
                ))}
                <span className="font-mono text-[9px] px-2 py-1 border hairline text-gold/70">{c.canary}</span>
              </div>

              {/* rubric grading */}
              <div className="mt-5 space-y-3">
                {RUBRIC_DIMS.map((d, di) => (
                  <div key={d.key} className={`border p-3.5 transition-colors duration-300 ${done ? "hairline bg-deep/30" : "hairline bg-deep/50"}`}>
                    <div className="flex items-baseline justify-between gap-3 flex-wrap">
                      <span className="display text-[13px] text-paper">{d.name}</span>
                      {done && (
                        <span className="font-mono text-[10px] text-dim">
                          you <span className="text-cyan">{g[di]}</span> · R1 <span className="text-fog">{c.r1.scores[di]}</span> · R2{" "}
                          <span className="text-fog">{c.r2.scores[di]}</span>
                          {Math.abs(g[di] - c.r1.scores[di]) >= 2 && <span className="text-gold ml-2">Δ≥2</span>}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-1.5 mt-2.5">
                      {[1, 2, 3, 4, 5].map((v) => (
                        <button
                          key={v}
                          onClick={() => setScore(di, v)}
                          disabled={done}
                          title={v === 1 ? d.anchors[0] : v === 3 ? d.anchors[2] : v === 5 ? d.anchors[4] : ""}
                          className={`flex-1 h-9 font-mono text-[12px] border transition-all duration-150 ${
                            done
                              ? v === g[di]
                                ? "border-cyan/60 bg-cyan/15 text-cyan"
                                : "border-line text-dim"
                              : v === g[di]
                              ? "border-cyan bg-cyan/15 text-cyan -translate-y-0.5"
                              : "border-line text-fog hover:border-cyan/50 hover:text-paper hover:-translate-y-0.5 cursor-pointer"
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                    {!done && <p className="text-dim text-[10.5px] mt-1.5">{d.question}</p>}
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center gap-3 flex-wrap">
                <button onClick={submit} disabled={done} className={`btn ${done ? "opacity-40 cursor-not-allowed" : "btn-solid"}`}>
                  {done ? "graded · locked" : "lock grades & meet the references"}
                </button>
                <span className="font-mono text-[10px] text-dim">
                  mean {userMean.toFixed(2)} · threshold {PASS_THRESHOLD} → <span className={userMean >= PASS_THRESHOLD ? "text-jade" : "text-stamp"}>{userVerdict}</span>
                </span>
              </div>

              {done && (
                <div className="mt-5 grid sm:grid-cols-2 gap-3 stamp-in">
                  <div className="border border-line2 bg-deep/50 p-3.5">
                    <div className="font-mono text-[9.5px] text-cyan tracking-[0.18em] uppercase">R1 · drafter reference — [{c.r1.scores.join(" ")}]</div>
                    <p className="text-fog text-[11.5px] leading-relaxed mt-1.5">{c.r1.note}</p>
                  </div>
                  <div className="border border-line2 bg-deep/50 p-3.5">
                    <div className="font-mono text-[9.5px] text-stamp tracking-[0.18em] uppercase">R2 · adversarial frame — [{c.r2.scores.join(" ")}]</div>
                    <p className="text-fog text-[11.5px] leading-relaxed mt-1.5">{c.r2.note}</p>
                  </div>
                </div>
              )}
            </div>
          </Reveal>

          {/* κ + adjudication */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            <Reveal dir="rv-r" delay={120}>
              <div className="panel p-5">
                <div className="kicker mb-4">agreement — you vs R1</div>
                {gradedCount === 0 ? (
                  <p className="font-mono text-[11px] text-dim leading-relaxed">
                    no graded cells yet — κ appears
                    <br />
                    after your first lock.
                  </p>
                ) : (
                  <>
                    <div className="space-y-3">
                      {dims.map((d) => {
                        const band = landisKoch(d.kappa);
                        return (
                          <div key={d.dim}>
                            <div className="flex justify-between font-mono text-[10px] mb-1">
                              <span className="text-fog">{RUBRIC_DIMS[d.dim].key}</span>
                              <span className={band.tone}>
                                κ {d.kappa === null ? "—" : d.kappa.toFixed(2)} · {band.band}
                              </span>
                            </div>
                            <div className="h-1.5 bg-line overflow-hidden">
                              <div className={`h-full ${d.kappa !== null && d.kappa > 0.6 ? "bg-jade" : d.kappa !== null && d.kappa > 0.4 ? "bg-gold" : "bg-stamp"} transition-all duration-700`} style={{ width: `${Math.max(0, Math.min(100, d.po * 100))}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-4 border-t hairline pt-3 flex items-baseline justify-between">
                      <span className="font-mono text-[10px] text-dim">aggregate κ</span>
                      <span className={`display text-xl ${aggBand.tone}`}>{cohort.kappa === null ? "—" : cohort.kappa.toFixed(2)}</span>
                    </div>
                    <p className="font-mono text-[9px] text-dim mt-2 leading-relaxed">
                      // R1 is model-authored: this κ measures
                      <br />// rubric ambiguity, not human agreement.
                    </p>
                  </>
                )}
              </div>
            </Reveal>

            <Reveal dir="rv-r" delay={180} className="flex-1">
              <div className="panel p-5 h-full flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <div className="kicker">adjudication queue</div>
                  <span className={`font-mono text-[10px] ${queue.length ? "text-gold" : "text-jade"}`}>{queue.length} open</span>
                </div>
                <div className="space-y-2.5 overflow-y-auto scroll-slim max-h-72 flex-1 pr-1">
                  {queue.length === 0 && (
                    <p className="font-mono text-[11px] text-dim leading-relaxed">
                      {gradedCount === 0 ? "cells with |Δ| ≥ 2 land here once you grade." : "no open disagreements — the rubric held."}
                    </p>
                  )}
                  {queue.map((q) => (
                    <div key={`${q.id}:${q.dim}`} className="border border-gold/40 bg-gold/5 p-3">
                      <div className="font-mono text-[10px] text-gold">
                        {q.id} · {RUBRIC_DIMS[q.dim].key} — you {q.user} vs R1 {q.r1} / R2 {q.r2}
                      </div>
                      <div className="flex gap-2 mt-2">
                        <button onClick={() => resolve(q.id, q.dim, "user")} className="font-mono text-[9.5px] px-2 py-1.5 border border-cyan/50 text-cyan hover:bg-cyan/10 transition-colors cursor-pointer">
                          side with you
                        </button>
                        <button onClick={() => resolve(q.id, q.dim, "ref")} className="font-mono text-[9.5px] px-2 py-1.5 border border-line2 text-fog hover:bg-deep transition-colors cursor-pointer">
                          side with R1
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 border-t hairline pt-3">
                  <button onClick={exportJsonl} disabled={gradedCount === 0} className={`btn w-full justify-center ${gradedCount === 0 ? "opacity-40 cursor-not-allowed" : ""}`}>
                    ⤓ export eval-seed.jsonl
                  </button>
                  <p className="font-mono text-[9px] text-dim mt-2 leading-relaxed">
                    // {gradedCount} graded cases · schema v1 · canaries
                    <br />// included · adjudicated cells resolved
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* judge artifacts */}
        <div className="grid lg:grid-cols-12 gap-6 mt-6">
          <Reveal className="lg:col-span-7">
            <div className="panel overflow-hidden h-full flex flex-col">
              <div className="flex items-center justify-between px-5 py-3 border-b hairline bg-deep/70">
                <span className="font-mono text-[11px] text-cyan">judge-prompt-v0.1 · anchored · reference-blind</span>
                <button onClick={copyPrompt} className="font-mono text-[10px] text-fog hover:text-cyan transition-colors cursor-pointer">
                  {copied ? "copied ✓" : "⧉ copy"}
                </button>
              </div>
              <pre className="codebox p-5 overflow-auto scroll-slim max-h-[440px] flex-1 text-[11.5px] leading-relaxed text-fog whitespace-pre-wrap">{JUDGE_PROMPT}</pre>
            </div>
          </Reveal>
          <Reveal delay={100} className="lg:col-span-5">
            <div className="panel p-5 md:p-6 h-full flex flex-col">
              <div className="kicker mb-4">bias controls — five, non-negotiable</div>
              <div className="space-y-3">
                {BIAS_CONTROLS.map((b, i) => (
                  <div key={b.k} className="group border-b hairline pb-3 last:border-b-0 last:pb-0">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-[10px] text-jade shrink-0">{String(i + 1).padStart(2, "0")}</span>
                      <span className="display text-[13.5px] text-paper">{b.k}</span>
                    </div>
                    <p className="text-fog text-[12px] leading-relaxed mt-1 pl-7">{b.v}</p>
                    <p className="font-mono text-[9.5px] text-dim mt-1 pl-7">src ▸ {b.src}</p>
                  </div>
                ))}
              </div>
              <div className="mt-auto pt-4">
                <div className="kicker mb-2.5">split ledger — 10 / 4 / 2</div>
                <div className="flex h-2 overflow-hidden">
                  <div className="bg-cyan" style={{ width: "62.5%" }} />
                  <div className="bg-jade" style={{ width: "25%" }} />
                  <div className="bg-gold" style={{ width: "12.5%" }} />
                </div>
                <div className="flex justify-between font-mono text-[9px] text-dim mt-1.5">
                  <span className="text-cyan">calibration 10</span>
                  <span className="text-jade">production 4</span>
                  <span className="text-gold">canary 2</span>
                </div>
                <p className="font-mono text-[9.5px] text-dim mt-3 leading-relaxed">
                  // the canary split never enters the optimization
                  <br />// loop. req04-004 and req04-015 guard the set.
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-6">
          <div className="border hairline bg-deep/50 p-5 flex flex-col md:flex-row gap-4 md:items-start">
            <span className="font-mono text-[11px] text-stamp tracking-widest shrink-0">HONESTY CLAUSE ▸</span>
            <p className="text-fog text-sm leading-relaxed">{HONESTY}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

import { useEffect, useMemo, useState } from "react";
import { ARTIFACTS, REVIEW_LOG, SPINE_HONESTY, SUBTASKS, WPS, type Subtask } from "../data/spine";
import { useSIA } from "../core/SIAContext";
import { Highlight } from "../lib/highlight";
import { Reveal, SectionHead } from "./Reveal";

const TONE_TEXT: Record<string, string> = {
  cyan: "text-cyan",
  jade: "text-jade",
  sky: "text-sky",
  gold: "text-gold",
  heat: "text-heat",
  stamp: "text-stamp",
};
const TONE_BG: Record<string, string> = {
  cyan: "bg-cyan",
  jade: "bg-jade",
  sky: "bg-sky",
  gold: "bg-gold",
  heat: "bg-heat",
  stamp: "bg-stamp",
};

const DONE_KEY = "spine-done-v1";

function loadDone(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(DONE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export default function Spine() {
  const { record } = useSIA();
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [wpFilter, setWpFilter] = useState<string>("ALL");
  const [gateFilter, setGateFilter] = useState<"ALL" | "browser" | "forge">("ALL");
  const [artSel, setArtSel] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setDone(loadDone());
  }, []);

  const toggle = (s: Subtask) => {
    const next = { ...done, [s.id]: !done[s.id] };
    setDone(next);
    try {
      localStorage.setItem(DONE_KEY, JSON.stringify(next));
    } catch {
      /* private mode — in-memory only */
    }
    record("select", `spine:${s.id}=${next[s.id] ? "done" : "open"}`);
  };

  const filtered = useMemo(
    () =>
      SUBTASKS.filter(
        (s) => (wpFilter === "ALL" || s.wp === wpFilter) && (gateFilter === "ALL" || s.where === gateFilter)
      ),
    [wpFilter, gateFilter]
  );

  const doneCount = SUBTASKS.filter((s) => done[s.id]).length;
  const pct = Math.round((doneCount / SUBTASKS.length) * 100);
  const art = ARTIFACTS[artSel];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(art.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked — the download link still works */
    }
  };

  const download = () => {
    const blob = new Blob([art.code], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = art.file.split("/").pop() ?? "artifact.txt";
    a.click();
    URL.revokeObjectURL(a.href);
    record("select", `spine:download:${art.id}`);
  };

  return (
    <section id="spine" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          sheet="11"
          kicker="spine execution · 35 subtasks · 10 artifacts"
          tone="text-jade"
          title={
            <>
              The whole spine, broken down to
              <br />
              its <span className="text-jade">simplest subtasks.</span>
            </>
          }
          sub="E1 through L1, decomposed into 35 atomic subtasks with exit criteria, effort estimates, dependency edges, and the artifact each one ships. Ten of those artifacts are real files — schema, config, script — reviewable here, downloadable, and tested where this substrate allows. The checklist is live: it persists, and every tick enters the ledger."
        />

        {/* progress board */}
        <Reveal>
          <div className="panel p-5 md:p-7">
            <div className="flex items-end justify-between flex-wrap gap-4">
              <div>
                <div className="kicker">execution progress — persisted to this browser, ledgered on every tick</div>
                <div className="flex items-baseline gap-3 mt-2">
                  <span className={`display text-4xl md:text-5xl ${pct === 100 ? "text-jade" : "text-paper"}`}>{pct}%</span>
                  <span className="font-mono text-[11px] text-dim">
                    {doneCount} / {SUBTASKS.length} subtasks · {ARTIFACTS.length} artifacts shipped
                  </span>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {(["ALL", "browser", "forge"] as const).map((g) => (
                  <button
                    key={g}
                    onClick={() => setGateFilter(g)}
                    className={`btn !py-1.5 !px-3 !text-[10px] ${gateFilter === g ? "!border-jade !text-jade" : ""}`}
                  >
                    {g === "ALL" ? "all gates" : g === "browser" ? "browser-testable" : "forge-gated"}
                  </button>
                ))}
              </div>
            </div>
            {/* wp segments */}
            <div className="grid grid-cols-7 gap-1 mt-5">
              {WPS.map((w) => {
                const subs = SUBTASKS.filter((s) => s.wp === w.id);
                const d = subs.filter((s) => done[s.id]).length;
                return (
                  <button
                    key={w.id}
                    onClick={() => setWpFilter(wpFilter === w.id ? "ALL" : w.id)}
                    className={`border p-2 text-left transition-all duration-200 cursor-pointer ${
                      wpFilter === w.id ? "border-line2 bg-raise -translate-y-0.5" : "hairline bg-deep/50 hover:border-line2"
                    }`}
                  >
                    <div className={`display text-[12px] ${TONE_TEXT[w.tone]}`}>{w.id}</div>
                    <div className="font-mono text-[9px] text-dim mt-1">
                      {d}/{subs.length}
                    </div>
                    <div className="h-1 bg-line mt-1.5 overflow-hidden">
                      <div className={`h-full ${TONE_BG[w.tone]} transition-all duration-500`} style={{ width: `${(d / subs.length) * 100}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* subtask checklist + artifact viewer */}
        <div className="grid lg:grid-cols-12 gap-6 mt-6">
          <div className="lg:col-span-7">
            <Reveal dir="rv-l">
              <div className="panel p-5 md:p-6 h-full">
                <div className="kicker mb-4">subtask checklist — {filtered.length} shown</div>
                <div className="space-y-1.5 max-h-[560px] overflow-y-auto scroll-slim pr-2">
                  {filtered.map((s) => {
                    const isDone = !!done[s.id];
                    const wp = WPS.find((w) => w.id === s.wp)!;
                    return (
                      <div
                        key={s.id}
                        className={`group border p-3.5 transition-all duration-200 cursor-pointer ${
                          isDone ? "border-jade/40 bg-jade/5" : "hairline bg-deep/50 hover:border-line2 hover:translate-x-1"
                        }`}
                        onClick={() => toggle(s)}
                        title="click to toggle — every tick is a ledger entry"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-4 h-4 border shrink-0 flex items-center justify-center font-mono text-[10px] transition-colors duration-200 ${
                              isDone ? "border-jade bg-jade text-ink" : "border-line2 text-transparent group-hover:border-fog"
                            }`}
                          >
                            ✓
                          </span>
                          <span className={`font-mono text-[11px] shrink-0 ${TONE_TEXT[wp.tone]}`}>{s.id}</span>
                          <span className={`text-[13.5px] ${isDone ? "text-dim line-through decoration-jade/50" : "text-paper"}`}>{s.name}</span>
                          <span className="ml-auto flex items-center gap-2 shrink-0">
                            {s.artifact && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const i = ARTIFACTS.findIndex((a) => a.id === s.artifact);
                                  if (i >= 0) setArtSel(i);
                                }}
                                className="font-mono text-[9.5px] px-1.5 py-0.5 border border-cyan/40 text-cyan bg-cyan/5 hover:bg-cyan/15 transition-colors cursor-pointer"
                              >
                                {s.artifact}
                              </button>
                            )}
                            <span
                              className={`font-mono text-[8.5px] tracking-[0.12em] px-1.5 py-0.5 border ${
                                s.where === "browser" ? "border-jade/40 text-jade" : "border-gold/40 text-gold"
                              }`}
                            >
                              {s.where === "browser" ? "TESTED LIVE" : "FORGE-GATED"}
                            </span>
                          </span>
                        </div>
                        <div className="mt-2 ml-7 font-mono text-[10px] text-dim leading-relaxed">
                          exit ▸ <span className="text-fog">{s.exit}</span> · est {s.est}
                          {s.deps.length > 0 && <> · needs {s.deps.join(", ")}</>}
                        </div>
                      </div>
                    );
                  })}
                  {filtered.length === 0 && (
                    <p className="font-mono text-[11px] text-dim py-8 text-center">no subtasks match these filters.</p>
                  )}
                </div>
              </div>
            </Reveal>
          </div>

          {/* artifact viewer */}
          <div className="lg:col-span-5">
            <Reveal dir="rv-r" delay={80}>
              <div className="panel p-5 md:p-6 h-full flex flex-col">
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <div className="kicker">artifact viewer — {art.id}</div>
                  <div className="flex gap-2">
                    <button onClick={copy} className="btn !py-1.5 !px-3 !text-[10px]">
                      {copied ? "✓ copied" : "⧉ copy"}
                    </button>
                    <button onClick={download} className="btn !py-1.5 !px-3 !text-[10px]">
                      ↓ download
                    </button>
                  </div>
                </div>
                <div className="flex gap-1.5 flex-wrap mb-4">
                  {ARTIFACTS.map((a, i) => (
                    <button
                      key={a.id}
                      onClick={() => {
                        setArtSel(i);
                        record("select", `spine:artifact:${a.id}`);
                      }}
                      className={`font-mono text-[9.5px] px-2 py-1 border transition-all duration-200 cursor-pointer ${
                        i === artSel ? "border-cyan/60 bg-cyan/10 text-cyan" : "hairline text-dim hover:text-fog hover:border-line2"
                      }`}
                    >
                      {a.id}
                    </button>
                  ))}
                </div>
                <div className="border hairline bg-deep/70 px-4 py-3">
                  <div className="font-mono text-[12px] text-paper">{art.file}</div>
                  <div className="font-mono text-[9.5px] text-dim mt-1">
                    {art.kind} · {art.code.split("\n").length} lines
                  </div>
                  <p className="text-fog text-[12px] leading-relaxed mt-2">{art.desc}</p>
                </div>
                <pre className="codebox mt-3 p-4 bg-deep/80 border hairline overflow-auto scroll-slim flex-1 max-h-[420px] text-[11.5px]">
                  <code>
                    <Highlight code={art.code} />
                  </code>
                </pre>
              </div>
            </Reveal>
          </div>
        </div>

        {/* review log + honesty */}
        <div className="grid lg:grid-cols-12 gap-6 mt-6">
          <Reveal className="lg:col-span-8">
            <div className="panel p-6 md:p-7 h-full">
              <div className="kicker mb-5">review log — what was actually tested, and where</div>
              <div className="space-y-2.5">
                {REVIEW_LOG.map((r) => (
                  <div key={r.stamp} className="flex gap-4 border hairline bg-deep/50 p-4 hover:border-line2 transition-colors duration-200">
                    <span className="font-mono text-[11px] text-cyan shrink-0">{r.stamp}</span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-[13.5px] text-paper">{r.what}</span>
                        <span
                          className={`font-mono text-[9px] tracking-[0.14em] px-1.5 py-0.5 border ${
                            r.result === "pass" ? "border-jade/50 text-jade" : "border-gold/50 text-gold"
                          }`}
                        >
                          {r.result.toUpperCase()}
                        </span>
                        <span className="font-mono text-[9px] text-dim">ran in: {r.where}</span>
                      </div>
                      <p className="text-fog text-[12px] leading-relaxed mt-1.5">{r.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={100} className="lg:col-span-4">
            <div className="panel p-6 md:p-7 h-full border-l-2 border-l-stamp">
              <div className="kicker text-stamp mb-4">execution honesty clause</div>
              <p className="text-fog text-[13px] leading-relaxed">{SPINE_HONESTY}</p>
              <div className="mt-5 grid grid-cols-3 gap-px bg-line border hairline text-center">
                <div className="bg-deep p-3">
                  <div className="display text-xl text-jade">6</div>
                  <div className="font-mono text-[8.5px] text-dim mt-1 uppercase tracking-wider">tested live</div>
                </div>
                <div className="bg-deep p-3">
                  <div className="display text-xl text-gold">29</div>
                  <div className="font-mono text-[8.5px] text-dim mt-1 uppercase tracking-wider">forge-gated</div>
                </div>
                <div className="bg-deep p-3">
                  <div className="display text-xl text-stamp">0</div>
                  <div className="font-mono text-[8.5px] text-dim mt-1 uppercase tracking-wider">faked</div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

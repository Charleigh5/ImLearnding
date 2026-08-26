import { useRef, useState } from "react";
import { HONESTY, PHASES, RUNNER, SCHEMA, TASKS, THREATS, WIRING, type TaskDef, type TestDef } from "../data/sandbox";
import { useSIA } from "../core/SIAContext";
import { Reveal, SectionHead } from "./Reveal";

/* ---------------- V3-min engine: isolated worker + budget ---------------- */

interface TestResult {
  name: string;
  ok: boolean;
  wall_ms: number;
  detail: string;
}
interface RunResult {
  status: "done" | "error" | "timeout" | "no-entry";
  tests?: TestResult[];
  wall_ms?: number;
  detail?: string;
}
interface Verdict {
  schema: string;
  task_id: string;
  attempt_id: string;
  language: string;
  verdict: "pass" | "fail" | "timeout" | "error";
  tests: TestResult[];
  wall_ms: number;
  controls: string[];
}

function workerSource(task: TaskDef): string {
  const suffix = `return (typeof ${task.entry} !== "undefined") ? ${task.entry} : null;`;
  return [
    `const TESTS = ${JSON.stringify(task.tests)};`,
    `const SUFFIX = ${JSON.stringify(suffix)};`,
    `const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);`,
    `self.onmessage = (ev) => {`,
    `  try {`,
    `    const factory = new Function('"use strict";\\n' + ev.data.code + '\\n;' + SUFFIX);`,
    `    const entry = factory();`,
    `    if (entry == null) { postMessage({ status: "no-entry" }); return; }`,
    `    const results = [];`,
    `    const t0all = performance.now();`,
    `    for (const t of TESTS) {`,
    `      const r = { name: t.name, ok: false, wall_ms: 0, detail: "" };`,
    `      try {`,
    `        if (t.ctorArgs) {`,
    `          const inst = new entry(...t.ctorArgs);`,
    `          let failed = "";`,
    `          for (const s of t.steps || []) {`,
    `            const got = inst[s.op](...s.args);`,
    `            if (s.expect !== undefined && !deepEq(got, s.expect)) {`,
    `              failed = s.op + "(" + s.args.join(", ") + ") → " + JSON.stringify(got) + ", expected " + JSON.stringify(s.expect);`,
    `              break;`,
    `            }`,
    `          }`,
    `          r.ok = failed === "";`,
    `          r.detail = failed;`,
    `        } else {`,
    `          const t0 = performance.now();`,
    `          const got = entry(...t.args);`,
    `          r.wall_ms = Math.round(performance.now() - t0);`,
    `          if (t.mode === "perf") {`,
    `            r.ok = r.wall_ms <= t.limitMs && deepEq(got, t.expected);`,
    `            r.detail = r.ok ? "" : (r.wall_ms > t.limitMs ? "budget " + t.limitMs + "ms exceeded (" + r.wall_ms + "ms)" : "got " + JSON.stringify(got));`,
    `          } else {`,
    `            r.ok = deepEq(got, t.expected);`,
    `            r.detail = r.ok ? "" : "got " + JSON.stringify(got) + ", expected " + JSON.stringify(t.expected);`,
    `          }`,
    `        }`,
    `      } catch (e) {`,
    `        r.detail = "threw: " + (e && e.message ? e.message : String(e));`,
    `      }`,
    `      results.push(r);`,
    `    }`,
    `    postMessage({ status: "done", tests: results, wall_ms: Math.round(performance.now() - t0all) });`,
    `  } catch (e) {`,
    `    postMessage({ status: "error", detail: String((e && e.message) || e) });`,
    `  }`,
    `};`,
  ].join("\n");
}

function runCandidate(task: TaskDef, code: string): Promise<RunResult> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (r: RunResult) => {
      if (!settled) {
        settled = true;
        resolve(r);
      }
    };
    let worker: Worker;
    try {
      const blob = new Blob([workerSource(task)], { type: "application/javascript" });
      worker = new Worker(URL.createObjectURL(blob));
    } catch (e) {
      finish({ status: "error", detail: String(e) });
      return;
    }
    const timer = setTimeout(() => {
      worker.terminate();
      finish({ status: "timeout" });
    }, task.budgetMs);
    worker.onmessage = (ev: MessageEvent<RunResult>) => {
      clearTimeout(timer);
      worker.terminate();
      finish(ev.data);
    };
    worker.onerror = (ev) => {
      clearTimeout(timer);
      worker.terminate();
      finish({ status: "error", detail: ev.message || "worker crashed" });
    };
    worker.postMessage({ code });
  });
}

/* ---------------- component ---------------- */

const LINE_TONE: Record<string, string> = {
  jade: "text-jade",
  stamp: "text-stamp",
  gold: "text-gold",
  dim: "text-dim",
  cyan: "text-cyan",
  fog: "text-fog",
};

export default function Sandbox() {
  const { record } = useSIA();
  const [taskIdx, setTaskIdx] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [lines, setLines] = useState<{ t: string; tone: string }[]>([]);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [copied, setCopied] = useState(false);
  const attempt = useRef(0);

  const task = TASKS[taskIdx];
  const code = drafts[task.id] ?? task.starter;

  const setCode = (v: string) => setDrafts((d) => ({ ...d, [task.id]: v }));

  const run = async () => {
    if (busy) return;
    setBusy(true);
    attempt.current += 1;
    setVerdict(null);
    setLines([{ t: `▸ compiling candidate — isolated worker · budget ${task.budgetMs}ms · tests as data`, tone: "dim" }]);

    const res = await runCandidate(task, code);

    const next: { t: string; tone: string }[] = [];
    let v: Verdict;
    if (res.status === "done" && res.tests) {
      const passed = res.tests.filter((t) => t.ok).length;
      for (const t of res.tests) {
        next.push({
          t: `${t.ok ? "✓" : "✗"} ${t.name}${t.wall_ms ? ` · ${t.wall_ms}ms` : ""}${t.detail ? ` — ${t.detail}` : ""}`,
          tone: t.ok ? "jade" : "stamp",
        });
      }
      const all = passed === res.tests.length;
      v = {
        schema: "verdict@1",
        task_id: task.id,
        attempt_id: `web-${attempt.current.toString().padStart(3, "0")}`,
        language: "ts-worker",
        verdict: all ? "pass" : "fail",
        tests: res.tests,
        wall_ms: res.wall_ms ?? 0,
        controls: ["worker-isolation", `timeout-${task.budgetMs}ms`],
      };
      next.push({
        t: all
          ? `verdict: PASS ${passed}/${res.tests.length} · ${res.wall_ms}ms → appended to ledger`
          : `verdict: FAIL ${passed}/${res.tests.length} — the model just learned which test it broke`,
        tone: all ? "jade" : "stamp",
      });
      record("verdict", `sandbox:${task.id}`, { detail: JSON.stringify({ verdict: v.verdict, passed, total: res.tests.length }) });
    } else if (res.status === "timeout") {
      v = {
        schema: "verdict@1",
        task_id: task.id,
        attempt_id: `web-${attempt.current.toString().padStart(3, "0")}`,
        language: "ts-worker",
        verdict: "timeout",
        tests: [],
        wall_ms: task.budgetMs,
        controls: ["worker-isolation", `timeout-${task.budgetMs}ms`],
      };
      next.push({ t: `✗ budget ${task.budgetMs}ms exceeded — worker terminated mid-execution`, tone: "gold" });
      next.push({ t: `verdict: TIMEOUT → appended to ledger (this is a reward, not a crash)`, tone: "gold" });
      record("verdict", `sandbox:${task.id}`, { detail: JSON.stringify({ verdict: "timeout" }) });
    } else {
      v = {
        schema: "verdict@1",
        task_id: task.id,
        attempt_id: `web-${attempt.current.toString().padStart(3, "0")}`,
        language: "ts-worker",
        verdict: "error",
        tests: [],
        wall_ms: 0,
        controls: ["worker-isolation", `timeout-${task.budgetMs}ms`],
      };
      next.push({
        t: res.status === "no-entry" ? `✗ no ${task.entry}() defined — the entry point is part of the contract` : `✗ ${res.detail}`,
        tone: "stamp",
      });
      next.push({ t: `verdict: ERROR → appended to ledger`, tone: "stamp" });
      record("verdict", `sandbox:${task.id}`, { detail: JSON.stringify({ verdict: "error", detail: res.status === "no-entry" ? "missing entry" : res.detail }) });
    }
    setVerdict(v);
    setLines((prev) => [...prev, ...next]);
    setBusy(false);
  };

  const copyRunner = async () => {
    try {
      await navigator.clipboard.writeText(RUNNER);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked — the spec remains readable */
    }
  };

  return (
    <section id="sandbox" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          sheet="10"
          kicker="V3 · executable verification sandbox"
          tone="text-jade"
          title={
            <>
              Code is not believed.
              <br />
              <span className="text-jade">Code is run.</span>
            </>
          }
          sub="V3 is the first spine segment because every reward above it — SFT traces, PRM, RLVR — inherits its honesty. The setup answer comes in two parts: six gates below (contract → browser-min → container runner → task format → Ornith loop → red team), and a working V3-min you can break right now. The console executes your candidates in an isolated worker, times them against data-driven tests, and writes every verdict into the same ledger P0 uses."
        />

        {/* live V3-min */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* console */}
          <Reveal dir="rv-l" className="lg:col-span-7">
            <div className="panel p-5 md:p-7 h-full flex flex-col">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
                <div className="kicker">v3-min console — S1, running in your browser</div>
                <span className="font-mono text-[10px] text-dim">
                  isolation: same-origin worker · enforcement: time only
                </span>
              </div>
              <div className="codebox text-[11.5px] space-y-1 min-h-[220px] max-h-[340px] overflow-y-auto scroll-slim pr-1">
                {lines.length === 0 && (
                  <div className="text-dim py-10 text-center leading-relaxed">
                    idle. load the reference — or the buggy solve — and run.
                    <br />
                    <span className="text-fog">the perf test on fib(40) is the lesson.</span>
                  </div>
                )}
                {lines.map((l, i) => (
                  <div
                    key={`${i}-${l.t.slice(0, 12)}`}
                    className={`row-in ${LINE_TONE[l.tone]} ${l.t.startsWith("verdict") ? "mt-2 border-t border-line/60 pt-2" : ""}`}
                    style={{ animationDelay: `${i * 70}ms`, animationFillMode: "backwards" }}
                  >
                    {l.t}
                  </div>
                ))}
                {busy && <div className="text-cyan caret">executing </div>}
              </div>

              <div className="mt-5 border-t hairline pt-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="kicker">latest verdict — verdict@1, live</div>
                  {verdict && (
                    <span
                      className={`font-mono text-[10px] tracking-[0.2em] px-2 py-1 border ${
                        verdict.verdict === "pass"
                          ? "text-jade border-jade/50 bg-jade/10"
                          : verdict.verdict === "timeout"
                          ? "text-gold border-gold/50 bg-gold/10"
                          : "text-stamp border-stamp/50 bg-stamp/10"
                      }`}
                    >
                      {verdict.verdict.toUpperCase()}
                    </span>
                  )}
                </div>
                <pre className="codebox text-[10.5px] text-fog bg-deep/60 border hairline p-4 overflow-x-auto scroll-slim max-h-52">
                  {verdict ? JSON.stringify(verdict, null, 2) : "// run a candidate — the verdict JSON materializes here\n// this exact shape is what S2's container runner must emit"}
                </pre>
              </div>
            </div>
          </Reveal>

          {/* tasks + editor */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <Reveal dir="rv-r" delay={80}>
              <div className="panel p-5 md:p-6">
                <div className="kicker mb-3">task suite — tests are data, not prose</div>
                <div className="space-y-2">
                  {TASKS.map((t, i) => (
                    <button
                      key={t.id}
                      onClick={() => setTaskIdx(i)}
                      className={`w-full text-left border p-3.5 transition-all duration-200 cursor-pointer ${
                        i === taskIdx ? "border-cyan/60 bg-cyan/5" : "border-line bg-deep/50 hover:border-line2 hover:-translate-y-0.5"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-mono text-[13px] ${i === taskIdx ? "text-cyan" : "text-paper"}`}>{t.name}</span>
                        <span className="font-mono text-[9px] text-dim">
                          {t.kind} · {t.tests.length} tests · {t.budgetMs}ms
                        </span>
                      </div>
                      <p className="text-dim text-[11.5px] leading-relaxed mt-1">{t.blurb}</p>
                    </button>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal dir="rv-r" delay={160} className="flex-1">
              <div className="panel p-5 md:p-6 h-full flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <div className="kicker">candidate — entry point: {task.entry}</div>
                  <span className="font-mono text-[9.5px] text-dim">{code.length} chars</span>
                </div>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  spellCheck={false}
                  className="codebox flex-1 min-h-[210px] w-full bg-deep/70 border hairline p-4 text-paper resize-y scroll-slim focus:outline-none focus:border-cyan/50 transition-colors"
                  aria-label="candidate solution"
                />
                <div className="flex flex-wrap gap-2 mt-4">
                  <button onClick={run} disabled={busy} className={`btn btn-solid !border-jade !bg-jade hover:!bg-[#5fe8b8] ${busy ? "opacity-50 cursor-wait" : ""}`}>
                    {busy ? "running…" : "▸ run against suite"}
                  </button>
                  <button onClick={() => setCode(task.reference)} className="btn">reference</button>
                  <button onClick={() => setCode(task.buggy)} className="btn">buggy</button>
                  <button onClick={() => setCode(task.starter)} className="btn">clear</button>
                </div>
                <p className="font-mono text-[10px] text-dim mt-4 leading-relaxed">
                  // try: reference → all green · buggy fib → the 800ms budget fires ·
                  <br />// buggy LRU → “get refreshes recency” names the exact broken step.
                </p>
              </div>
            </Reveal>
          </div>
        </div>

        {/* six gates */}
        <div className="mt-20">
          <Reveal>
            <div className="flex items-center gap-4 mb-8">
              <div className="kicker">the setup — six gates, each with an exit criterion</div>
              <div className="flex-1 h-px bg-line" />
              <span className="font-mono text-[10px] text-dim">no gate opens without the previous exit met</span>
            </div>
          </Reveal>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {PHASES.map((p, i) => (
              <Reveal key={p.g} delay={(i % 3) * 80} className="h-full">
                <div className={`panel p-5 md:p-6 h-full group hover:-translate-y-1 transition-all duration-300 ${p.g === "S1" ? "border-jade/50" : ""}`}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className={`display text-3xl ${p.g === "S1" ? "text-jade" : "text-cyan"}`}>{p.g}</span>
                    {p.g === "S1" && <span className="stamp stamp-gold text-[9px] !rotate-2">you are here</span>}
                  </div>
                  <h3 className="display text-[15px] text-paper mt-2 leading-snug">{p.name}</h3>
                  <div className="font-mono text-[10px] text-gold mt-1.5">{p.owner}</div>
                  <p className="text-fog text-[12.5px] leading-relaxed mt-3">{p.body}</p>
                  <div className="mt-4 pt-3 border-t hairline">
                    <div className="font-mono text-[9.5px] text-dim uppercase tracking-[0.14em]">exit criterion</div>
                    <div className="font-mono text-[10.5px] text-jade mt-1 leading-relaxed">{p.exit}</div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* runner + schema */}
        <div className="grid lg:grid-cols-12 gap-6 mt-6">
          <Reveal dir="rv-l" className="lg:col-span-7">
            <div className="panel overflow-hidden h-full">
              <div className="flex items-center justify-between px-5 py-3 border-b hairline bg-deep/70">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-stamp/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-gold/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-jade/80" />
                  <span className="ml-3 font-mono text-[11px] text-dim">S2 · run-task.sh — the control stack, verbatim</span>
                </div>
                <button onClick={copyRunner} className="font-mono text-[10px] text-fog hover:text-cyan transition-colors cursor-pointer">
                  {copied ? "copied ✓" : "copy ⧉"}
                </button>
              </div>
              <pre className="codebox p-5 md:p-6 overflow-x-auto scroll-slim text-[11.5px] leading-[1.8]">
                <code className="text-fog">{RUNNER}</code>
              </pre>
            </div>
          </Reveal>
          <Reveal dir="rv-r" delay={100} className="lg:col-span-5">
            <div className="panel p-5 md:p-6 h-full flex flex-col">
              <div className="kicker mb-3">S0 · verdict@1 — the contract</div>
              <pre className="codebox text-[11px] text-fog bg-deep/60 border hairline p-4 overflow-x-auto scroll-slim flex-1">
                <code>{SCHEMA}</code>
              </pre>
              <p className="font-mono text-[10px] text-dim mt-4 leading-relaxed">
                // every runner — browser worker today, container tomorrow — emits
                <br />// exactly this. C3 rejects anything else. that is the whole trick.
              </p>
            </div>
          </Reveal>
        </div>

        {/* threat table */}
        <div className="mt-20">
          <Reveal>
            <div className="flex items-center gap-4 mb-8">
              <div className="kicker text-stamp">S5 · the threat table — controls with regression tests</div>
              <div className="flex-1 h-px bg-line" />
            </div>
          </Reveal>
          <div className="panel overflow-hidden">
            <div className="hidden md:grid grid-cols-12 gap-px bg-line border-b hairline">
              <div className="bg-deep p-4 col-span-4 kicker text-stamp">threat</div>
              <div className="bg-deep p-4 col-span-5 kicker">control</div>
              <div className="bg-deep p-4 col-span-3 kicker text-jade">regression test</div>
            </div>
            {THREATS.map((th, i) => (
              <div key={th.t} className={`grid md:grid-cols-12 gap-px bg-line ${i < THREATS.length - 1 ? "border-b hairline" : ""}`}>
                <div className="bg-panel md:col-span-4 p-4 md:p-5 font-mono text-[12.5px] text-paper flex items-center">{th.t}</div>
                <div className="bg-panel/70 md:col-span-5 p-4 md:p-5 text-fog text-[13px] leading-relaxed border-l-2 border-cyan/40">{th.c}</div>
                <div className="bg-panel/70 md:col-span-3 p-4 md:p-5 text-fog text-[12.5px] leading-relaxed border-l-2 border-jade/40 font-mono text-[11.5px]">{th.r}</div>
              </div>
            ))}
          </div>
        </div>

        {/* wiring */}
        <Reveal className="mt-16">
          <div className="panel p-6 md:p-8">
            <div className="kicker mb-6">how V3 feeds the spine — one verdict, one reward, no judges</div>
            <div className="flex flex-wrap items-stretch gap-y-3">
              {WIRING.map((w, i) => (
                <div key={w.k} className="flex items-center">
                  <div className="border hairline bg-deep/60 px-4 py-3 hover:border-jade/50 hover:-translate-y-0.5 transition-all duration-200 group">
                    <div className={`font-mono text-[12px] ${i === 1 ? "text-jade" : i === WIRING.length - 1 ? "text-heat" : "text-paper"}`}>{w.k}</div>
                    <div className="font-mono text-[9.5px] text-dim mt-1 max-w-[170px] leading-relaxed">{w.d}</div>
                  </div>
                  {i < WIRING.length - 1 && (
                    <svg className="w-6 h-4 text-line2 mx-1 shrink-0" viewBox="0 0 24 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                      <path d="M2 8h18M16 4l4 4-4 4" className="dashflow" />
                    </svg>
                  )}
                </div>
              ))}
            </div>
            <p className="font-mono text-[10.5px] text-dim mt-5 leading-relaxed">
              // E1 tie: every red line from REQ-05 becomes a docker flag in S2 — the envelope is expressed as infrastructure.
            </p>
          </div>
        </Reveal>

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

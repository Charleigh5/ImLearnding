import { useEffect, useRef, useState } from "react";
import { REPO, TICKER_EVENTS } from "../data/dossier";
import { Reveal } from "./Reveal";

interface Line {
  t: string;
  c: "cmd" | "out" | "dim" | "ok" | "bad" | "warn";
}

const LINES: Line[] = [
  { t: "$ git clone karpathy/autoresearch && cd autoresearch", c: "cmd" },
  { t: `Cloning into 'autoresearch'… done — ${REPO.commits} commits · ${REPO.stars}★ · ${REPO.contributors} contributors`, c: "out" },
  { t: "$ head -3 program.md", c: "cmd" },
  { t: "role:      autonomous research agent", c: "dim" },
  { t: "editable:  [train.py]     frozen: [prepare.py]", c: "dim" },
  { t: "baseline:  val_bpb 0.997900   budget: 5min wall-clock", c: "dim" },
  { t: "$ ./run_agent --overnight --permissions=none", c: "cmd" },
  { t: "[22:04] exp 001 ▸ val_bpb 0.9931  ✓ keep commit", c: "ok" },
  { t: "[22:09] exp 002 ▸ val_bpb 1.0012  ✗ git reset --hard", c: "bad" },
  { t: "[22:14] exp 003 ▸ val_bpb 0.9907  ✓ keep commit", c: "ok" },
  { t: "[22:19] exp 004 ▸ NaN fast-fail   ✗ reset", c: "bad" },
  { t: "  ⋮    (one hundred experiments later)", c: "dim" },
  { t: "[06:58] exp 104 ▸ best val_bpb 0.9704 · lessons retained: 0", c: "warn" },
  { t: "$ # the code got better. the loop forgot everything.", c: "dim" },
];

const COLOR: Record<Line["c"], string> = {
  cmd: "text-snow",
  out: "text-fog",
  dim: "text-dim",
  ok: "text-teal",
  bad: "text-rose",
  warn: "text-amber",
};

function TypedTerminal() {
  const [li, setLi] = useState(0);
  const [chars, setChars] = useState(0);
  const started = useRef(false);
  const liRef = useRef(0);

  useEffect(() => {
    liRef.current = li;
  }, [li]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const id = setInterval(() => {
      setChars((c) => {
        const line = LINES[liRef.current];
        if (!line) return c;
        if (c < line.t.length) return c + (line.c === "cmd" ? 2 : 6);
        return c;
      });
    }, 24);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (li >= LINES.length) return;
    if (chars >= LINES[li].t.length) {
      const t = setTimeout(() => {
        setLi((v) => v + 1);
        setChars(0);
      }, LINES[li].c === "cmd" ? 320 : 130);
      return () => clearTimeout(t);
    }
  }, [chars, li]);

  return (
    <div className="panel overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b hairline bg-deep/60">
        <span className="w-2.5 h-2.5 rounded-full bg-rose/80" />
        <span className="w-2.5 h-2.5 rounded-full bg-amber/80" />
        <span className="w-2.5 h-2.5 rounded-full bg-teal/80" />
        <span className="ml-3 font-mono text-[11px] text-dim tracking-wider">
          overnight-session — {REPO.owner}/{REPO.name}@{REPO.commit}
        </span>
      </div>
      <div className="codebox p-5 md:p-6 min-h-[340px] md:min-h-[380px] text-[12px] md:text-[12.5px]">
        {LINES.slice(0, li).map((l, i) => (
          <div key={i} className={COLOR[l.c]}>
            {l.t}
          </div>
        ))}
        {li < LINES.length && (
          <div className={`${COLOR[LINES[li].c]} caret`}>{LINES[li].t.slice(0, Math.min(chars, LINES[li].t.length))}</div>
        )}
        {li >= LINES.length && <div className="text-teal caret">$ </div>}
      </div>
    </div>
  );
}

const CHIPS = [
  { v: REPO.stars, l: "stars" },
  { v: REPO.forks, l: "forks" },
  { v: "630", l: "lines of python" },
  { v: "5:00", l: "wall-clock / exp" },
  { v: "1", l: "metric · 1 file · 1 GPU" },
];

export default function Terminal() {
  return (
    <header id="boot" className="relative pt-28 md:pt-36 pb-0">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <Reveal>
              <TypedTerminal />
            </Reveal>
            <Reveal delay={120} className="mt-5 flex flex-wrap gap-2">
              {CHIPS.map((c) => (
                <div key={c.l} className="border hairline px-3 py-2 bg-deep/50">
                  <div className="font-mono text-sm text-amber font-semibold leading-none">{c.v}</div>
                  <div className="font-mono text-[10px] text-dim tracking-widest uppercase mt-1.5">{c.l}</div>
                </div>
              ))}
            </Reveal>
          </div>
          <div className="lg:col-span-6 order-1 lg:order-2">
            <Reveal>
              <div className="kicker text-teal">Forensic audit · karpathy/autoresearch @ {REPO.commit}</div>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="display font-bold mt-5 text-[2.6rem] leading-[0.98] sm:text-6xl xl:text-[4.6rem]">
                The loop
                <br />
                improves.
                <br />
                <span className="text-amber">The system</span>
                <br />
                learns <span className="text-rose">nothing.</span>
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="mt-7 text-fog leading-relaxed max-w-xl md:text-lg">
                autoresearch is a beautiful zeroth-order self-improvement loop: propose → train 5 min → measure{" "}
                <span className="font-mono text-snow text-base">val_bpb</span> → keep or{" "}
                <span className="font-mono text-snow text-base">git reset</span>. But a system that forgets every
                failure, judges its own homework, and can never learn <em>how to search</em> is automating
                experiments — not improving itself. Below: eight failure modes with repo evidence, and{" "}
                <span className="text-teal font-medium">RECUR</span>, the kernel I'd bolt on to fix every one of them —
                implemented, and racing the baseline live.
              </p>
            </Reveal>
            <Reveal delay={240} className="mt-8 flex flex-wrap gap-3">
              <a href="#dossier" className="btn btn-solid">
                Read the dossier <span aria-hidden>↓</span>
              </a>
              <a href="#sim" className="btn">
                Run the live sim <span aria-hidden>▸</span>
              </a>
            </Reveal>
          </div>
        </div>
      </div>

      {/* overnight event ticker */}
      <div className="mt-14 md:mt-20 border-y hairline bg-deep/60 overflow-hidden">
        <div className="ticker-track py-3">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0">
              {TICKER_EVENTS.map((ev, i) => (
                <span key={`${dup}-${i}`} className="font-mono text-[11px] tracking-wider px-6 whitespace-nowrap">
                  <span className={ev.includes("KEEP") ? "text-teal" : ev.includes("RESET") ? "text-rose" : "text-amber"}>{ev}</span>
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

import { useState } from "react";
import { ARC, LEVELS, TICKER } from "../data/atlas";
import { Reveal } from "./Reveal";

const TONE_HEX: Record<string, string> = {
  sky: "#6fb3ff",
  jade: "#3ad6a0",
  gold: "#f2b544",
  coral: "#ff6d5a",
};

export default function LoopsOpening() {
  const [sel, setSel] = useState(4);
  const lvl = LEVELS[sel];
  const cx = 240;
  const cy = 240;

  return (
    <header id="boot" className="relative pt-24 md:pt-32 pb-0">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* nested loops instrument */}
          <div className="lg:col-span-6 order-2 lg:order-1">
            <Reveal>
              <div className="panel p-4 md:p-6 relative overflow-hidden">
                <div className="kicker mb-2">fig. 00 — the nested loops instrument · click a ring</div>
                <svg viewBox="0 0 480 480" className="w-full h-auto select-none" role="img" aria-label="Six nested improvement loops">
                  {/* faint crosshair */}
                  <line x1={cx} y1="30" x2={cx} y2="450" stroke="#1b2f4a" strokeWidth="1" strokeDasharray="2 8" />
                  <line x1="30" y1={cy} x2="450" y2={cy} stroke="#1b2f4a" strokeWidth="1" strokeDasharray="2 8" />
                  {LEVELS.map((l, i) => {
                    const r = 70 + i * 31;
                    const active = i === sel;
                    return (
                      <g key={l.id}>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={r}
                          fill="none"
                          stroke={TONE_HEX[l.tone]}
                          strokeWidth={active ? 2.4 : 1.2}
                          strokeDasharray={i % 2 ? "10 8" : "4 7"}
                          opacity={active ? 0.95 : 0.32}
                          className="ring-hover"
                          onClick={() => setSel(i)}
                        />
                        {/* rotating node on the ring */}
                        <g
                          className={i % 2 ? "spin-slower" : "spin-slow"}
                          style={{ transformOrigin: `${cx}px ${cy}px` }}
                        >
                          <circle cx={cx + r} cy={cy} r={active ? 5 : 3.5} fill={TONE_HEX[l.tone]} className={active ? "pulse-dot" : ""} />
                        </g>
                        <text
                          x={cx}
                          y={cy - r + 16}
                          textAnchor="middle"
                          fontSize="10"
                          fontFamily="JetBrains Mono"
                          fill={active ? TONE_HEX[l.tone] : "#5f7699"}
                          letterSpacing="2"
                          className="cursor-pointer"
                          onClick={() => setSel(i)}
                        >
                          {l.code}
                        </text>
                      </g>
                    );
                  })}
                  {/* center */}
                  <circle cx={cx} cy={cy} r="46" fill="#0d1a2b" stroke="#27405f" strokeWidth="1" />
                  <text x={cx} y={cy - 6} textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono" fill="#f2b544" letterSpacing="2">
                    YOU ARE
                  </text>
                  <text x={cx} y={cy + 8} textAnchor="middle" fontSize="9" fontFamily="JetBrains Mono" fill="#f2b544" letterSpacing="2">
                    HERE
                  </text>
                  <text x={cx} y={cy + 24} textAnchor="middle" fontSize="7.5" fontFamily="JetBrains Mono" fill="#5f7699">
                    one context window
                  </text>
                </svg>
                <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 px-2 font-mono text-[10px] text-dim">
                  <span>inner = faster loop</span>
                  <span>outer = deeper change</span>
                  <span className="text-gold">gold ring = judgment, the pivot</span>
                </div>
              </div>
            </Reveal>
          </div>

          {/* the answer */}
          <div className="lg:col-span-6 order-1 lg:order-2">
            <Reveal>
              <div className="kicker text-jade">research map · fourth reading in this series</div>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="display font-bold mt-5 text-[1.9rem] leading-[1.08] sm:text-5xl xl:text-[3.4rem]">
                The most successful framework is a <span className="text-gold">stack</span>,<br className="hidden sm:block" />
                and its governor is <span className="text-jade">measurement</span>.
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="mt-6 text-fog leading-relaxed max-w-xl md:text-[17px]">
                {ARC.answer} The convergent core of the field: <span className="text-snow font-medium">{ARC.core}</span>.
                Six levels run simultaneously in frontier labs — the research question is no longer{" "}
                <em>can a model improve itself</em> but <em>how deep does the recursion go before it needs an anchor</em>.
              </p>
            </Reveal>
            <Reveal delay={220}>
              <div className="mt-6 border hairline bg-deep/60 p-4 flex items-start gap-3">
                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-jade pulse-dot shrink-0" />
                <p className="font-mono text-[11.5px] text-fog leading-relaxed">
                  <span className="text-jade">ACTIVE RING ▸</span> {lvl.code} {lvl.name} — loop {lvl.loop} · changes {lvl.changes}.{" "}
                  <span className="text-dim">{lvl.frameworks.slice(0, 3).join(" · ")}</span>
                </p>
              </div>
            </Reveal>
            <Reveal delay={280} className="mt-7 flex flex-wrap gap-3">
              <a href="#stack" className="btn btn-solid">
                Walk the stack <span aria-hidden>↓</span>
              </a>
              <a href="#protocol" className="btn">
                The inference-time protocol <span aria-hidden>▸</span>
              </a>
            </Reveal>
          </div>
        </div>
      </div>

      {/* framework ticker */}
      <div className="mt-14 md:mt-20 border-y hairline bg-deep/60 overflow-hidden">
        <div className="ticker-track py-3">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0">
              {TICKER.map((f, i) => (
                <span key={`${dup}-${i}`} className="font-mono text-[11px] tracking-wider px-6 whitespace-nowrap">
                  <span className="text-snow/90">{f.t}</span>
                  <span className="text-dim"> '{f.y}</span>
                  <span className="text-gold"> ···· </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}

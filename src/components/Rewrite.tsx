import { BUILD_ORDER, DWG, REWRITE, SOURCES } from "../data/sia";
import { Reveal, SectionHead } from "./Reveal";

export default function Rewrite() {
  return (
    <section id="rewrite" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          sheet="05"
          kicker="correction notice"
          tone="text-stamp"
          title={
            <>
              The last response, <span className="text-stamp">struck</span>
              <br />
              and rewritten.
            </>
          }
          sub="You asked for a rewrite without forcing. This sheet does it literally: the closing paragraph of the previous answer on the left, struck; the substance it should have carried on the right — including the one thing no architecture document may omit: what its author cannot do."
        />

        <div className="grid lg:grid-cols-2 gap-6">
          <Reveal dir="rv-l">
            <div className="panel p-6 md:p-8 h-full border-t-2 border-t-stamp relative">
              <div className="absolute top-6 right-6">
                <span className="stamp text-[10px]">struck — vacuous</span>
              </div>
              <div className="kicker text-stamp mb-6">as issued</div>
              <blockquote className="text-fog text-[15px] leading-relaxed line-through decoration-stamp/70 decoration-2">
                {REWRITE.said}
              </blockquote>
              <p className="font-mono text-[11px] text-dim mt-6 leading-relaxed border-t hairline pt-4">{REWRITE.saidNote}</p>
            </div>
          </Reveal>

          <Reveal dir="rv-r" delay={100}>
            <div className="panel p-6 md:p-8 h-full border-t-2 border-t-jade">
              <div className="kicker text-jade mb-6">as it should read</div>
              <ol className="space-y-5">
                {REWRITE.should.map((s, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="font-mono text-[11px] text-jade shrink-0 pt-0.5">{String(i + 1).padStart(2, "0")}</span>
                    <p className="text-paper/90 text-[14px] leading-relaxed">{s}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>

        {/* build order */}
        <div className="mt-20">
          <Reveal>
            <div className="flex items-center gap-4 mb-8">
              <div className="kicker">build order — the better-code path</div>
              <div className="flex-1 h-px bg-line" />
              <span className="font-mono text-[10px] text-dim">each phase is graded by the one before it</span>
            </div>
          </Reveal>
          <div className="grid md:grid-cols-5 gap-px bg-line border hairline">
            {BUILD_ORDER.map((b, i) => (
              <Reveal key={b.phase} delay={i * 70} className="h-full">
                <div className="bg-panel p-5 h-full group hover:bg-raise transition-colors duration-300 relative">
                  <div className="flex items-baseline justify-between">
                    <span className="display text-3xl text-cyan">P{b.phase}</span>
                    <span className="font-mono text-[9.5px] text-dim">{b.time}</span>
                  </div>
                  <h3 className="display text-[14px] text-paper mt-3 leading-snug">{b.name}</h3>
                  <div className="font-mono text-[10.5px] text-jade mt-2">{b.sys}</div>
                  <p className="text-fog text-[12px] leading-relaxed mt-3">{b.why}</p>
                  <div className="mt-4 pt-3 border-t hairline">
                    <div className="font-mono text-[9.5px] text-dim uppercase tracking-[0.14em]">blocked on</div>
                    <div className="font-mono text-[10.5px] text-gold mt-1">{b.needs}</div>
                  </div>
                  {i < BUILD_ORDER.length - 1 && (
                    <svg className="hidden md:block absolute top-1/2 -right-2.5 w-4 h-4 -translate-y-1/2 z-10 text-cyan/60" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                      <path d="M3 8h10M10 5l3 3-3 3" />
                    </svg>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* sources + colophon */}
        <div className="mt-16 grid lg:grid-cols-12 gap-6">
          <Reveal className="lg:col-span-7">
            <div className="panel p-6 md:p-8 h-full">
              <div className="kicker mb-5">primary sources — read across this session's four audits</div>
              <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5">
                {SOURCES.map((s) => (
                  <li key={s.url} className="flex items-start gap-3">
                    <span className="mt-1.5 w-1.5 h-1.5 bg-cyan shrink-0" />
                    <a href={s.url} target="_blank" rel="noreferrer" className="link-ext text-fog text-[12.5px] leading-snug hover:text-cyan">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={100} className="lg:col-span-5">
            <div className="panel p-6 md:p-8 h-full border-l-2 border-l-cyan">
              <div className="kicker text-cyan mb-4">closing note — rev 0.0.1</div>
              <p className="text-fog text-[14px] leading-relaxed">
                A first-of-its-kind drawing is not a claim of completion; it is a claim of{" "}
                <span className="text-paper">honest sequencing</span>. Build D4 and C3. Answer REQ-04 with two hundred
                graded cases. Then let the ledger tell you — not me — whether plane D deserves plane E's trust. If it
                does, revision 0.0.2 gets drawn. If it doesn't, the ledger will say so, and that is the system already
                working.
              </p>
              <p className="font-mono text-[10.5px] text-dim mt-5 leading-relaxed">
                // the model writing this cannot run the drawing.
                <br />// the drawing, once built, no longer needs the model's humility —
                <br />// the envelope does that job.
              </p>
            </div>
          </Reveal>
        </div>
      </div>

      {/* footer */}
      <footer className="mt-24 border-t hairline bg-deep/60">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-10 flex flex-col md:flex-row gap-6 md:items-center justify-between">
          <div>
            <div className="display text-lg">
              DWG {DWG.no} <span className="text-cyan">▮</span>
            </div>
            <p className="font-mono text-[11px] text-dim mt-2 leading-relaxed">
              self-improving agent · cognitive architecture · rev {DWG.rev} · drafted from four forensically-read
              codebases · unbuilt by design until the ledger exists
            </p>
          </div>
          <div className="font-mono text-[11px] text-dim space-y-1.5 md:text-right">
            <div>
              planes <span className="text-cyan">5</span> · subsystems <span className="text-cyan">14</span> · laws{" "}
              <span className="text-gold">5</span> · levels <span className="text-jade">6</span> · forced ties{" "}
              <span className="text-paper">0</span>
            </div>
            <div>nothing improves unless something independent can say it did.</div>
          </div>
        </div>
      </footer>
    </section>
  );
}

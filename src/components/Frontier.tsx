import { FRONTIER, SOURCES } from "../data/atlas";
import { Reveal, SectionHead } from "./Reveal";

export default function Frontier() {
  return (
    <section id="frontier" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="05"
          kicker="the open frontier"
          tone="text-sky"
          title={
            <>
              Where the recursion
              <br />
              <span className="text-sky">actually stops — for now.</span>
            </>
          }
          sub="Five questions the field has not closed. Each one is a live research program, not a solved problem — and each one is where the next doubling of capability (or the next failure) will come from."
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FRONTIER.map((f, i) => (
            <Reveal key={f.q} delay={(i % 3) * 80}>
              <div className="group panel p-6 h-full transition-all duration-300 hover:-translate-y-1 hover:border-line2">
                <span className="display font-bold text-4xl text-line2 group-hover:text-sky transition-colors duration-300">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="display font-semibold text-lg leading-snug mt-4 text-snow group-hover:text-sky transition-colors duration-300">
                  {f.q}
                </h3>
                <p className="text-fog text-[13.5px] leading-relaxed mt-3">{f.body}</p>
              </div>
            </Reveal>
          ))}
          {/* verdict card */}
          <Reveal delay={160}>
            <div className="panel border-l-2 border-l-gold p-6 h-full flex flex-col justify-center">
              <div className="kicker text-gold mb-3">the verdict</div>
              <p className="text-snow/90 text-[14.5px] leading-relaxed">
                If you must name one framework: it is the <span className="text-gold font-semibold">measured-recursion stack</span> —
                CoALA as the map, Self-Rewarding LMs as the engine, RLVR as the scaler, skill libraries as the memory,
                and a ledger at every level so that <em>improvement</em> never gets confused with <em>accumulation</em>.
                That ledger is the whole lesson of the two audits behind this page.
              </p>
            </div>
          </Reveal>
        </div>

        {/* sources */}
        <Reveal delay={100} className="mt-12">
          <div className="panel p-6 md:p-8">
            <div className="kicker mb-5">primary sources — read, not paraphrased</div>
            <ul className="grid md:grid-cols-2 gap-x-8 gap-y-2.5">
              {SOURCES.map((s) => (
                <li key={s.url} className="flex items-start gap-3">
                  <span className="mt-1.5 w-1.5 h-1.5 bg-jade shrink-0" />
                  <a href={s.url} target="_blank" rel="noreferrer" className="link-ext text-fog text-[13px] leading-snug hover:text-jade">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>

      {/* footer */}
      <footer className="mt-24 border-t hairline bg-deep/60">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-10 flex flex-col md:flex-row gap-6 md:items-center justify-between">
          <div>
            <div className="display font-bold text-xl">
              RSI ATLAS<span className="text-gold">▮</span>
            </div>
            <p className="font-mono text-[11px] text-dim mt-2 leading-relaxed">
              fourth reading in a series: autoresearch (loop without memory) → SkillRL (memory without attribution) →
              SkillRL² (attribution) → this atlas (the stack that ties them together)
            </p>
          </div>
          <div className="font-mono text-[11px] text-dim space-y-1.5 md:text-right">
            <div>
              levels <span className="text-sky">6</span> · frameworks ranked <span className="text-gold">10</span> · laws{" "}
              <span className="text-coral">5</span> · open questions <span className="text-jade">5</span>
            </div>
            <div>measure the improvement, or it isn't improvement.</div>
          </div>
        </div>
      </footer>
    </section>
  );
}

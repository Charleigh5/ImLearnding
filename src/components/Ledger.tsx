import { LEDGER, REPO, SOURCES } from "../data/dossier";
import { Reveal, SectionHead } from "./Reveal";

export default function Ledger() {
  return (
    <section id="ledger" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="06"
          kicker="the ledger"
          tone="text-cobalt"
          title={
            <>
              Before / after — <span className="text-cobalt">line by line.</span>
            </>
          }
          sub="The claim, audited dimension by dimension. Nothing here requires forking autoresearch; RECUR is a wrapper that leaves Karpathy's three-file thesis intact — and makes it actually self-improving."
        />

        <Reveal>
          <div className="panel overflow-hidden">
            <div className="hidden md:grid grid-cols-12 gap-px bg-line border-b hairline">
              <div className="bg-deep p-4 col-span-3 kicker">dimension</div>
              <div className="bg-deep p-4 col-span-4 kicker text-rose">autoresearch v0</div>
              <div className="bg-deep p-4 col-span-5 kicker text-teal">with RECUR kernel</div>
            </div>
            {LEDGER.map((row, i) => (
              <div
                key={row.dim}
                className={`grid md:grid-cols-12 gap-px bg-line ${i < LEDGER.length - 1 ? "border-b hairline" : ""}`}
              >
                <div className="bg-panel md:col-span-3 p-4 md:p-5 display font-semibold text-snow text-[15px] flex items-center">
                  {row.dim}
                </div>
                <div className="bg-panel/70 md:col-span-4 p-4 md:p-5 text-fog text-sm leading-relaxed border-l-2 border-rose/40">
                  {row.before}
                </div>
                <div className="bg-panel/70 md:col-span-5 p-4 md:p-5 text-snow/90 text-sm leading-relaxed border-l-2 border-teal/40">
                  {row.after}
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={120} className="mt-10 grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 panel border-l-2 border-l-amber p-6 md:p-8">
            <div className="kicker text-amber mb-4">verdict</div>
            <h3 className="display text-2xl md:text-3xl font-bold leading-tight">
              autoresearch proved the loop. RECUR makes it a learner.
            </h3>
            <p className="text-fog leading-relaxed mt-5">
              Karpathy's repo is the correct <em>atom</em> of autonomous research — fixed budget, fair metric,
              reviewable diffs — and its minimalism is a feature, not an oversight. But an atom that forgets,
              self-grades, and can't re-weight its own curiosity is a tool that gets used overnight, not a system
              that gets smarter monthly. The eight missing organs above are each small, each mechanical, and each
              compatible with the three-file design. Bolt them on and the README's own teaser stops being a warning
              and starts being a roadmap: generation 10,205 is only reachable by a codebase that{" "}
              <span className="text-snow">remembers every one of the previous 10,204</span>.
            </p>
          </div>
          <div className="lg:col-span-5 panel p-6 md:p-8">
            <div className="kicker mb-5">colophon — sources read</div>
            <ul className="space-y-2.5">
              {SOURCES.map((s) => (
                <li key={s.url} className="flex items-start gap-3">
                  <span className="mt-1.5 w-1.5 h-1.5 bg-teal shrink-0" />
                  <a href={s.url} target="_blank" rel="noreferrer" className="link-ext text-fog text-[13.5px] leading-snug hover:text-teal">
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
              RECUR<span className="text-amber">▮</span>
            </div>
            <p className="font-mono text-[11px] text-dim mt-2 leading-relaxed">
              a self-improvement audit of {REPO.owner}/{REPO.name}@{REPO.commit} · not affiliated with the repo ·
              evidence quotes belong to their sources
            </p>
          </div>
          <div className="font-mono text-[11px] text-dim space-y-1.5 md:text-right">
            <div>
              findings <span className="text-rose">8</span> · subsystems <span className="text-teal">5</span> · files{" "}
              <span className="text-amber">5</span> · changes to train.py <span className="text-snow">0</span>
            </div>
            <div>propose → verify → archive → remember → evolve</div>
          </div>
        </div>
      </footer>
    </section>
  );
}

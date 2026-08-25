import { REPO, SOURCES } from "../data/skillrl";
import { Reveal, SectionHead } from "./Reveal";

const LEDGER = [
  { dim: "what improves", before: "policy weights + library contents", after: "policy + library + which skills actually earn their slot" },
  { dim: "update operator", before: "SkillBank ← SkillBank ∪ S_new (Algorithm 1 L29)", after: "union + measured retirement + semantic merge via remove_skill()" },
  { dim: "retrieval signal", before: "cosine(task description, skill) or keyword category", after: "similarity × measured lift, no recency privilege for dyn_" },
  { dim: "who distills", before: "o3 via Azure — empty-cred stub, silent [] on parse failure", after: "student proposes, teacher verifies; loud failure on empty" },
  { dim: "feedback integrity", before: "step function at δ=0.4; #57 ran as a silent no-op", after: "assertions on alignment & non-emptiness; graded preconditions reward" },
  { dim: "cold-start data", before: "teacher-simulated traces, never environment-verified", after: "synthetic traces rolled out and filtered against real env success" },
  { dim: "taxonomy", before: "keyword chains; unknown goals silently skipped", after: "failure-embedding clusters; categories are data, not if/elif" },
  { dim: "the knobs", before: "δ, top_k, quota frozen at training start", after: "per-category bandits — the mechanism finally observes its own outcomes" },
];

export default function Verdict() {
  return (
    <section id="verdict" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="06"
          kicker="the ledger"
          tone="text-gold"
          title={
            <>
              Before / after, <span className="text-gold">dimension by dimension.</span>
            </>
          }
          sub="The claim, audited and answered. Nothing here asks SkillRL to stop being itself — the three-stage pipeline, the hierarchical bank, the GRPO substrate all stay. What changes is that the loop finally has an instrument pointed at itself."
        />

        <Reveal>
          <div className="panel overflow-hidden">
            <div className="hidden md:grid grid-cols-12 gap-px bg-line border-b hairline">
              <div className="bg-deep p-4 col-span-3 kicker">dimension</div>
              <div className="bg-deep p-4 col-span-4 kicker text-coral">skillrl as shipped</div>
              <div className="bg-deep p-4 col-span-5 kicker text-jade">with skillrl² patches</div>
            </div>
            {LEDGER.map((row, i) => (
              <div key={row.dim} className={`grid md:grid-cols-12 gap-px bg-line ${i < LEDGER.length - 1 ? "border-b hairline" : ""}`}>
                <div className="bg-panel md:col-span-3 p-4 md:p-5 display font-semibold text-snow text-[15px] flex items-center">{row.dim}</div>
                <div className="bg-panel/70 md:col-span-4 p-4 md:p-5 text-fog text-[13px] leading-relaxed border-l-2 border-coral/40 font-mono">{row.before}</div>
                <div className="bg-panel/70 md:col-span-5 p-4 md:p-5 text-snow/90 text-[13px] leading-relaxed border-l-2 border-jade/40">{row.after}</div>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="grid lg:grid-cols-12 gap-6 mt-10">
          <Reveal dir="rv-l" className="lg:col-span-7">
            <div className="panel border-l-2 border-l-jade p-6 md:p-8 h-full">
              <div className="kicker text-jade mb-4">verdict</div>
              <h3 className="display text-2xl md:text-3xl font-bold leading-tight">
                SkillRL proved abstraction beats memorization. Its sequel has to prove evolution beats accumulation.
              </h3>
              <p className="text-fog leading-relaxed mt-5">
                This is the most important repo in its lineage, and the audit is affectionate: the design instincts —
                keep failures, compress experience, co-evolve library and policy — are exactly right. But a system
                whose only verb is <span className="font-mono text-gold">∪</span> is accumulating, not evolving. The
                difference is measurement. A ledger over what gets injected closes every critical finding at once,
                because amnesia, borrowed agency, and frozen knobs are all just what happens when nothing in the loop
                can answer the question{" "}
                <span className="text-snow italic">"did that actually help?"</span> The ablation says evolution is
                worth 5.5 points today. With retirement, utility ranking, and a mechanism that tunes its own δ, that's
                the component with the most headroom in the entire framework — and the sandbox above is the argument.
              </p>
            </div>
          </Reveal>

          <Reveal dir="rv-r" delay={100} className="lg:col-span-5">
            <div className="panel p-6 md:p-8 h-full">
              <div className="kicker mb-5">primary sources — read, not paraphrased</div>
              <ul className="space-y-2.5">
                {SOURCES.map((s) => (
                  <li key={s.url} className="flex items-start gap-3">
                    <span className="mt-1.5 w-1.5 h-1.5 bg-jade shrink-0" />
                    <a href={s.url} target="_blank" rel="noreferrer" className="link-ext text-fog text-[13px] leading-snug hover:text-jade">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="font-mono text-[10px] text-dim mt-5 leading-relaxed">
                // sim numbers are synthetic by design — a miniature of the loop's
                <br />// governance regimes, not a benchmark claim.
              </p>
            </div>
          </Reveal>
        </div>
      </div>

      {/* footer */}
      <footer className="mt-24 border-t hairline bg-deep/60">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-10 flex flex-col md:flex-row gap-6 md:items-center justify-between">
          <div>
            <div className="display font-bold text-xl">
              SkillRL<span className="text-jade">²</span> audit<span className="text-gold">▮</span>
            </div>
            <p className="font-mono text-[11px] text-dim mt-2 leading-relaxed">
              a code-level reading of {REPO.owner}/{REPO.name}@{REPO.commit} · paper {REPO.paper} · unaffiliated with
              the authors · their numbers quoted from their tables
            </p>
          </div>
          <div className="font-mono text-[11px] text-dim space-y-1.5 md:text-right">
            <div>
              findings <span className="text-coral">8</span> · patches <span className="text-jade">4</span> · files read{" "}
              <span className="text-gold">2 in full</span> · commits cited <span className="text-snow">3</span>
            </div>
            <div>∪ is not a strategy. measure what you inject.</div>
          </div>
        </div>
      </footer>
    </section>
  );
}

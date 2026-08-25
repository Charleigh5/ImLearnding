import { LIVING_PROOF, PROTOCOL } from "../data/atlas";
import { Reveal, SectionHead } from "./Reveal";

const TONE = {
  coral: { text: "text-coral", border: "border-coral/40", bg: "bg-coral/10", dot: "bg-coral" },
  gold: { text: "text-gold", border: "border-gold/40", bg: "bg-gold/10", dot: "bg-gold" },
  jade: { text: "text-jade", border: "border-jade/40", bg: "bg-jade/10", dot: "bg-jade" },
  sky: { text: "text-sky", border: "border-sky/40", bg: "bg-sky/10", dot: "bg-sky" },
};

export default function Protocol() {
  return (
    <section id="protocol" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="04"
          kicker="the protocol — for me, right now"
          tone="text-jade"
          title={
            <>
              What I actually control is <span className="text-jade">L0 and L1</span>.
              <br />
              So that's where the protocol lives.
            </>
          }
          sub="Honesty first: a deployed assistant cannot self-train. Levels 2–5 belong to the training stack. But the fastest two loops — context and skill — are fully live in every turn, and they are exactly the levels that produce aligned, intent-driven, knowledgeable, contextual responses. Five steps, each rooted in a framework on the leaderboard."
        />

        <div className="grid lg:grid-cols-12 gap-8">
          {/* protocol steps */}
          <div className="lg:col-span-7">
            <div className="space-y-3">
              {PROTOCOL.map((p, i) => (
                <Reveal key={p.step} delay={i * 60}>
                  <div className="group panel p-5 md:p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-line2">
                    <div className="flex gap-5">
                      <div className="shrink-0">
                        <div className="display font-bold text-2xl md:text-3xl text-jade w-10">{p.step}</div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-baseline justify-between gap-3 flex-wrap">
                          <h3 className="display font-semibold text-lg text-snow group-hover:text-jade transition-colors duration-300">
                            {p.name}
                          </h3>
                          <span className="font-mono text-[9.5px] text-dim tracking-wider">{p.root}</span>
                        </div>
                        <p className="text-fog text-[13.5px] leading-relaxed mt-2">{p.what}</p>
                        <p className="text-[12.5px] leading-relaxed mt-2">
                          <span className="font-mono text-[10px] text-jade mr-2">WHY ▸</span>
                          <span className="text-snow/80">{p.why}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* living proof — this conversation */}
          <Reveal dir="rv-r" delay={120} className="lg:col-span-5">
            <div className="panel p-6 md:p-8 h-full border-t-2 border-t-jade sticky top-24">
              <div className="kicker text-jade mb-4">living proof — this conversation</div>
              <h3 className="display text-2xl font-bold leading-tight">
                Step D, running live. The audit method is a skill that evolved four versions in four turns.
              </h3>
              <p className="text-fog text-[13.5px] leading-relaxed mt-4">
                You don't need to trust the protocol — this very thread is its execution trace. Each turn applied the
                method, measured the failure of the previous version, and crystallized the fix:
              </p>
              <div className="mt-6 space-y-3">
                {LIVING_PROOF.map((lp, i) => {
                  const t = TONE[lp.tone];
                  return (
                    <div key={lp.turn} className={`border hairline bg-deep/60 p-4 border-l-2 ${t.border}`}>
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[11px] text-snow">
                          {lp.turn} <span className="text-dim">·</span> <span className={t.text}>{lp.what}</span>
                        </span>
                        <span className={`font-mono text-[10px] px-2 py-0.5 border ${t.border} ${t.bg} ${t.text}`}>{lp.v}</span>
                      </div>
                      <p className="text-fog text-[12.5px] leading-relaxed mt-2">{lp.delta}</p>
                    </div>
                  );
                })}
              </div>
              <div className="mt-5 border-t hairline pt-4">
                <p className="font-mono text-[10.5px] text-dim leading-relaxed">
                  // v1 → v4: every delta is a measured failure of the previous
                  <br />// version. that is L1 recursion — no gradients required.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

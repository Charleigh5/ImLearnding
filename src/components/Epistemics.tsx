import { INFO_CLASSES, REPOS, REQ_STATUS } from "../data/sia";
import { Reveal, SectionHead } from "./Reveal";

const DOT: Record<string, string> = {
  answered: "bg-jade text-jade",
  partial: "bg-gold text-gold",
  pending: "bg-line2 text-dim",
};

export default function Epistemics() {
  const counts = Object.values(REQ_STATUS).reduce(
    (a, v) => ({ ...a, [v.status]: ((a as Record<string, number>)[v.status] ?? 0) + 1 }),
    {} as Record<string, number>
  );

  return (
    <section id="epistemics" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          sheet="01"
          kicker="epistemics"
          tone="text-cyan"
          title={
            <>
              What information would let me
              <br />
              produce <span className="text-cyan">better code.</span>
            </>
          }
          sub="Asked twice now, so answered properly and specifically: seven inputs, what each one unlocks in this drawing, and the current status of each. This sheet is the drawing's dependency list — not decoration."
        />

        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-3">
            {INFO_CLASSES.map((c, i) => {
              const st = REQ_STATUS[c.n]?.status ?? "pending";
              return (
                <Reveal key={c.n} delay={i * 50}>
                  <div className="group panel p-5 md:p-6 flex gap-5 transition-all duration-300 hover:border-line2 hover:-translate-y-0.5">
                    <div className="shrink-0 flex flex-col items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${DOT[st].split(" ")[0]}`} />
                      <span className="font-mono text-[10px] text-dim writing-vertical hidden sm:block [writing-mode:vertical-rl] tracking-[0.2em]">
                        {c.n}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-baseline justify-between gap-4 flex-wrap">
                        <h3 className="display text-[15px] md:text-lg text-paper group-hover:text-cyan transition-colors duration-300">
                          {c.what}
                        </h3>
                        <span className={`font-mono text-[9.5px] tracking-[0.18em] uppercase ${DOT[st].split(" ")[1]}`}>
                          {st === "partial" ? "partially answered" : st}
                        </span>
                      </div>
                      <p className="text-fog text-[13.5px] leading-relaxed mt-2">{c.why}</p>
                      {REQ_STATUS[c.n]?.note && (
                        <div
                          className={`mt-3 border-l-2 px-3 py-2 ${
                            st === "partial" ? "border-gold/60 bg-gold/5" : "border-jade/60 bg-jade/5"
                          }`}
                        >
                          <p className={`font-mono text-[10.5px] leading-relaxed ${st === "partial" ? "text-gold" : "text-jade"}`}>
                            RESOLUTION ▸ {REQ_STATUS[c.n].note}
                          </p>
                        </div>
                      )}
                      <div className="mt-3 font-mono text-[10.5px] text-dim">
                        <span className="text-cyan">unlocks ▸</span> {c.unlocks}
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>

          {/* session status rail */}
          <div className="lg:col-span-4">
            <Reveal dir="rv-r" delay={100}>
              <div className="panel p-6 md:p-7 lg:sticky lg:top-24">
                <div className="kicker mb-5">session status</div>
                <div className="space-y-4">
                  {[
                    { l: "answered", n: counts.answered ?? 0, tone: "bg-jade", text: "text-jade" },
                    { l: "partially", n: counts.partial ?? 0, tone: "bg-gold", text: "text-gold" },
                    { l: "pending — with you", n: counts.pending ?? 0, tone: "bg-line2", text: "text-fog" },
                  ].map((r) => (
                    <div key={r.l}>
                      <div className="flex justify-between font-mono text-[11px] mb-1.5">
                        <span className="text-fog">{r.l}</span>
                        <span className={r.text}>{r.n} / 7</span>
                      </div>
                      <div className="h-1.5 bg-line overflow-hidden">
                        <div className={`h-full ${r.tone} transition-all duration-1000`} style={{ width: `${(r.n / 7) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 border-t hairline pt-5">
                  <p className="text-fog text-[13px] leading-relaxed">
                    REQ-07 is live: every correction you've issued this session — forensic citations, named non-goals,
                    “don't force anything” — operated as a skill update on the working set. The remaining four are yours to
                    answer; the drawing sharpens exactly where you do.
                  </p>
                  <p className="font-mono text-[10px] text-dim mt-4 leading-relaxed">
                    // note: “better code” here means code for{" "}
                    <span className="text-cyan">your</span> agent.
                    <br />// the drawing is substrate-agnostic until REQ-02 lands.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* repos as found */}
        <div className="mt-20">
          <Reveal>
            <div className="flex items-center gap-4 mb-8">
              <div className="kicker">appendix — the three repos, as found</div>
              <div className="flex-1 h-px bg-line" />
              <span className="font-mono text-[10px] text-dim">no forced ties · verdicts stamped</span>
            </div>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-4">
            {REPOS.map((r, i) => (
              <Reveal key={r.repo} delay={i * 90}>
                <div className="panel p-6 h-full flex flex-col border-t-2 border-t-line2 hover:border-t-cyan transition-colors duration-300">
                  <div className="flex items-start justify-between gap-3">
                    <a
                      href={`https://github.com/${r.repo}`}
                      target="_blank"
                      rel="noreferrer"
                      className="link-ext font-mono text-[13px] text-paper hover:text-cyan break-all"
                    >
                      {r.repo}
                    </a>
                  </div>
                  <div className={`font-mono text-[10px] tracking-[0.16em] mt-3 ${r.verdictTone}`}>{r.verdict}</div>
                  <div className="font-mono text-[10px] text-dim mt-1">read: {r.read}</div>
                  <p className="text-fog text-[13px] leading-relaxed mt-4">{r.facts}</p>
                  <div className="mt-4 border-l-2 border-cyan/40 pl-3">
                    <p className="text-paper/90 text-[13px] leading-relaxed">{r.role}</p>
                  </div>
                  <div className="mt-4 pt-4 border-t hairline mt-auto">
                    <p className="font-mono text-[11px] text-dim leading-relaxed">
                      <span className="text-stamp">caveat ▸</span> {r.limit}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

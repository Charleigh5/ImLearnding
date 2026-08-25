import { FRAMEWORKS } from "../data/atlas";
import { Reveal, SectionHead } from "./Reveal";

const LEVEL_TONE: Record<string, string> = {
  L0: "text-sky border-sky/40 bg-sky/10",
  L1: "text-jade border-jade/40 bg-jade/10",
  L2: "text-gold border-gold/40 bg-gold/10",
  L3: "text-sky border-sky/40 bg-sky/10",
  L4: "text-coral border-coral/40 bg-coral/10",
  "L1·L4": "text-jade border-jade/40 bg-jade/10",
  L5: "text-gold border-gold/40 bg-gold/10",
};

const BAR_TONE: Record<string, string> = {
  L0: "bg-sky",
  L1: "bg-jade",
  L2: "bg-gold",
  L3: "bg-sky",
  L4: "bg-coral",
  "L1·L4": "bg-jade",
  L5: "bg-gold",
};

export default function Leaderboard() {
  return (
    <section id="board" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="02"
          kicker="the leaderboard"
          tone="text-gold"
          title={
            <>
              Ranked by one thing only:
              <br />
              <span className="text-gold">demonstrated recursive lift.</span>
            </>
          }
          sub="Not citations, not stars — measured evidence that a system improved its own capability, from its own outputs, on a held-out signal. Numbers quoted from each work's own reporting; the bar shows relative depth of the recursion, not a shared scale."
        />

        <div className="grid md:grid-cols-2 gap-4">
          {FRAMEWORKS.map((f, i) => (
            <Reveal key={f.name} delay={(i % 2) * 90}>
              <div className="group panel p-5 md:p-6 h-full transition-all duration-300 hover:-translate-y-1 hover:border-line2">
                <div className="flex items-baseline gap-4">
                  <span className={`display font-bold text-3xl md:text-4xl ${f.rank <= 3 ? "text-gold" : "text-dim"} w-12 shrink-0`}>
                    {String(f.rank).padStart(2, "0")}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <h3 className="display font-semibold text-lg md:text-xl text-snow group-hover:text-gold transition-colors duration-300">
                        {f.name}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className={`font-mono text-[10px] px-2 py-1 border ${LEVEL_TONE[f.level]}`}>{f.level}</span>
                        <span className="font-mono text-[10px] text-dim">{f.year}</span>
                      </div>
                    </div>
                    <p className="text-fog text-[13.5px] leading-relaxed mt-2">{f.lift}</p>
                    <div className="mt-4 flex items-center gap-3">
                      <div className="meter flex-1">
                        <i className={BAR_TONE[f.level]} style={{ width: `${Math.max(28, 100 - (f.rank - 1) * 8)}%` }} />
                      </div>
                      <span className="font-mono text-[10px] text-dim shrink-0">loop: {f.loop}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120} className="mt-8 border hairline bg-deep/50 p-5 flex flex-col md:flex-row gap-4 md:items-center">
          <span className="font-mono text-[11px] text-gold tracking-widest shrink-0">READ THE RANKING ▸</span>
          <p className="text-fog text-sm leading-relaxed">
            The top three are not the biggest papers — they're the deepest recursions. Self-Rewarding LMs ranks first
            because it improves the <em>judge</em>, and every level above inherits the judge's quality. AlphaEvolve
            ranks by depth, not breadth: it improved the pipeline that trains itself. Everything on this board shares
            one trait the two audits in this series identified as the dividing line — a signal that can say{" "}
            <span className="text-snow">"did the improvement actually improve anything?"</span>
          </p>
        </Reveal>
      </div>
    </section>
  );
}

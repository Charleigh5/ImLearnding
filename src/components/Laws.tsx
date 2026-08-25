import { LAWS } from "../data/atlas";
import { Reveal, SectionHead } from "./Reveal";

const TONE = {
  coral: { text: "text-coral", border: "border-coral/40", dot: "bg-coral" },
  gold: { text: "text-gold", border: "border-gold/40", dot: "bg-gold" },
  jade: { text: "text-jade", border: "border-jade/40", dot: "bg-jade" },
  sky: { text: "text-sky", border: "border-sky/40", dot: "bg-sky" },
};

export default function Laws() {
  return (
    <section id="laws" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="03"
          kicker="five laws"
          tone="text-coral"
          title={
            <>
              What every run in the field
              <br />
              keeps <span className="text-coral">re-learning the hard way.</span>
            </>
          }
          sub="Distilled from the two audits in this series and the surveys above them. These are not aspirations — each one is a failure someone already paid for, with the receipt cited."
        />

        <div className="space-y-4">
          {LAWS.map((law, i) => {
            const t = TONE[law.tone];
            return (
              <Reveal key={law.no} delay={i * 60}>
                <div className={`group panel border-l-2 ${t.border} p-6 md:p-8 transition-all duration-300 hover:translate-x-1.5`}>
                  <div className="grid md:grid-cols-12 gap-5 md:gap-8 items-start">
                    <div className="md:col-span-2 flex md:flex-col items-center md:items-start gap-4">
                      <span className={`display font-bold text-5xl md:text-6xl ${t.text}`}>{law.no}</span>
                      <span className={`w-2.5 h-2.5 rounded-full ${t.dot} pulse-dot`} style={{ animationDelay: `${i * 0.4}s` }} />
                    </div>
                    <div className="md:col-span-6">
                      <h3 className="display font-bold text-xl md:text-2xl text-snow group-hover:text-snow/100">{law.name}</h3>
                      <p className={`font-mono text-[12px] mt-2 ${t.text}`}>"{law.statement}"</p>
                      <p className="text-fog text-[14px] leading-relaxed mt-3">{law.body}</p>
                    </div>
                    <div className="md:col-span-4 md:border-l hairline md:pl-8">
                      <div className="kicker mb-2">receipt</div>
                      <p className="font-mono text-[11px] text-dim leading-relaxed">{law.source}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

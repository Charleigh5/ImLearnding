import { useState } from "react";
import { FINDINGS, type Finding } from "../data/skillrl";
import { Reveal, SectionHead } from "./Reveal";

const SEV: Record<Finding["severity"], { text: string; badge: string; left: string; fill: string }> = {
  CRITICAL: { text: "text-coral", badge: "border-coral/50 bg-coral/10 text-coral", left: "border-l-coral", fill: "bg-coral" },
  HIGH: { text: "text-gold", badge: "border-gold/50 bg-gold/10 text-gold", left: "border-l-gold", fill: "bg-gold" },
  MEDIUM: { text: "text-sage", badge: "border-sage/50 bg-sage/10 text-sage", left: "border-l-sage", fill: "bg-sage" },
};

type Sev = Finding["severity"] | "ALL";

function FindingCard({ f, open, onToggle }: { f: Finding; open: boolean; onToggle: () => void }) {
  const sev = SEV[f.severity];
  return (
    <Reveal>
      <div id={f.id} className={`panel border-l-2 ${sev.left} transition-colors duration-300 ${open ? "border-line2" : "hover:border-line2"}`}>
        <button onClick={onToggle} className="w-full text-left p-5 md:p-6 cursor-pointer group" aria-expanded={open}>
          <div className="flex items-start gap-4 md:gap-6">
            <div className="display text-3xl md:text-4xl font-bold text-line2 group-hover:text-fog transition-colors duration-300 leading-none mt-0.5">
              {f.no}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap mb-2">
                <span className={`font-mono text-[9.5px] tracking-[0.18em] px-2 py-0.5 border ${sev.badge}`}>{f.severity}</span>
                <span className="font-mono text-[10px] text-dim">{f.cite}</span>
              </div>
              <h3 className="display text-lg md:text-[1.35rem] font-semibold leading-snug text-snow group-hover:text-jade transition-colors duration-200">
                {f.title}
              </h3>
            </div>
            <svg
              className={`w-5 h-5 shrink-0 mt-2 text-dim transition-transform duration-400 ${open ? "rotate-45 text-jade" : ""}`}
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M10 4v12M4 10h12" />
            </svg>
          </div>
        </button>
        <div className={`expander ${open ? "open" : ""}`}>
          <div>
            <div className="px-5 md:px-6 pb-6 md:pl-[4.5rem] md:pr-8">
              <p className="text-fog leading-relaxed text-[14.5px] max-w-3xl">{f.claim}</p>
              <div className="mt-5 border-t hairline pt-4">
                <div className="kicker mb-3">evidence trail</div>
                <ul className="space-y-2.5">
                  {f.evidence.map((e, i) => (
                    <li key={i} className="flex gap-3 text-[13px] text-fog leading-relaxed">
                      <span className={`font-mono text-[10px] mt-1 shrink-0 ${sev.text}`}>E{i + 1}</span>
                      <span className="font-mono text-[12px] leading-relaxed text-fog/90">{e}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className={`mt-5 inline-flex items-center gap-2 font-mono text-[11px] px-3 py-2 border ${sev.badge}`}>
                <span>→</span> {f.fix}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export default function Findings() {
  const [open, setOpen] = useState<string | null>("f1");
  const [sev, setSev] = useState<Sev>("ALL");
  const shown = FINDINGS.filter((f) => sev === "ALL" || f.severity === sev);
  const counts = {
    ALL: FINDINGS.length,
    CRITICAL: FINDINGS.filter((f) => f.severity === "CRITICAL").length,
    HIGH: FINDINGS.filter((f) => f.severity === "HIGH").length,
    MEDIUM: FINDINGS.filter((f) => f.severity === "MEDIUM").length,
  };

  return (
    <section id="dossier" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          no="03"
          kicker="the dossier — read from source"
          tone="text-coral"
          title={
            <>
              Eight places where the
              <br />
              recursion <span className="text-coral">stops recursing.</span>
            </>
          }
          sub="Every finding below is cited to a file, a line of Algorithm 1, or a commit — not to a vibe. Three are critical because each one alone can make the 'self-improvement' loop run as a silent no-op or a monotonically growing liability."
        />

        <Reveal className="mb-8 flex flex-wrap items-center gap-2">
          {(["ALL", "CRITICAL", "HIGH", "MEDIUM"] as Sev[]).map((s) => (
            <button
              key={s}
              onClick={() => setSev(s)}
              className={`font-mono text-[11px] px-3 py-2 border cursor-pointer transition-colors duration-200 ${
                sev === s
                  ? s === "CRITICAL"
                    ? "border-coral/60 bg-coral/10 text-coral"
                    : s === "HIGH"
                    ? "border-gold/60 bg-gold/10 text-gold"
                    : s === "MEDIUM"
                    ? "border-sage/60 bg-sage/10 text-sage"
                    : "border-jade/60 bg-jade/10 text-jade"
                  : "border-line text-fog hover:border-line2"
              }`}
            >
              {s} · {counts[s]}
            </button>
          ))}
          <span className="ml-auto font-mono text-[10px] text-dim hidden md:inline">
            click a finding for its evidence trail
          </span>
        </Reveal>

        <div className="space-y-4 max-w-5xl">
          {shown.map((f) => (
            <FindingCard key={f.id} f={f} open={open === f.id} onToggle={() => setOpen(open === f.id ? null : f.id)} />
          ))}
        </div>

        <Reveal delay={80} className="mt-10 max-w-5xl border hairline bg-deep/50 p-5 flex flex-col md:flex-row gap-4 md:items-center">
          <span className="font-mono text-[11px] text-coral tracking-widest shrink-0">THE PATTERN ▸</span>
          <p className="text-fog text-sm leading-relaxed">
            Read together, the findings aren't eight bugs — they're one absence. SkillRL has a loop that{" "}
            <span className="text-snow">adds</span> but no instrument that <span className="text-snow">measures</span>:
            no ledger, no utility signal, no invariant on the feedback itself, no way for the mechanism to observe its
            own outcomes. Everything else — the borrowed teacher, the keyword taxonomy, the frozen knobs — is downstream
            of that missing instrument.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

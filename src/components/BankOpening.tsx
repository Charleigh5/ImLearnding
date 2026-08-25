import { useState } from "react";
import { HEADLINE_STATS, REPO, SPECIMENS, TICKER_EVENTS, type Specimen } from "../data/skillrl";
import { Reveal } from "./Reveal";

const KIND_META: Record<Specimen["kind"], { label: string; tone: string; badge: string }> = {
  general: { label: "general", tone: "text-jade", badge: "border-jade/40 bg-jade/10 text-jade" },
  task: { label: "task-specific", tone: "text-gold", badge: "border-gold/40 bg-gold/10 text-gold" },
  mistake: { label: "mistake", tone: "text-coral", badge: "border-coral/40 bg-coral/10 text-coral" },
};

type Filter = "all" | "general" | "task" | "mistake";

function SpecimenCard({ s }: { s: Specimen }) {
  const meta = KIND_META[s.kind];
  return (
    <div className={`specimen ${meta.tone} panel p-4 flex flex-col gap-2 min-h-[164px]`}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10.5px] text-dim">{s.id}</span>
        <span className={`font-mono text-[9px] tracking-[0.14em] uppercase px-1.5 py-0.5 border ${meta.badge}`}>
          {meta.label}
        </span>
      </div>
      <div className="display font-semibold text-[17px] leading-tight text-snow">{s.title}</div>
      <p className="text-fog text-[12.5px] leading-snug flex-1">{s.body}</p>
      <div className="flex items-center justify-between gap-2 border-t hairline pt-2">
        <span className="font-mono text-[9.5px] text-dim">{s.env}</span>
        <span className="font-mono text-[9.5px] text-dim truncate max-w-[70%]" title={s.when}>
          {s.kind === "mistake" ? s.when : `apply: ${s.when}`}
        </span>
      </div>
    </div>
  );
}

export default function BankOpening() {
  const [filter, setFilter] = useState<Filter>("all");
  const [env, setEnv] = useState<"all" | "ALFWorld" | "WebShop">("all");
  const shown = SPECIMENS.filter(
    (s) => (filter === "all" || s.kind === filter) && (env === "all" || s.env === env)
  );

  return (
    <header id="boot" className="relative pt-28 md:pt-36">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="grid lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-7">
            <Reveal>
              <div className="kicker text-jade">
                deep-dive audit · {REPO.owner}/{REPO.name}@{REPO.commit} · paper {REPO.paper}
              </div>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="display font-bold mt-5 text-[2.5rem] leading-[0.99] sm:text-6xl xl:text-[4.3rem]">
                Recursive —
                <br />
                until you read
                <br />
                <span className="text-jade">add_skills()</span><span className="text-dim">.</span>
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="mt-7 text-fog leading-relaxed max-w-xl md:text-lg">
                SkillRL is the most serious attempt yet at agents that improve themselves: distill trajectories into a
                hierarchical <span className="text-snow">SkillBank</span>, cold-start the model to use it, then let the
                library and the policy co-evolve under GRPO. It works — <span className="text-jade font-medium">89.9%</span> on
                ALFWorld, past GPT-4o and Gemini-2.5-Pro. But I read the runtime source, the generation script, and the
                commit history: the recursion is a one-way valve. Nothing is measured, nothing retires, and the "self"
                doing the improving is an <span className="text-gold">o3 API</span> behind empty credentials.
              </p>
            </Reveal>
            <Reveal delay={240} className="mt-8 flex flex-wrap gap-3">
              <a href="#dossier" className="btn btn-solid">
                read the 8 findings <span aria-hidden>↓</span>
              </a>
              <a href="#patches" className="btn">
                the 4 patches <span aria-hidden>▸</span>
              </a>
              <a href="#evsim" className="btn btn-gold">
                run the evolution sim <span aria-hidden>⚡</span>
              </a>
            </Reveal>
          </div>

          {/* the bank itself — characteristic opener */}
          <div className="lg:col-span-5">
            <Reveal dir="rv-r" delay={120}>
              <div className="panel p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="kicker">specimen wall — live from the SkillBank</div>
                  <span className="font-mono text-[10px] text-dim">fig. 00</span>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {(["all", "general", "task", "mistake"] as Filter[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`font-mono text-[10.5px] px-2.5 py-1.5 border cursor-pointer transition-colors duration-200 ${
                        filter === f ? "border-jade/60 bg-jade/10 text-jade" : "border-line text-fog hover:border-line2"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                  <span className="w-px bg-line mx-1" />
                  {(["all", "ALFWorld", "WebShop"] as const).map((e) => (
                    <button
                      key={e}
                      onClick={() => setEnv(e)}
                      className={`font-mono text-[10.5px] px-2.5 py-1.5 border cursor-pointer transition-colors duration-200 ${
                        env === e ? "border-gold/60 bg-gold/10 text-gold" : "border-line text-fog hover:border-line2"
                      }`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto scroll-slim pr-1">
                  {shown.map((s, i) => (
                    <div key={`${s.id}-${s.title}-${i}`} className="chip-stagger on">
                      <SpecimenCard s={s} />
                    </div>
                  ))}
                  {shown.length === 0 && (
                    <p className="col-span-2 font-mono text-[11px] text-dim py-8 text-center">no specimens match — the taxonomy is only as wide as its keywords.</p>
                  )}
                </div>
                <p className="font-mono text-[10px] text-dim mt-3 leading-relaxed">
                  // real entries from the paper's Tables 5–8. note what's absent:
                  <br />// no usage count · no utility score · no retirement date.
                </p>
              </div>
            </Reveal>
          </div>
        </div>

        {/* stat strip */}
        <Reveal delay={100} className="mt-12 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-px bg-line border hairline">
          {HEADLINE_STATS.map((s) => (
            <div key={s.l} className="bg-deep p-4 group hover:bg-panel transition-colors duration-300">
              <div className="display text-xl md:text-2xl font-bold text-snow group-hover:text-jade transition-colors duration-300">{s.v}</div>
              <div className="font-mono text-[9.5px] text-fog tracking-[0.12em] uppercase mt-1.5">{s.l}</div>
              <div className="font-mono text-[9px] text-dim mt-1">{s.note}</div>
            </div>
          ))}
        </Reveal>
      </div>

      {/* evolution ticker */}
      <div className="mt-12 md:mt-16 border-y hairline bg-deep/60 overflow-hidden">
        <div className="ticker-track py-3">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0">
              {TICKER_EVENTS.map((ev, i) => (
                <span key={`${dup}-${i}`} className="font-mono text-[11px] tracking-wide px-6 whitespace-nowrap">
                  <span className={ev.includes("silently") || ev.includes("crowded") || ev.includes("retired") ? "text-coral" : ev.includes("mint") || ev.includes("crosses") ? "text-jade" : "text-gold"}>
                    {ev}
                  </span>
                  <span className="text-dim"> ···· </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}

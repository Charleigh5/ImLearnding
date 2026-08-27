import { useMemo, useState } from "react";
import {
  ATLAS_HONESTY,
  CATEGORIES,
  DIMS,
  FEAS_META,
  LEVERS,
  PRIO_META,
  RESEARCH_LOG,
  SHORTLIST,
  type DimId,
  type Feas,
} from "../data/cognition";
import { useSIA } from "../core/SIAContext";
import { Reveal, SectionHead } from "./Reveal";

type Lens = "dim" | "lever" | "priority";

const LENSES: { id: Lens; label: string }[] = [
  { id: "dim", label: "by dimension" },
  { id: "lever", label: "by lever" },
  { id: "priority", label: "by ornith priority" },
];

export default function CognitionAtlas() {
  const { record } = useSIA();
  const [lens, setLens] = useState<Lens>("priority");
  const [dimFilter, setDimFilter] = useState<DimId | null>(null);
  const [feasFilters, setFeasFilters] = useState<Set<Feas>>(new Set());
  const [prioFilter, setPrioFilter] = useState<number | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const dimCount = useMemo(() => {
    const m = new Map<DimId, number>();
    CATEGORIES.forEach((c) => m.set(c.dim, (m.get(c.dim) ?? 0) + 1));
    return m;
  }, []);

  const filtered = useMemo(
    () =>
      CATEGORIES.filter(
        (c) =>
          (!dimFilter || c.dim === dimFilter) &&
          (feasFilters.size === 0 || feasFilters.has(c.feas)) &&
          (prioFilter === null || c.priority === prioFilter)
      ),
    [dimFilter, feasFilters, prioFilter]
  );

  const groups = useMemo(() => {
    if (lens === "dim") {
      return DIMS.filter((d) => filtered.some((c) => c.dim === d.id)).map((d) => ({
        key: d.id,
        title: `${d.id} · ${d.name}`,
        tone: d.tone,
        items: filtered.filter((c) => c.dim === d.id),
      }));
    }
    if (lens === "lever") {
      return LEVERS.filter((l) => filtered.some((c) => c.levers[0] === l.id)).map((l) => ({
        key: l.id,
        title: l.name,
        tone: "text-fog",
        items: filtered.filter((c) => c.levers[0] === l.id),
      }));
    }
    return [0, 1, 2]
      .filter((p) => filtered.some((c) => c.priority === p))
      .map((p) => ({
        key: `p${p}`,
        title: p === 0 ? "P0 · DO FIRST — the Ornith spine" : p === 1 ? "P1 · NEXT — compounding layers" : "P2 · LATER — research & polish",
        tone: p === 0 ? "text-heat" : p === 1 ? "text-jade" : "text-dim",
        items: filtered.filter((c) => c.priority === p),
      }));
  }, [lens, filtered]);

  const matrix = useMemo(() => {
    const feasKeys: Feas[] = ["train-local", "infer", "env", "data", "eval", "research"];
    return feasKeys.map((f) => ({
      feas: f,
      cells: [0, 1, 2].map((p) => CATEGORIES.filter((c) => c.feas === f && c.priority === p).length),
    }));
  }, []);

  const toggleFeas = (f: Feas) => {
    const next = new Set(feasFilters);
    if (next.has(f)) next.delete(f);
    else next.add(f);
    setFeasFilters(next);
    record("select", `atlas:feas=${f}`);
  };

  const resetAll = () => {
    setDimFilter(null);
    setFeasFilters(new Set());
    setPrioFilter(null);
    record("select", "atlas:filters-reset");
  };

  const hasFilters = dimFilter !== null || feasFilters.size > 0 || prioFilter !== null;

  return (
    <section id="atlas" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          sheet="09"
          kicker="cognitive atlas · the full-spectrum sweep"
          tone="text-cyan"
          title={
            <>
              Thirty minute categories.
              <br />
              Six axes. <span className="text-cyan">One local model to evolve.</span>
            </>
          }
          sub="Every fine-grained capability tangential to Ornith's reasoning and coding, dissected to its evidence, its lever, its local feasibility, and its wiring point in this framework. Switch lenses to read the same thirty facts three ways — as cognition, as mechanism, as build order."
        />

        {/* research passes provenance */}
        <Reveal className="mb-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-line border hairline">
            {RESEARCH_LOG.map((r) => (
              <div key={r.pass} className="bg-panel p-4 group hover:bg-raise transition-colors duration-200">
                <div className="flex items-center justify-between">
                  <span className="display text-xl text-cyan">PASS {r.pass}</span>
                  <span className="font-mono text-[9.5px] text-dim">{r.grounds}</span>
                </div>
                <div className="font-mono text-[10.5px] text-paper/90 mt-2 uppercase tracking-[0.14em]">{r.topic}</div>
                <p className="text-fog text-[11.5px] leading-relaxed mt-2">{r.found}</p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* strata band */}
        <Reveal>
          <div className="panel p-5 md:p-6">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
              <div className="kicker">strata — click an axis to filter</div>
              <div className="flex items-center gap-3">
                {hasFilters && (
                  <button onClick={resetAll} className="font-mono text-[10px] text-stamp hover:text-paper transition-colors cursor-pointer">
                    ↺ clear filters
                  </button>
                )}
                <span className="font-mono text-[10px] text-dim">
                  {filtered.length}/{CATEGORIES.length} categories
                </span>
              </div>
            </div>
            <div className="flex h-14 border hairline overflow-hidden">
              {DIMS.map((d) => {
                const n = dimCount.get(d.id) ?? 0;
                const active = dimFilter === d.id;
                return (
                  <button
                    key={d.id}
                    onClick={() => {
                      setDimFilter(active ? null : d.id);
                      record("select", `atlas:dim=${d.id}`);
                    }}
                    style={{ flexGrow: n, flexBasis: 0 }}
                    className={`relative ${d.bg} border-r border-line last:border-r-0 transition-all duration-300 cursor-pointer ${
                      active ? "opacity-100 ring-1 ring-inset ring-cyan/60" : dimFilter ? "opacity-35 hover:opacity-70" : "opacity-80 hover:opacity-100"
                    }`}
                    title={`${d.name} — ${n} categories`}
                  >
                    <span className={`absolute inset-0 flex items-center justify-center gap-2 font-mono text-[11px] ${d.tone}`}>
                      <span className="display text-sm">{d.id}</span>
                      <span className="hidden md:inline text-[10px] text-fog">{d.name}</span>
                      <span className="text-[9px] text-dim">{n}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* lens + feasibility controls */}
            <div className="flex flex-wrap items-center gap-3 mt-5">
              <div className="flex border hairline">
                {LENSES.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => {
                      setLens(l.id);
                      record("select", `atlas:lens=${l.id}`);
                    }}
                    className={`font-mono text-[10.5px] px-3.5 py-2 tracking-[0.12em] uppercase transition-colors duration-200 cursor-pointer border-r hairline last:border-r-0 ${
                      lens === l.id ? "bg-cyan/15 text-cyan" : "text-fog hover:text-paper hover:bg-deep/60"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(FEAS_META) as Feas[]).map((f) => {
                  const on = feasFilters.has(f);
                  return (
                    <button
                      key={f}
                      onClick={() => toggleFeas(f)}
                      className={`font-mono text-[9.5px] tracking-[0.1em] px-2.5 py-1.5 border transition-all duration-200 cursor-pointer ${
                        on ? FEAS_META[f].tone : "border-line text-dim hover:border-line2 hover:text-fog"
                      }`}
                    >
                      {on ? "◉ " : "○ "}
                      {FEAS_META[f].label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </Reveal>

        {/* leverage matrix + field */}
        <div className="grid lg:grid-cols-12 gap-6 mt-6">
          {/* matrix rail */}
          <div className="lg:col-span-3">
            <Reveal dir="rv-l">
              <div className="panel p-5 lg:sticky lg:top-24">
                <div className="kicker mb-4">leverage matrix</div>
                <div className="font-mono text-[9px] text-dim mb-2 flex justify-between">
                  <span>feas ↓ · priority →</span>
                  <span>P0 P1 P2</span>
                </div>
                <div className="space-y-1.5">
                  {matrix.map((row) => (
                    <div key={row.feas} className="flex items-center gap-2">
                      <span className={`font-mono text-[8.5px] tracking-[0.08em] w-[92px] shrink-0 px-1.5 py-1 border text-center ${FEAS_META[row.feas].tone}`}>
                        {FEAS_META[row.feas].label.split(" ·")[0]}
                      </span>
                      {row.cells.map((n, p) => {
                        const active = prioFilter === p && feasFilters.size === 1 && feasFilters.has(row.feas);
                        return (
                          <button
                            key={p}
                            onClick={() => {
                              if (active) {
                                setPrioFilter(null);
                                setFeasFilters(new Set());
                              } else {
                                setPrioFilter(p);
                                setFeasFilters(new Set([row.feas]));
                              }
                              record("select", `atlas:cell=${row.feas}/P${p}`);
                            }}
                            className={`flex-1 h-8 border font-mono text-[11px] transition-all duration-200 cursor-pointer ${
                              active
                                ? "border-cyan bg-cyan/20 text-cyan"
                                : n > 0
                                ? "border-line bg-deep/60 text-paper/80 hover:border-cyan/50 hover:text-cyan"
                                : "border-line/50 bg-deep/30 text-dim/40"
                            }`}
                          >
                            {n > 0 ? n : "·"}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
                <p className="font-mono text-[9.5px] text-dim mt-4 leading-relaxed">
                  // click a cell to cross-filter.
                  <br />// the hot corner — TRAINABLE × P0 —
                  <br />// is where the next revision is built.
                </p>
                <div className="mt-5 border-t hairline pt-4">
                  <div className="kicker mb-3">pass provenance</div>
                  <div className="space-y-1.5 font-mono text-[9.5px] text-dim leading-relaxed">
                    <div><span className="text-cyan">I</span> RLVR corpus → L1 V4 E4</div>
                    <div><span className="text-cyan">II</span> PRM/ORM → V1 L3</div>
                    <div><span className="text-cyan">III</span> test-time search → P2 P4</div>
                    <div><span className="text-cyan">IV</span> teacherless self-play → L4 L2</div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          {/* category field */}
          <div className="lg:col-span-9 space-y-10">
            {groups.map((g) => (
              <div key={g.key}>
                <Reveal>
                  <div className="flex items-center gap-4 mb-4">
                    <h3 className={`display text-lg md:text-xl ${g.tone}`}>{g.title}</h3>
                    <div className="flex-1 h-px bg-line" />
                    <span className="font-mono text-[10px] text-dim">{g.items.length} categories</span>
                  </div>
                </Reveal>
                <div className="grid md:grid-cols-2 gap-3">
                  {g.items.map((c, i) => {
                    const dim = DIMS.find((d) => d.id === c.dim)!;
                    const expanded = open === c.code;
                    return (
                      <Reveal key={c.code} delay={(i % 2) * 60}>
                        <div
                          className={`panel border-l-2 ${dim.edge} p-4 md:p-5 h-full transition-all duration-300 cursor-pointer ${
                            expanded ? "border-cyan/50 -translate-y-0.5" : "hover:border-line2 hover:-translate-y-0.5"
                          }`}
                          onClick={() => {
                            setOpen(expanded ? null : c.code);
                            record("select", `atlas:${c.code}`);
                          }}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-baseline gap-2.5">
                              <span className={`display text-lg ${dim.tone}`}>{c.code}</span>
                              <h4 className="display text-[14px] text-paper leading-snug">{c.name}</h4>
                            </div>
                            <span className={`font-mono text-[8.5px] tracking-[0.12em] px-1.5 py-0.5 border shrink-0 ${PRIO_META[c.priority].tone}`}>
                              {PRIO_META[c.priority].label}
                            </span>
                          </div>
                          <p className="text-fog text-[12.5px] leading-relaxed mt-2.5">{c.line}</p>
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            <span className={`font-mono text-[8.5px] tracking-[0.1em] px-1.5 py-0.5 border ${FEAS_META[c.feas].tone}`}>
                              {FEAS_META[c.feas].label}
                            </span>
                            <span className="font-mono text-[8.5px] tracking-[0.1em] px-1.5 py-0.5 border border-line text-dim">
                              → wires {c.wiring}
                            </span>
                          </div>
                          <div className={`expander ${expanded ? "open" : ""}`}>
                            <div>
                              <div className="mt-4 pt-3 border-t hairline space-y-3">
                                <div>
                                  <div className="font-mono text-[9px] text-dim tracking-[0.18em] uppercase">evidence</div>
                                  <div className="font-mono text-[10.5px] text-fog mt-1 leading-relaxed">{c.evidence.join(" · ")}</div>
                                </div>
                                <div>
                                  <div className="font-mono text-[9px] text-dim tracking-[0.18em] uppercase">why ornith</div>
                                  <p className="text-paper/90 text-[12px] leading-relaxed mt-1">{c.ornithWhy}</p>
                                </div>
                                <div>
                                  <div className="font-mono text-[9px] text-cyan tracking-[0.18em] uppercase">first concrete move</div>
                                  <p className="text-cyan/90 text-[12px] leading-relaxed mt-1 font-mono">{c.firstMove}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                          {!expanded && (
                            <div className="font-mono text-[9px] text-dim mt-3">▸ expand — evidence · ornith rationale · first move</div>
                          )}
                        </div>
                      </Reveal>
                    );
                  })}
                </div>
              </div>
            ))}
            {groups.length === 0 && (
              <div className="panel p-10 text-center font-mono text-[12px] text-dim">
                no categories match the current filters — <button onClick={resetAll} className="text-cyan hover:text-paper cursor-pointer">clear them</button>
              </div>
            )}
          </div>
        </div>

        {/* the Ornith shortlist */}
        <div className="mt-20">
          <Reveal>
            <div className="flex items-center gap-4 mb-8">
              <div className="kicker text-heat">the ornith spine — eight moves, in build order</div>
              <div className="flex-1 h-px bg-line" />
              <span className="font-mono text-[10px] text-dim">each step's output feeds the next</span>
            </div>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-line border hairline">
            {SHORTLIST.map((c, i) => {
              const dim = DIMS.find((d) => d.id === c.dim)!;
              return (
                <Reveal key={c.code} delay={i * 60} className="h-full">
                  <div className="bg-panel p-5 h-full group hover:bg-raise transition-colors duration-300">
                    <div className="flex items-baseline justify-between">
                      <span className="display text-3xl text-heat">{String(i + 1).padStart(2, "0")}</span>
                      <span className={`display text-sm ${dim.tone}`}>{c.code}</span>
                    </div>
                    <h3 className="display text-[13.5px] text-paper mt-2.5 leading-snug">{c.name}</h3>
                    <p className="font-mono text-[10.5px] text-cyan mt-2.5 leading-relaxed">{c.firstMove}</p>
                    <div className="mt-3 pt-3 border-t hairline font-mono text-[9px] text-dim">
                      {FEAS_META[c.feas].label} · wires {c.wiring}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <Reveal delay={120} className="mt-6 border hairline bg-deep/50 p-5 flex flex-col md:flex-row gap-4 md:items-center">
            <span className="font-mono text-[11px] text-heat tracking-widest shrink-0">READ THE ORDER ▸</span>
            <p className="text-fog text-sm leading-relaxed">
              Verification before training, always: the sandbox (V3) and the contamination-proof eval (E1) exist before a
              single weight moves — because L2's "keep the passing traces" needs a trustworthy definition of{" "}
              <span className="text-paper">passing</span>. Only then does the weight-level sequence begin: rejection
              sampling (cheapest), tool-call and navigation SFT (the agentic floor), step-level credit (V1), reflection
              traces (P3) — and RLVR (L1) last, when the verifier, the hack-detectors and the eval rig can all vouch for
              what "better" means. That sequence IS the framework evolving: every later lever is graded by an earlier one.
            </p>
          </Reveal>
        </div>

        {/* honesty */}
        <Reveal className="mt-8">
          <div className="border hairline bg-deep/50 p-5 flex flex-col md:flex-row gap-4 md:items-start">
            <span className="font-mono text-[11px] text-stamp tracking-widest shrink-0">ATLAS HONESTY CLAUSE ▸</span>
            <p className="text-fog text-sm leading-relaxed">{ATLAS_HONESTY}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

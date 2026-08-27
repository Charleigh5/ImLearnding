import { useMemo } from "react";
import { P0_BUILD, SUBSTRATE } from "../data/sia";
import { useSIA } from "../core/SIAContext";
import { GATE, propose } from "../core/verifier";
import { Reveal, SectionHead } from "./Reveal";

const SHEET_LABEL: Record<string, string> = {
  boot: "00 title",
  epistemics: "01 epistemics",
  architecture: "02 drawing",
  ladder: "03 ladder",
  p0: "04 p0",
  req04: "05 req-04",
  rewrite: "06 correction",
  forge: "07 forge",
  ornith: "08 ornith",
  atlas: "09 atlas",
  sandbox: "10 sandbox",
  spine: "11 spine",
  req04exec: "12 ground truth",
};

const TYPE_META: Record<string, { g: string; c: string }> = {
  dwell: { g: "◔", c: "text-cyan" },
  select: { g: "◆", c: "text-jade" },
  nav: { g: "→", c: "text-sky" },
  verdict: { g: "⚖", c: "text-gold" },
  veto: { g: "✕", c: "text-stamp" },
};

const LEVEL_TONE: Record<string, string> = {
  stamp: "text-stamp border-stamp/50 bg-stamp/10",
  jade: "text-jade border-jade/50 bg-jade/10",
  gold: "text-gold border-gold/50 bg-gold/10",
};

function Meter({ label, have, need, display, pass }: { label: string; have: number; need: number; display: string; pass: boolean }) {
  const pct = Math.min(100, (have / need) * 100);
  return (
    <div>
      <div className="flex justify-between items-baseline font-mono text-[10.5px] mb-1">
        <span className="text-fog">{label}</span>
        <span className={pass ? "text-jade" : "text-dim"}>
          {display} <span className="text-dim">/ {need}</span>
        </span>
      </div>
      <div className="h-1.5 bg-line overflow-hidden">
        <div className={`h-full transition-all duration-700 ${pass ? "bg-jade" : "bg-cyan/50"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function LedgerSheet() {
  const { events, verdicts, path, pathVersion, vetoes, margin, focus, intact, veto } = useSIA();
  const live = useMemo(() => propose(events), [events]);
  const ev = live.evidence;
  const stream = [...events].reverse().slice(0, 16);
  const domDisplay = ev.dominance === Infinity ? "∞" : ev.dominance.toFixed(2);

  return (
    <section id="p0" className="relative py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <SectionHead
          sheet="04"
          kicker="p0 as built — the substrate answer, running"
          tone="text-jade"
          title={
            <>
              The drawing now runs <span className="text-jade">its own P0</span>
              <br />
              on you, with your consent.
            </>
          }
          sub="REQ-02 resolved: API-only substrate, browser persistence, zero training access — so P0 is not a spec here, it is code in this repository, and this page is its first deployment. Everything you do on this site — reading, clicking, lingering — enters an append-only ledger; every eighth entry, a verifier proposes a skill and gates it behind four invariants. Below, the machinery is exposed, not hidden."
        />

        {/* substrate certificate */}
        <Reveal>
          <div className="panel p-6 md:p-8 relative overflow-hidden">
            <div className="absolute top-6 right-6 hidden sm:block">
              <span className="stamp stamp-gold text-[11px]">substrate locked — api-only</span>
            </div>
            <div className="kicker text-jade mb-4">substrate certificate — req-02, resolved</div>
            <p className="text-fog max-w-3xl leading-relaxed text-[14.5px]">{SUBSTRATE.resolvedBy}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-line border hairline mt-6 font-mono text-[10px]">
              {SUBSTRATE.facts.map((f) => (
                <div key={f.l} className="bg-deep px-3 py-2.5">
                  <div className="text-dim tracking-[0.18em] uppercase text-[9px]">{f.l}</div>
                  <div className="mt-1 text-paper">{f.v}</div>
                </div>
              ))}
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 mt-4">
              {SUBSTRATE.levels.map((l) => (
                <div key={l.l} className="group border hairline bg-deep/50 p-3.5 transition-all duration-200 hover:border-line2 hover:-translate-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="display text-sm text-paper">{l.l}</span>
                    <span className={`font-mono text-[8.5px] tracking-[0.14em] px-1.5 py-0.5 border ${LEVEL_TONE[l.tone]}`}>{l.state}</span>
                  </div>
                  <div className="font-mono text-[10px] text-fog mt-1">{l.name}</div>
                  <p className="text-dim text-[11px] leading-relaxed mt-2">{l.note}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* live instrumentation */}
        <div className="grid lg:grid-cols-12 gap-6 mt-6">
          {/* ledger stream */}
          <Reveal dir="rv-l" className="lg:col-span-7">
            <div className="panel p-5 md:p-7 h-full flex flex-col">
              <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
                <div className="kicker">live ledger — B2 · append-only, hash-chained</div>
                <div className="flex items-center gap-3 font-mono text-[10px]">
                  <span className={intact ? "text-jade" : "text-stamp"}>chain {intact ? "intact ✓" : "broken ✗"}</span>
                  <span className="text-dim">{events.length} entries</span>
                </div>
              </div>
              <div className="codebox text-[11px] space-y-1 overflow-y-auto scroll-slim max-h-[420px] flex-1 pr-1">
                {stream.map((e, i) => {
                  const m = TYPE_META[e.type] ?? TYPE_META.dwell;
                  return (
                    <div key={e.id} className={`flex items-baseline gap-3 px-2 py-1 ${i === 0 ? "row-in bg-cyan/5" : ""} border-b border-line/40`}>
                      <span className="text-dim shrink-0">{new Date(e.ts).toTimeString().slice(0, 8)}</span>
                      <span className={`${m.c} shrink-0 w-4 text-center`}>{m.g}</span>
                      <span className="text-fog shrink-0 w-14">{e.type}</span>
                      <span className="text-paper/80 truncate">
                        {SHEET_LABEL[e.target] ?? e.target}
                        {e.dwellMs ? <span className="text-dim"> · {(e.dwellMs / 1000).toFixed(1)}s</span> : null}
                      </span>
                      <span className="ml-auto text-dim/60 shrink-0 hidden sm:inline">…{e.hash.slice(0, 6)}</span>
                    </div>
                  );
                })}
                {events.length === 0 && (
                  <div className="text-dim py-8 text-center leading-relaxed">
                    cold start — the ledger is empty.
                    <br />
                    read, click, linger. every action is an entry.
                  </div>
                )}
              </div>
              <p className="font-mono text-[10px] text-dim mt-4 leading-relaxed">
                // dwell commits when you leave a sheet (≥1.2s counts). nothing here is edited or
                <br />// deleted — GN-02. chain hash: toy djb2, labeled honestly; SHA-256 in production.
              </p>
            </div>
          </Reveal>

          {/* verifier console */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <Reveal dir="rv-r" delay={80}>
              <div className="panel p-5 md:p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="kicker">verifier console — C3 · evidence gate</div>
                  <span className="font-mono text-[10px] text-gold">margin {margin.toFixed(2)}</span>
                </div>
                <div className="space-y-3.5">
                  <Meter label="events logged" have={ev.events} need={GATE.MIN_EVENTS} display={`${ev.events}`} pass={ev.events >= GATE.MIN_EVENTS} />
                  <Meter label="sheets touched" have={ev.sheetsCovered} need={GATE.MIN_SHEETS} display={`${ev.sheetsCovered}`} pass={ev.sheetsCovered >= GATE.MIN_SHEETS} />
                  <Meter label="top attention share" have={ev.topShare} need={GATE.MIN_TOP_SHARE} display={`${(ev.topShare * 100).toFixed(0)}%`} pass={ev.topShare >= GATE.MIN_TOP_SHARE} />
                  <Meter label="top / second dominance" have={Math.min(ev.dominance, margin)} need={margin} display={domDisplay} pass={ev.dominance >= margin} />
                </div>
                <div className="mt-4 border-t hairline pt-3 flex items-center justify-between font-mono text-[10.5px]">
                  <span className="text-dim">current focus: <span className="text-cyan">{focus ? SHEET_LABEL[focus] ?? focus : "—"}</span></span>
                  <span className="text-dim">cycle: every 8th entry</span>
                </div>
              </div>
            </Reveal>

            <Reveal dir="rv-r" delay={160}>
              <div className="panel p-5 md:p-6">
                <div className="kicker mb-4">committed skill — L1 artifact</div>
                {path ? (
                  <>
                    <div className="flex flex-wrap gap-1.5">
                      {path.map((p, i) => (
                        <span key={p} className="flex items-center gap-1.5">
                          <span className="font-mono text-[10.5px] border border-jade/50 bg-jade/10 text-jade px-2 py-1">
                            {SHEET_LABEL[p] ?? p}
                          </span>
                          {i < path.length - 1 && <span className="text-dim text-[10px]">→</span>}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between mt-4 gap-3 flex-wrap">
                      <span className="font-mono text-[10px] text-dim">
                        v{pathVersion} · committed by verifier · {vetoes} E3 veto{vetoes === 1 ? "" : "es"} on record
                      </span>
                      <button onClick={veto} className="btn !py-2 !px-3 !text-[10px] hover:!border-stamp hover:!text-stamp">
                        ✕ veto — audit the judge
                      </button>
                    </div>
                    {vetoes > 0 && (
                      <p className="font-mono text-[10px] text-gold mt-3 leading-relaxed">
                        the judge learned from your audit: margin raised to {margin.toFixed(2)}. the next path must earn it harder.
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-dim font-mono text-[11px] leading-relaxed">
                    no skill committed yet — the gate is holding.
                    <br />
                    <span className="text-fog">that is the system working, not failing.</span>
                  </p>
                )}
              </div>
            </Reveal>

            <Reveal dir="rv-r" delay={220}>
              <div className="panel p-5 md:p-6 flex-1">
                <div className="kicker mb-4">verdict history — newest first</div>
                <div className="space-y-2.5 max-h-56 overflow-y-auto scroll-slim pr-1">
                  {[...verdicts].reverse().map((v, i) => (
                    <div
                      key={`${v.ts}-${i}`}
                      className={`border p-3 ${i === 0 ? "stamp-in" : ""} ${
                        v.verdict === "accept" ? "border-jade/40 bg-jade/5" : "border-stamp/40 bg-stamp/5"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-mono text-[10px] tracking-[0.2em] uppercase ${v.verdict === "accept" ? "text-jade" : "text-stamp"}`}>
                          {v.verdict}
                        </span>
                        <span className="font-mono text-[9.5px] text-dim">{new Date(v.ts).toTimeString().slice(0, 8)}</span>
                      </div>
                      <p className="text-fog text-[11.5px] leading-relaxed mt-1.5 font-mono">{v.reason}</p>
                    </div>
                  ))}
                  {verdicts.length === 0 && (
                    <p className="text-dim font-mono text-[11px] leading-relaxed">no verdicts yet — the verifier speaks on the 8th entry.</p>
                  )}
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* what was built + gate + honesty */}
        <div className="grid lg:grid-cols-12 gap-6 mt-6">
          <Reveal className="lg:col-span-6">
            <div className="panel p-6 md:p-7 h-full">
              <div className="kicker mb-5">as-built manifest — real files, this repository</div>
              <div className="space-y-2.5">
                {P0_BUILD.files.map((f) => (
                  <div key={f.f} className="group border hairline bg-deep/50 p-4 hover:border-jade/40 transition-colors duration-200">
                    <div className="font-mono text-[12px] text-jade">{f.f}</div>
                    <p className="text-fog text-[12.5px] leading-relaxed mt-1.5">{f.role}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={90} className="lg:col-span-3">
            <div className="panel p-6 md:p-7 h-full">
              <div className="kicker mb-5">the gate — C3 invariants</div>
              <div className="space-y-3">
                {P0_BUILD.gate.map((g) => (
                  <div key={g.k} className="border-b hairline pb-3 last:border-b-0 last:pb-0">
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="text-paper">{g.k}</span>
                      <span className="text-gold">{g.v}</span>
                    </div>
                    <p className="text-dim text-[11px] leading-relaxed mt-1">{g.why}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={160} className="lg:col-span-3">
            <div className="panel p-6 md:p-7 h-full border-l-2 border-l-cyan">
              <div className="kicker text-cyan mb-4">honesty clause</div>
              <p className="text-fog text-[13px] leading-relaxed">{P0_BUILD.honesty}</p>
              <p className="font-mono text-[10px] text-dim mt-5 leading-relaxed">
                // you are the E3 anchor. the veto button
                <br />// is not decoration — it is governance.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

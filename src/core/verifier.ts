/* ------------------------------------------------------------------ */
/*  SIA-001 · P0 — Verifier (C3)                                       */
/*  Proposes a skill (reading path) from ledger evidence and gates it  */
/*  behind four invariants. GN-01 as code: no update without a         */
/*  grounded verdict. The margin rises with every E3 veto — L3 live.   */
/* ------------------------------------------------------------------ */

import type { LedgerEvent } from "./ledger";

export interface PathEvidence {
  events: number;
  dwellTotal: number;
  topShare: number;
  sheetsCovered: number;
  dominance: number;
}

export interface SkillProposal {
  path: string[];
  evidence: PathEvidence;
}

export interface VerdictResult {
  verdict: "accept" | "reject";
  reason: string;
  proposal: SkillProposal;
}

export const GATE = {
  MIN_EVENTS: 8,
  MIN_TOP_SHARE: 0.2,
  MIN_SHEETS: 3,
  BASE_MARGIN: 1.15,
  VETO_PENALTY: 0.25,
};

/** The judge tightens every time the anchor overrides it. */
export function marginFor(vetoes: number): number {
  return GATE.BASE_MARGIN + GATE.VETO_PENALTY * vetoes;
}

/** Rank sheets by measured attention. The candidate skill is the ordering. */
export function propose(events: LedgerEvent[]): SkillProposal {
  const dwell = new Map<string, number>();
  for (const e of events) {
    if (e.type === "dwell" && e.dwellMs) {
      dwell.set(e.target, (dwell.get(e.target) ?? 0) + e.dwellMs);
    }
  }
  const ranked = [...dwell.entries()].sort((a, b) => b[1] - a[1]);
  const total = ranked.reduce((s, [, v]) => s + v, 0);
  const top = ranked[0]?.[1] ?? 0;
  const second = ranked[1]?.[1] ?? 0;
  return {
    path: ranked.filter(([, v]) => v > 0).slice(0, 5).map(([k]) => k),
    evidence: {
      events: events.length,
      dwellTotal: total,
      topShare: total > 0 ? top / total : 0,
      sheetsCovered: ranked.length,
      dominance: second > 0 ? top / second : top > 0 ? Infinity : 0,
    },
  };
}

export function verify(p: SkillProposal, vetoes: number): VerdictResult {
  const m = marginFor(vetoes);
  const ev = p.evidence;
  if (ev.events < GATE.MIN_EVENTS) {
    return { verdict: "reject", reason: `evidence thin — ${ev.events}/${GATE.MIN_EVENTS} events logged`, proposal: p };
  }
  if (ev.sheetsCovered < GATE.MIN_SHEETS) {
    return { verdict: "reject", reason: `attention too narrow — ${ev.sheetsCovered}/${GATE.MIN_SHEETS} sheets touched`, proposal: p };
  }
  if (ev.topShare < GATE.MIN_TOP_SHARE) {
    return {
      verdict: "reject",
      reason: `attention diffuse — top share ${(ev.topShare * 100).toFixed(0)}% < ${GATE.MIN_TOP_SHARE * 100}%`,
      proposal: p,
    };
  }
  if (ev.dominance < m) {
    return {
      verdict: "reject",
      reason: `no dominance — top/second ${ev.dominance.toFixed(2)} < margin ${m.toFixed(2)}${
        vetoes > 0 ? ` (raised by ${vetoes} E3 veto${vetoes > 1 ? "es" : ""})` : ""
      }`,
      proposal: p,
    };
  }
  return {
    verdict: "accept",
    reason: `path locked — ${p.path.join(" → ")} clears all four invariants`,
    proposal: p,
  };
}

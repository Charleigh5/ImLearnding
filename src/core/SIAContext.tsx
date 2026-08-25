/* ------------------------------------------------------------------ */
/*  SIA-001 · P0 — the cognitive loop, wired to the DOM                */
/*  Perception: IntersectionObserver dwell tracking                    */
/*  Memory:     append-only ledger (B2)                                */
/*  Proposal:   every 8th event, C3 proposes + verifies a path skill   */
/*  Governance: your veto is an E3 audit — it raises the margin (L3)   */
/* ------------------------------------------------------------------ */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ledger, type EventType, type LedgerEvent } from "./ledger";
import { marginFor, propose, verify } from "./verifier";

export interface VerdictEntry {
  ts: number;
  verdict: "accept" | "reject";
  reason: string;
  path: string[];
  vetoes: number;
}

interface SIAState {
  events: LedgerEvent[];
  verdicts: VerdictEntry[];
  path: string[] | null;
  pathVersion: number;
  vetoes: number;
  margin: number;
  focus: string | null;
  intact: boolean;
  record: (type: EventType, target: string, opts?: { dwellMs?: number; detail?: string }) => void;
  veto: () => void;
  setFocus: (f: string | null) => void;
}

const Ctx = createContext<SIAState | null>(null);

export function useSIA(): SIAState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSIA must be used inside <SIAProvider>");
  return v;
}

export function SIAProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<LedgerEvent[]>(() => ledger.all());
  const [focus, setFocus] = useState<string | null>(null);
  const lastCycle = useRef(0);

  useEffect(() => ledger.subscribe(() => setEvents(ledger.all())), []);

  const record = useCallback(
    (type: EventType, target: string, opts?: { dwellMs?: number; detail?: string }) => {
      ledger.record(type, target, opts ?? {});
    },
    []
  );

  /* ---- the proposal cycle: every 8th entry, C3 speaks ---- */
  useEffect(() => {
    const n = events.length;
    if (n > 0 && n % 8 === 0 && lastCycle.current !== n) {
      lastCycle.current = n;
      const vetoes = ledger.vetoes();
      const res = verify(propose(events), vetoes);
      ledger.record("verdict", "c3-verifier", {
        detail: JSON.stringify({ verdict: res.verdict, reason: res.reason, path: res.proposal.path, vetoes }),
      });
    }
  }, [events.length, events]);

  const veto = useCallback(() => {
    ledger.record("veto", "e3-audit", {
      detail: JSON.stringify({ note: "anchor override — margin raised by 0.25" }),
    });
  }, []);

  const derived = useMemo(() => {
    const verdicts: VerdictEntry[] = [];
    for (const e of events) {
      if (e.type === "verdict" && e.detail) {
        try {
          const d = JSON.parse(e.detail);
          verdicts.push({ ts: e.ts, verdict: d.verdict, reason: d.reason, path: d.path ?? [], vetoes: d.vetoes ?? 0 });
        } catch {
          /* a corrupt entry is skipped, never silently trusted */
        }
      }
    }
    const accepts = verdicts.filter((v) => v.verdict === "accept");
    const last = accepts[accepts.length - 1];
    const vetoes = events.filter((e) => e.type === "veto").length;
    return {
      verdicts,
      path: last ? last.path : null,
      pathVersion: accepts.length,
      vetoes,
      margin: marginFor(vetoes),
      intact: ledger.intact(),
    };
  }, [events]);

  return (
    <Ctx.Provider value={{ events, focus, record, veto, setFocus, ...derived }}>{children}</Ctx.Provider>
  );
}

/* ---- perception: dwell tracking for a set of section ids ---- */
export function useDwellTracking(ids: string[]) {
  const { record, setFocus } = useSIA();
  const enterRef = useRef<Map<string, number>>(new Map());
  const recRef = useRef(record);
  const focusRef = useRef(setFocus);
  recRef.current = record;
  focusRef.current = setFocus;

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          const id = en.target.id;
          if (en.isIntersecting) {
            enterRef.current.set(id, Date.now());
            focusRef.current(id);
          } else {
            const t0 = enterRef.current.get(id);
            if (t0) {
              const ms = Date.now() - t0;
              if (ms >= 1200) recRef.current("dwell", id, { dwellMs: ms });
              enterRef.current.delete(id);
            }
          }
        }
      },
      { threshold: 0.16 }
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join(",")]);
}

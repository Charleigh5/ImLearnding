/* ------------------------------------------------------------------ */
/*  SIA-001 · P0 — Ledger (B2 + D4)                                    */
/*  Append-only, hash-chained event log. GN-02 as code:                */
/*  rollback is a new entry, never an erasure.                         */
/* ------------------------------------------------------------------ */

export type EventType = "dwell" | "select" | "nav" | "verdict" | "veto";

export interface LedgerEvent {
  id: string;
  ts: number;
  type: EventType;
  target: string;
  dwellMs?: number;
  detail?: string; // JSON payload for verdict/veto entries
  prevHash: string;
  hash: string;
}

const KEY = "sia001-ledger-v1";

/** Toy integrity hash (djb2). Replace with SHA-256 in any real deployment. */
export function chainHash(prev: string, payload: string): string {
  let h = 5381;
  const s = prev + "|" + payload;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

function load(): LedgerEvent[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as LedgerEvent[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persist(events: LedgerEvent[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(events));
  } catch {
    /* storage full or blocked — the loop degrades to in-memory, honestly */
  }
}

export class Ledger {
  private events: LedgerEvent[];
  private listeners = new Set<() => void>();

  constructor() {
    this.events = load();
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    this.listeners.forEach((fn) => fn());
  }

  /** The only write path. Append, chain, persist, notify. No edit verb exists. */
  record(type: EventType, target: string, opts: { dwellMs?: number; detail?: string } = {}): LedgerEvent {
    const prev = this.events[this.events.length - 1];
    const prevHash = prev ? prev.hash : "genesis0";
    const ts = Date.now();
    const id = `ev-${ts.toString(36)}-${this.events.length}`;
    const payload = JSON.stringify({ type, target, dwellMs: opts.dwellMs, detail: opts.detail });
    const event: LedgerEvent = {
      id,
      ts,
      type,
      target,
      dwellMs: opts.dwellMs,
      detail: opts.detail,
      prevHash,
      hash: chainHash(prevHash, payload),
    };
    this.events = [...this.events, event];
    persist(this.events);
    this.emit();
    return event;
  }

  all(): LedgerEvent[] {
    return this.events;
  }

  count(): number {
    return this.events.length;
  }

  /** Cumulative dwell per target — the evidence the verifier reads. */
  dwellByTarget(): Map<string, number> {
    const m = new Map<string, number>();
    for (const e of this.events) {
      if (e.type === "dwell" && e.dwellMs) {
        m.set(e.target, (m.get(e.target) ?? 0) + e.dwellMs);
      }
    }
    return m;
  }

  vetoes(): number {
    return this.events.filter((e) => e.type === "veto").length;
  }

  /** Walk the chain; any edited or dropped entry breaks it. */
  intact(): boolean {
    let prev = "genesis0";
    for (const e of this.events) {
      if (e.prevHash !== prev) return false;
      const payload = JSON.stringify({ type: e.type, target: e.target, dwellMs: e.dwellMs, detail: e.detail });
      if (chainHash(prev, payload) !== e.hash) return false;
      prev = e.hash;
    }
    return true;
  }
}

export const ledger = new Ledger();

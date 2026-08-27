import { useEffect, useState } from "react";
import Architecture from "./components/Architecture";
import CognitionAtlas from "./components/CognitionAtlas";
import Epistemics from "./components/Epistemics";
import Forge from "./components/Forge";
import Ladder from "./components/Ladder";
import LedgerSheet from "./components/LedgerSheet";
import Ornith from "./components/Ornith";
import Req04Exec from "./components/Req04Exec";
import Req04Plan from "./components/Req04Plan";
import Rewrite from "./components/Rewrite";
import Sandbox from "./components/Sandbox";
import Spine from "./components/Spine";
import TitleSheet from "./components/TitleSheet";
import { SIAProvider, useDwellTracking, useSIA } from "./core/SIAContext";
import { Component, type ReactNode } from "react";

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center px-6">
          <div className="panel max-w-xl w-full p-8 border-l-2 border-l-stamp">
            <div className="kicker text-stamp">render fault — shown, not swallowed</div>
            <p className="font-mono text-sm text-paper mt-4 break-words">{String(this.state.error)}</p>
            <p className="text-fog text-sm mt-4 leading-relaxed">
              A component crashed and the boundary caught it, so you see this instead of a blank page. The stack is in
              the browser console; a hard refresh usually clears transient state.
            </p>
            <button className="btn btn-solid mt-6" onClick={() => window.location.reload()}>
              ↺ reload drawing
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const NAV = [
  { id: "boot", n: "00", l: "title sheet" },
  { id: "epistemics", n: "01", l: "epistemics" },
  { id: "architecture", n: "02", l: "the drawing" },
  { id: "ladder", n: "03", l: "ladder" },
  { id: "p0", n: "04", l: "p0 live" },
  { id: "req04", n: "05", l: "req-04" },
  { id: "rewrite", n: "06", l: "correction" },
  { id: "forge", n: "07", l: "the forge" },
  { id: "ornith", n: "08", l: "ornith" },
  { id: "atlas", n: "09", l: "atlas" },
  { id: "sandbox", n: "10", l: "v3 sandbox" },
  { id: "spine", n: "11", l: "spine" },
  { id: "req04exec", n: "12", l: "ground truth" },
];

const TRACKED = ["boot", "epistemics", "architecture", "ladder", "p0", "req04", "rewrite", "forge", "ornith", "atlas", "sandbox", "spine", "req04exec"];

function Nav() {
  const [p, setP] = useState(0);
  const [active, setActive] = useState("boot");
  const { events, focus, record } = useSIA();

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement;
        const total = h.scrollHeight - h.clientHeight;
        setP(total > 0 ? (h.scrollTop / total) * 100 : 0);
        let cur = "boot";
        for (const item of NAV) {
          const el = document.getElementById(item.id);
          if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) cur = item.id;
        }
        setActive(cur);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <nav className="fixed top-0 inset-x-0 z-50 border-b hairline bg-ink/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-5 md:px-8 h-14 flex items-center gap-5">
        <a href="#boot" className="display text-base tracking-wide shrink-0">
          SIA-001<span className="text-cyan">▮</span>
        </a>
        <span className="hidden xl:inline font-mono text-[10px] text-dim tracking-widest uppercase">
          rev 0.0.2 · p0 live
        </span>
        <div className="ml-auto flex items-center gap-1 overflow-x-auto scroll-slim">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => record("nav", item.id)}
              className={`font-mono text-[11px] px-2.5 py-2 whitespace-nowrap transition-colors duration-200 ${
                active === item.id ? "text-cyan" : "text-fog hover:text-paper"
              }`}
            >
              <span className="text-dim mr-1">{item.n}</span>
              {item.l}
            </a>
          ))}
        </div>
        {/* live instrumentation readout */}
        <div className="hidden md:flex items-center gap-2 border hairline bg-deep/60 px-3 py-1.5 shrink-0" title="live ledger readout — sheet 04">
          <span className={`w-1.5 h-1.5 rounded-full ${focus ? "bg-jade pulse-dot" : "bg-line2"}`} />
          <span className="font-mono text-[10px] text-fog whitespace-nowrap">
            REC <span className="text-cyan">{events.length}</span>
          </span>
        </div>
      </div>
      <div className="h-[2px] bg-line">
        <div className="h-full bg-gradient-to-r from-cyan via-jade to-gold transition-[width] duration-150" style={{ width: `${p}%` }} />
      </div>
    </nav>
  );
}

function Shell() {
  useDwellTracking(TRACKED);
  return (
    <div className="relative min-h-screen">
      <div className="bg-stage" aria-hidden />
      <div className="bg-grid" aria-hidden />
      <div className="bg-noise" aria-hidden />
      <Nav />
      <main>
        <TitleSheet />
        <Epistemics />
        <Architecture />
        <Ladder />
        <LedgerSheet />
        <Req04Plan />
        <Rewrite />
        <Forge />
        <Ornith />
        <CognitionAtlas />
        <Sandbox />
        <Spine />
        <Req04Exec />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SIAProvider>
        <Shell />
      </SIAProvider>
    </ErrorBoundary>
  );
}

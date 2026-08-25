import { useEffect, useState } from "react";
import BankOpening from "./components/BankOpening";
import Evidence from "./components/Evidence";
import EvoSim from "./components/EvoSim";
import Findings from "./components/Findings";
import Patches from "./components/Patches";
import Pipeline from "./components/Pipeline";
import Verdict from "./components/Verdict";

const NAV = [
  { id: "boot", n: "00", l: "the bank" },
  { id: "anatomy", n: "01", l: "pipeline" },
  { id: "evidence", n: "02", l: "evidence" },
  { id: "dossier", n: "03", l: "dossier" },
  { id: "patches", n: "04", l: "patches" },
  { id: "evsim", n: "05", l: "sandbox" },
  { id: "verdict", n: "06", l: "ledger" },
];

function Nav() {
  const [p, setP] = useState(0);
  const [active, setActive] = useState("boot");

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
      <div className="max-w-7xl mx-auto px-5 md:px-8 h-14 flex items-center gap-6">
        <a href="#boot" className="display font-bold text-lg tracking-wide shrink-0">
          SkillRL<span className="text-jade">²</span>
        </a>
        <span className="hidden lg:inline font-mono text-[10px] text-dim tracking-widest uppercase">
          recursive skill evolution · forensically read
        </span>
        <div className="ml-auto flex items-center gap-1 overflow-x-auto scroll-slim">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`font-mono text-[11px] px-2.5 py-2 whitespace-nowrap transition-colors duration-200 ${
                active === item.id ? "text-jade" : "text-fog hover:text-snow"
              }`}
            >
              <span className="text-dim mr-1">{item.n}</span>
              {item.l}
            </a>
          ))}
        </div>
      </div>
      <div className="h-[2px] bg-line">
        <div className="h-full bg-gradient-to-r from-jade via-gold to-coral transition-[width] duration-150" style={{ width: `${p}%` }} />
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <div className="relative min-h-screen">
      <div className="bg-stage" aria-hidden />
      <div className="bg-grid" aria-hidden />
      <div className="bg-noise" aria-hidden />
      <Nav />
      <main>
        <BankOpening />
        <Pipeline />
        <Evidence />
        <Findings />
        <Patches />
        <EvoSim />
        <Verdict />
      </main>
    </div>
  );
}

import { useEffect, useState } from "react";
import Architecture from "./components/Architecture";
import Epistemics from "./components/Epistemics";
import Ladder from "./components/Ladder";
import Rewrite from "./components/Rewrite";
import TitleSheet from "./components/TitleSheet";

const NAV = [
  { id: "boot", n: "00", l: "title sheet" },
  { id: "epistemics", n: "01", l: "epistemics" },
  { id: "architecture", n: "02", l: "the drawing" },
  { id: "ladder", n: "03", l: "ladder" },
  { id: "rewrite", n: "04", l: "correction" },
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
        <a href="#boot" className="display text-base tracking-wide shrink-0">
          SIA-001<span className="text-cyan">▮</span>
        </a>
        <span className="hidden lg:inline font-mono text-[10px] text-dim tracking-widest uppercase">
          self-improving agent · rev 0.0.1
        </span>
        <div className="ml-auto flex items-center gap-1 overflow-x-auto scroll-slim">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`font-mono text-[11px] px-2.5 py-2 whitespace-nowrap transition-colors duration-200 ${
                active === item.id ? "text-cyan" : "text-fog hover:text-paper"
              }`}
            >
              <span className="text-dim mr-1">{item.n}</span>
              {item.l}
            </a>
          ))}
        </div>
      </div>
      <div className="h-[2px] bg-line">
        <div className="h-full bg-gradient-to-r from-cyan via-jade to-gold transition-[width] duration-150" style={{ width: `${p}%` }} />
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
        <TitleSheet />
        <Epistemics />
        <Architecture />
        <Ladder />
        <Rewrite />
      </main>
    </div>
  );
}

import { useEffect, useRef, useState, type PropsWithChildren, type ReactNode } from "react";

export function Reveal({
  children,
  className = "",
  delay = 0,
  dir = "",
}: PropsWithChildren<{ className?: string; delay?: number; dir?: string }>) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`rv ${dir} ${on ? "on" : ""} ${className}`}>
      {children}
    </div>
  );
}

export function SectionHead({
  no,
  kicker,
  title,
  sub,
  tone = "text-amber",
}: {
  no: string;
  kicker: string;
  title: ReactNode;
  sub?: string;
  tone?: string;
}) {
  return (
    <Reveal className="mb-12 md:mb-16">
      <div className="flex items-center gap-4 mb-5">
        <span className={`font-mono text-xs tracking-[0.3em] uppercase ${tone}`}>{no}</span>
        <span className="h-px flex-1 bg-line" />
        <span className="kicker">{kicker}</span>
      </div>
      <h2 className="display text-3xl md:text-5xl font-bold leading-[1.05] max-w-3xl">{title}</h2>
      {sub && <p className="mt-5 text-fog max-w-2xl leading-relaxed md:text-lg">{sub}</p>}
    </Reveal>
  );
}

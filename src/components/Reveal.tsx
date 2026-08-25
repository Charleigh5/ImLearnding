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
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`rv ${dir} ${on ? "on" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function SectionHead({
  sheet,
  kicker,
  title,
  sub,
  tone = "text-cyan",
}: {
  sheet: string;
  kicker: string;
  title: ReactNode;
  sub?: string;
  tone?: string;
}) {
  return (
    <Reveal className="mb-12 md:mb-16">
      <div className="flex items-end gap-6 flex-wrap">
        <div className={`display text-[64px] md:text-[96px] leading-[0.8] ${tone} opacity-90`}>{sheet}</div>
        <div className="pb-1 md:pb-3">
          <div className={`kicker ${tone}`}>sheet {sheet} · {kicker}</div>
          <h2 className="display font-normal text-[26px] md:text-[38px] leading-[1.15] mt-3 max-w-3xl">{title}</h2>
        </div>
      </div>
      {sub && <p className="text-fog max-w-3xl mt-5 leading-relaxed text-[15px] md:text-base">{sub}</p>}
    </Reveal>
  );
}

export function StatusTag({ status }: { status: string }) {
  const tone =
    status === "SHIPPABLE TODAY"
      ? "text-jade border-jade/50 bg-jade/10"
      : status === "NEEDS ENV ACCESS"
      ? "text-sky border-sky/50 bg-sky/10"
      : "text-stamp border-stamp/50 bg-stamp/10";
  return (
    <span className={`font-mono text-[9.5px] tracking-[0.16em] px-2 py-1 border ${tone} whitespace-nowrap`}>
      {status}
    </span>
  );
}

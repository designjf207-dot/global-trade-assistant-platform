"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** دخول متتابع عند الظهور — بدون مكتبات */
export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "tr" | "section";
}) {
  const ref = useRef<HTMLElement | null>(null);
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
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Cmp = Tag as any;
  return (
    <Cmp
      ref={ref as any}
      className={`reveal ${on ? "on" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Cmp>
  );
}

export function Bar({ value, tone = "port" }: { value: number; tone?: "port" | "stamp" | "verd" | "kraft" }) {
  const bg = { port: "bg-port", stamp: "bg-stamp", verd: "bg-verd", kraft: "bg-kraft" }[tone];
  return (
    <div className="bar-track h-[6px] w-full">
      <div className={`bar-fill h-full ${bg}`} style={{ width: `${Math.max(2, Math.min(100, value))}%` }} />
    </div>
  );
}

export function SectionHead({
  index,
  title,
  lead,
  kicker,
}: {
  index: string;
  title: string;
  lead?: string;
  kicker?: string;
}) {
  return (
    <div className="mb-8 border-b border-ink pb-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-[30px] font-bold leading-tight text-port md:text-[40px]">{title}</h2>
        <span className="doc-label shrink-0">{index}</span>
      </div>
      {kicker && <div className="doc-label mt-1">{kicker}</div>}
      {lead && <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink2">{lead}</p>}
    </div>
  );
}

export function Tag({ children, tone = "kraft" }: { children: ReactNode; tone?: "kraft" | "stamp" | "verd" | "port" }) {
  const map = {
    kraft: "border-kraft/50 text-kraft",
    stamp: "border-stamp text-stamp",
    verd: "border-verd text-verd",
    port: "border-port/60 text-port",
  }[tone];
  return <span className={`inline-block border px-2 py-[3px] text-[11.5px] ${map}`}>{children}</span>;
}

export function useCountUp(target: number, run = true, ms = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setV(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run, ms]);
  return v;
}

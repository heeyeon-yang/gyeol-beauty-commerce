"use client";
import { useEffect, useId, useRef } from "react";

// 사진 위 물결: 평소엔 base, 마우스를 올리면 hover 세기까지 천천히 올라간다
export default function HoverRipple({ base = 0, hover = 14, freq = "0.004 0.009", className = "", children }: { base?: number; hover?: number; freq?: string; className?: string; children: React.ReactNode }) {
  const id = "rp" + useId().replace(/:/g, "");
  const disp = useRef<SVGFEDisplacementMapElement>(null);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current?.parentElement; if (!el) return;
    let cur = base, target = base, raf = 0;
    const tick = () => { cur += (target - cur) * 0.04; disp.current?.setAttribute("scale", cur.toFixed(2)); if (Math.abs(target - cur) > 0.05) raf = requestAnimationFrame(tick); };
    const go = (t: number) => () => { target = t; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
    const on = go(hover), off = go(base);
    el.addEventListener("mouseenter", on); el.addEventListener("mouseleave", off);
    return () => { el.removeEventListener("mouseenter", on); el.removeEventListener("mouseleave", off); cancelAnimationFrame(raf); };
  }, [base, hover]);
  const [a, b] = freq.split(" ").map(Number);
  return (
    <div ref={host} className={className} style={{ filter: `url(#${id})` }}>
      <svg className="absolute w-0 h-0" aria-hidden>
        <filter id={id} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={1} seed={3} result="n">
            <animate attributeName="baseFrequency" dur="24s" values={`${freq};${a * 1.25} ${b * 1.2};${freq}`} repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap ref={disp} in="SourceGraphic" in2="n" scale={base} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      {children}
    </div>
  );
}

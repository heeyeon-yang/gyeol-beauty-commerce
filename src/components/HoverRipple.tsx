"use client";
import { useEffect, useId, useRef } from "react";

// 사진 물결: 평소엔 없음. 마우스를 올리면 커서 주변(반경 radius)만 물결이 진다.
// 같은 사진을 한 장 더 겹치고, 그 위층에만 물결 필터 + 커서 위치 원형 마스크를 건다.
export default function HoverRipple({ strength = 60, radius = 170, className = "", children }: { strength?: number; radius?: number; className?: string; children: React.ReactNode }) {
  const id = "rp" + useId().replace(/:/g, "");
  const host = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current?.parentElement; const h = host.current; const t = top.current; if (!el || !h || !t) return;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, on = false;
    const tick = () => { x += (tx - x) * 0.12; y += (ty - y) * 0.12; h.style.setProperty("--mx", `${x}px`); h.style.setProperty("--my", `${y}px`); if (on || Math.abs(tx - x) > 0.5) raf = requestAnimationFrame(tick); };
    const move = (e: PointerEvent) => { const r = h.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (!on) { x = tx; y = ty; } };
    const enter = (e: PointerEvent) => { move(e); on = true; t.style.opacity = "1"; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
    const leave = () => { on = false; t.style.opacity = "0"; };
    el.addEventListener("pointerenter", enter); el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointerenter", enter); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf); };
  }, []);
  const mask = `radial-gradient(circle ${radius}px at var(--mx, -999px) var(--my, -999px), #000 30%, transparent 100%)`;
  return (
    <div ref={host} className={className}>
      <svg className="absolute w-0 h-0" aria-hidden>
        <filter id={id} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves={2} seed={4} result="n">
            <animate attributeName="baseFrequency" dur="6s" values="0.012 0.02;0.015 0.024;0.012 0.02" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale={strength} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      {children}
      <div ref={top} className="absolute inset-0 pointer-events-none" style={{ opacity: 0, transition: "opacity .5s ease", filter: `url(#${id})`, WebkitMaskImage: mask, maskImage: mask }}>{children}</div>
    </div>
  );
}

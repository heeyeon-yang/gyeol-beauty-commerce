"use client";
import { useEffect, useRef } from "react";

// 사진 호버: 피부를 읽듯이 커서 주변에만 고운 흰 점 그물이 은은하게 비친다.
export default function HoverRipple({ radius = 220, className = "", children }: { radius?: number; className?: string; children: React.ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current?.parentElement; const h = host.current; const d = dots.current; if (!el || !h || !d) return;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, on = false;
    const tick = () => { x += (tx - x) * 0.08; y += (ty - y) * 0.08; d.style.setProperty("--mx", `${x}px`); d.style.setProperty("--my", `${y}px`); if (on || Math.abs(tx - x) > 0.5) raf = requestAnimationFrame(tick); };
    const move = (e: PointerEvent) => { const b = h.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; };
    const enter = (e: PointerEvent) => { move(e); x = tx; y = ty; on = true; d.style.opacity = "1"; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
    const leave = () => { on = false; d.style.opacity = "0"; };
    el.addEventListener("pointerenter", enter); el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointerenter", enter); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf); };
  }, []);
  const mask = `radial-gradient(circle ${radius}px at var(--mx, -999px) var(--my, -999px), #000 0%, rgba(0,0,0,.5) 45%, transparent 100%)`;
  return (
    <div ref={host} className={className}>
      {children}
      <div ref={dots} className="skin-dots absolute inset-0 pointer-events-none" style={{ opacity: 0, WebkitMaskImage: mask, maskImage: mask }} />
    </div>
  );
}

"use client";
import { useEffect, useRef } from "react";

// 사진 물결: 마우스를 올리면 커서 자리에서 물방울이 떨어진 듯 동그란 물결이 연하게, 느리게 퍼진다.
// 그려진 원이라 사람이 없는 배경 위에서도 보인다. 너무 자주 생기지 않게 간격을 둔다.
export default function HoverRipple({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current?.parentElement; const h = host.current; if (!el || !h) return;
    let last = 0, lx = -999, ly = -999, timer = 0;
    const drop = (x: number, y: number) => {
      if (h.querySelectorAll(".ripple-ring").length >= 3) return;
      const r = document.createElement("span"); r.className = "ripple-ring"; r.style.left = `${x}px`; r.style.top = `${y}px`;
      h.appendChild(r); setTimeout(() => r.remove(), 4200);
      last = performance.now(); lx = x; ly = y;
    };
    const pos = (e: PointerEvent) => { const b = h.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const move = (e: PointerEvent) => {
      const [x, y] = pos(e); const now = performance.now();
      if (now - last > 1400 && Math.hypot(x - lx, y - ly) > 40) drop(x, y);
      clearTimeout(timer); timer = window.setTimeout(() => drop(x, y), 1600); // 멈춰 있으면 같은 자리에서 한 번 더
    };
    const enter = (e: PointerEvent) => { const [x, y] = pos(e); drop(x, y); };
    const leave = () => clearTimeout(timer);
    el.addEventListener("pointerenter", enter); el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointerenter", enter); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); clearTimeout(timer); };
  }, []);
  return <div ref={host} className={`${className} overflow-hidden`}>{children}</div>;
}

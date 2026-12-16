"use client";
// 마우스를 따라 움직이는 빛. 감싼 영역 위에 은은한 하이라이트를 얹는다.
import { useRef } from "react";

export default function Spot({ children, className = "", size = 380, strength = 0.35, as: Tag = "div" }: { children: React.ReactNode; className?: string; size?: number; strength?: number; as?: "div" | "section" }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.MouseEvent) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <Tag ref={ref} onMouseMove={move} className={`group/spot relative ${className}`}>
      {children}
      <span aria-hidden className="pointer-events-none absolute inset-0 z-[1] opacity-0 group-hover/spot:opacity-100 transition-opacity duration-500"
        style={{ background: `radial-gradient(${size}px circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,${strength}), transparent 65%)` }} />
    </Tag>
  );
}

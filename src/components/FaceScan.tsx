"use client";
import { useEffect, useRef } from "react";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

// 얼굴 분석 오버레이: 사진에서 뽑은 얼굴 윤곽점(MediaPipe 468점)을 따라 그린 점·선 이미지.
// 평소엔 숨기고, 마우스를 올린 자리 주변만 부드럽게 비친다.
export default function FaceScan({ src, className = "", radius = 230 }: { src: string; className?: string; radius?: number }) {
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const el = img.current?.parentElement; const i = img.current; if (!el || !i) return;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, on = false;
    const tick = () => { x += (tx - x) * 0.1; y += (ty - y) * 0.1; i.style.setProperty("--mx", `${x}px`); i.style.setProperty("--my", `${y}px`); if (on || Math.abs(tx - x) > 0.5) raf = requestAnimationFrame(tick); };
    const move = (e: PointerEvent) => { const b = i.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; };
    const enter = (e: PointerEvent) => { move(e); x = tx; y = ty; on = true; i.classList.add("is-on"); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); };
    const leave = () => { on = false; i.classList.remove("is-on"); };
    el.addEventListener("pointerenter", enter); el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointerenter", enter); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf); };
  }, []);
  const mask = `radial-gradient(circle ${radius}px at var(--mx, -999px) var(--my, -999px), #000 0%, #000 45%, transparent 100%)`;
  return <img ref={img} src={`${BASE}/hero/${src}`} alt="" aria-hidden loading="lazy" style={{ WebkitMaskImage: mask, maskImage: mask }} className={`face-scan absolute inset-0 w-full h-full object-cover pointer-events-none ${className}`} />; // eslint-disable-line @next/next/no-img-element
}

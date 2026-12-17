"use client";
import { useEffect, useRef } from "react";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

// 얼굴 분석 오버레이: 사진에서 뽑은 얼굴 윤곽점(MediaPipe 468점)을 따라 그린 점·선 이미지.
// 평소엔 숨기고, 마우스를 올리면 위에서 아래로 훑듯이 천천히 나타난다.
export default function FaceScan({ src, className = "" }: { src: string; className?: string }) {
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const el = img.current?.parentElement; const i = img.current; if (!el || !i) return;
    const enter = () => { i.classList.add("is-on"); };
    const leave = () => { i.classList.remove("is-on"); };
    el.addEventListener("pointerenter", enter); el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave); };
  }, []);
  return <img ref={img} src={`${BASE}/hero/${src}`} alt="" aria-hidden loading="lazy" className={`face-scan absolute inset-0 w-full h-full object-cover pointer-events-none ${className}`} />; // eslint-disable-line @next/next/no-img-element
}

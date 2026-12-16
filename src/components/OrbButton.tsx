"use client";
import { Orb } from "./chat/ChatCore";

// 상담 런처와 같은 모양의 버튼 (오브 + 흰 유리 알약)
export default function OrbButton({ label, sub, onClick, className = "" }: { label: string; sub?: string; onClick: () => void; className?: string }) {
  return (
    <button onClick={onClick} className={`group h-14 pl-2 pr-6 rounded-full bg-white/85 backdrop-blur-md border border-white/90 text-ink shadow-xl shadow-[#8a96a8]/15 flex items-center gap-3 hover:-translate-y-0.5 hover:bg-white transition ${className}`}>
      <Orb className="h-10 w-10 group-hover:rotate-180 transition-transform duration-700" />
      <span className="text-left leading-tight">
        <span className="block text-[15px] font-semibold">{label}</span>
        {sub && <span className="block text-[12.5px] text-sub mt-0.5">{sub}</span>}
      </span>
    </button>
  );
}

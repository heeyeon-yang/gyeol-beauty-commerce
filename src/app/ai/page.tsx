"use client";
// 시연용 전체 화면 상담 + 운영 패널
import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";
import ChatCore from "@/components/chat/ChatCore";
import OpsPanel from "@/components/chat/OpsPanel";
import { useChat } from "@/components/chat/useChat";

export default function AiPage() {
  const { ops, setOps, reset } = useChat();
  return (
    <div className={`h-[calc(100vh-101px)] min-h-[640px] grid ${ops ? "lg:grid-cols-[1fr_380px]" : ""} border-t border-line`}>
      <section className="flex flex-col min-h-0 bg-ivory">
        <div className="h-14 shrink-0 px-8 flex items-center gap-3 border-b border-line">
          <Link href="/" className="text-sub hover:text-ink flex items-center gap-1 text-[13px]"><ArrowLeft size={16} />쇼핑 계속하기</Link>
          <span className="mx-auto text-[14px] font-semibold">gyeol AI 상담</span>
          <button onClick={() => setOps(!ops)} className={`h-8 px-2.5 rounded-md text-[12px] font-semibold border ${ops ? "bg-[#efeef2] text-[#111111] border-[#e6e3ee]" : "border-line text-sub"}`}>시연 정보 {ops ? "끄기" : "켜기"}</button>
          <button onClick={reset} title="새 대화" className="h-8 w-8 grid place-items-center rounded-md text-sub hover:bg-ice"><RotateCcw size={16} /></button>
        </div>
        <ChatCore big />
      </section>
      {ops && <OpsPanel />}
    </div>
  );
}

"use client";
// 오른쪽 드로어형 상담창. /ai 에서는 숨김 (전체 화면 시연)
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, X, Maximize2, RotateCcw } from "lucide-react";
import { useStore } from "./Store";
import { SKIN_KO } from "@/lib/data";
import ChatCore from "./chat/ChatCore";
import { useChat } from "./chat/useChat";

export default function ChatWidget() {
  const { chatOpen, setChatOpen, member } = useStore();
  const { ops, setOps, reset, msgs } = useChat();
  const path = usePathname();
  if (path?.startsWith("/ai")) return null;
  const spent = msgs.reduce((a, m) => a + (m.r?.cost ?? 0), 0);

  return (
    <>
      {!chatOpen && (
        <button onClick={() => setChatOpen(true)} aria-label="AI 뷰티 상담"
          className="fixed z-50 bottom-6 right-6 h-14 pl-5 pr-6 rounded-xl bg-night text-white shadow-2xl shadow-cobalt/30 flex items-center gap-2.5 font-semibold hover:bg-cobalt transition-colors">
          <MessageCircle size={20} /><span className="hidden sm:inline">AI 뷰티 상담</span>
        </button>
      )}
      {chatOpen && <div onClick={() => setChatOpen(false)} className="fixed inset-0 z-40 bg-night/20 sm:bg-transparent" />}
      <section className={`fixed z-50 top-3 bottom-3 right-3 w-[calc(100vw-24px)] sm:w-[480px] bg-white rounded-xl shadow-2xl shadow-night/20 border border-line flex flex-col overflow-hidden transition-transform duration-300 ${chatOpen ? "translate-x-0" : "translate-x-[calc(100%+24px)]"}`}>
        <header className="h-16 shrink-0 px-5 flex items-center gap-3 border-b border-line">
          <span className="h-9 w-9 rounded-lg bg-night text-white grid place-items-center font-display italic text-xl">g</span>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[15px] leading-tight">gyeol AI 상담</p>
            <p className="text-[12px] text-sub truncate">{member ? `${member.name}님 · ${SKIN_KO[member.skinType]} 피부` : "로그인 없이 상담 중"}{ops && msgs.length > 0 ? ` · AI 비용 ${(spent * 1400).toFixed(1)}원` : ""}</p>
          </div>
          <button onClick={() => setOps(!ops)} title="AI 경로 표시" className={`h-8 px-2.5 rounded-md text-[12px] font-semibold border ${ops ? "bg-ink text-white border-ink" : "border-line text-sub"}`}>Ops</button>
          <button onClick={reset} title="새 대화" className="h-8 w-8 grid place-items-center rounded-md text-sub hover:bg-ice"><RotateCcw size={16} /></button>
          <Link href="/ai/" onClick={() => setChatOpen(false)} title="크게 보기" className="h-8 w-8 grid place-items-center rounded-md text-sub hover:bg-ice"><Maximize2 size={16} /></Link>
          <button onClick={() => setChatOpen(false)} title="닫기" className="h-8 w-8 grid place-items-center rounded-md text-sub hover:bg-ice"><X size={18} /></button>
        </header>
        <ChatCore />
      </section>
    </>
  );
}

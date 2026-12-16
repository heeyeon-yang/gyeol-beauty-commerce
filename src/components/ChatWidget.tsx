"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Zap, Cpu, Brain, Settings2 } from "lucide-react";
import { useStore } from "./Store";
import ProductArt from "./ProductArt";
import { answer, type ChatReply, type Route } from "@/lib/router";
import { salePrice, won, getProduct, SKIN_KO, type Product } from "@/lib/data";
import { Sparkle } from "./Decor";

type Msg = { from: "me" | "bot"; text: string; r?: ChatReply };
const API = process.env.NEXT_PUBLIC_CHAT_API; // 배포 시 Lambda URL. 없으면 브라우저에서 같은 라우터로 목업 응답.
const ROUTE: Record<Route, { label: string; icon: typeof Zap; cls: string }> = {
  cache: { label: "코드·캐시", icon: Zap, cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  small: { label: "저가 · Haiku", icon: Cpu, cls: "bg-sky-50 text-sky-700 border-sky-200" },
  large: { label: "고급 · Sonnet", icon: Brain, cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
};
const QUICK = ["내 주문 어디쯤이야?", "배송비 얼마야?", "건성 피부 루틴 추천해줘", "웜톤 립 틴트 추천해줘", "시카 카밍 토너 재고 있어?", "택배가 파손돼서 왔어요"];
const fmt = (n: number) => (n === 0 ? "0원" : `${(n * 1400).toFixed(n * 1400 < 1 ? 2 : 1)}원`); // USD → 원 (환율 1,400 가정)
const bold = (s: string) => s.split(/\*\*(.+?)\*\*/g).map((x, i) => (i % 2 ? <b key={i}>{x}</b> : x));

export default function ChatWidget() {
  const { chatOpen, setChatOpen, chatSeed, clearSeed, member } = useStore();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [ops, setOps] = useState(true);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => { box.current?.scrollTo({ top: 1e6, behavior: "smooth" }); }, [msgs, busy]);
  useEffect(() => { if (chatSeed) { send(chatSeed); clearSeed(); } }, [chatSeed]); // eslint-disable-line react-hooks/exhaustive-deps

  async function send(q: string) {
    if (!q.trim() || busy) return;
    setMsgs((m) => [...m, { from: "me", text: q }]); setInput(""); setBusy(true);
    let r: ChatReply;
    if (API) {
      try {
        const spent = msgs.reduce((a, m) => a + (m.r?.cost ?? 0), 0);
        const j = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: q, memberId: member?.id, sessionSpent: spent }) }).then((x) => x.json());
        r = { ...j, products: (j.productIds ?? []).map(getProduct).filter(Boolean) as Product[] };
      } catch {
        r = { ...answer(q, member), reason: "API 연결 실패 → 브라우저 데모 라우터로 응답" };
      }
    } else {
      r = answer(q, member);
      await new Promise((ok) => setTimeout(ok, r.route === "cache" ? 250 : r.route === "small" ? 700 : 1400));
    }
    setMsgs((m) => [...m, { from: "bot", text: r.text, r }]); setBusy(false);
  }

  const used = msgs.filter((m) => m.r).map((m) => m.r!);
  const spent = used.reduce((a, r) => a + r.cost, 0), base = used.reduce((a, r) => a + r.baseline, 0);

  return (
    <>
      <button onClick={() => setChatOpen(!chatOpen)} aria-label="Beauty chat"
        className="fixed z-50 bottom-5 right-5 h-14 pl-4 pr-5 rounded-full bg-night text-white shadow-2xl shadow-cobalt/30 flex items-center gap-2 font-semibold hover:bg-cobalt transition-colors">
        {chatOpen ? <X size={22} /> : <MessageCircle size={22} />}<span className="hidden sm:inline">{chatOpen ? "닫기" : "AI 뷰티 상담"}</span>
      </button>
      {chatOpen && (
        <section className="fixed z-50 bottom-24 right-3 sm:right-5 w-[calc(100vw-24px)] sm:w-[410px] h-[min(660px,calc(100vh-130px))] bg-white rounded-[28px] shadow-2xl shadow-cobalt/20 border border-line flex flex-col overflow-hidden">
          <div className="relative overflow-hidden px-5 py-4 bg-gradient-to-br from-ice to-mist flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-night text-white grid place-items-center font-display italic text-xl">g</div>
            <div className="flex-1"><p className="font-semibold">gyeol 뷰티 상담</p><p className="text-xs text-sub">{member ? `${member.name}님 · ${SKIN_KO[member.skinType]} 피부` : "주문, 제품, 루틴 무엇이든"}{API ? "" : " · 데모 모드"}</p></div>
            <button onClick={() => setOps(!ops)} title="AI 경로 보기" className={`h-9 px-3 rounded-full text-xs font-semibold flex items-center gap-1 border ${ops ? "bg-ink text-white border-ink" : "border-line bg-white"}`}><Settings2 size={14} />Ops</button>
          </div>
          {ops && used.length > 0 && (
            <div className="px-5 py-2 border-b border-line text-xs flex items-center gap-3 bg-ice">
              <span>AI 비용 <b>{fmt(spent)}</b></span><span className="text-sub">전부 Sonnet이면 {fmt(base)}</span>
              <span className="ml-auto font-bold text-emerald-700">−{Math.round((1 - spent / (base || 1)) * 100)}%</span>
            </div>
          )}
          <div ref={box} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            <Bot text={`안녕하세요${member ? ` ${member.name}님` : ""}! gyeol 뷰티 상담이에요. 주문 조회, 재고 확인부터 피부에 맞는 루틴과 컬러 추천까지 도와드려요.`} />
            {msgs.map((m, i) => m.from === "me"
              ? <div key={i} className="flex justify-end"><p className="max-w-[80%] bg-cobalt text-white rounded-2xl rounded-br-md px-4 py-2.5 text-[14px]">{m.text}</p></div>
              : <Bot key={i} text={m.text} r={m.r} ops={ops} />)}
            {busy && <div className="flex gap-1 px-4 py-3 bg-ice rounded-2xl w-fit">{[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 rounded-full bg-sub animate-bounce" style={{ animationDelay: `${i * 120}ms` }} />)}</div>}
          </div>
          <div className="px-4 pt-2 flex gap-2 overflow-x-auto no-scrollbar">
            {QUICK.map((q) => <button key={q} onClick={() => send(q)} className="shrink-0 text-xs border border-line rounded-full px-3 py-1.5 hover:border-cobalt hover:text-cobalt">{q}</button>)}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="p-4 flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="메시지를 입력하세요" className="flex-1 h-11 rounded-full bg-ice px-4 text-[15px] outline-none focus:ring-2 focus:ring-cobalt/30" />
            <button className="h-11 w-11 rounded-full bg-cobalt text-white grid place-items-center" aria-label="보내기"><Send size={18} /></button>
          </form>
        </section>
      )}
    </>
  );
}

function Bot({ text, r, ops }: { text: string; r?: ChatReply; ops?: boolean }) {
  const R = r && ROUTE[r.route];
  return (
    <div className="max-w-[90%]">
      <p className="bg-ice rounded-2xl rounded-bl-md px-4 py-2.5 text-[14px] leading-relaxed">{bold(text)}</p>
      {r?.products && r.products.length > 0 && (
        <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar">
          {r.products.map((p) => (
            <Link key={p.id} href={`/products/${p.id}/`} className="shrink-0 w-32 rounded-xl border border-line overflow-hidden hover:border-cobalt">
              <ProductArt p={p} className="w-full aspect-square" />
              <div className="p-2"><p className="text-[11px] text-sub">{p.brand}</p><p className="text-xs line-clamp-2 leading-tight">{p.name}</p><p className="text-xs font-bold mt-1">{won(salePrice(p))}</p></div>
            </Link>
          ))}
        </div>
      )}
      {ops && r && R && (
        <div className="mt-1.5 text-[11px] flex flex-wrap items-center gap-1.5">
          <span className={`inline-flex items-center gap-1 border rounded-full px-2 py-0.5 font-semibold ${R.cls}`}><R.icon size={11} />{R.label}</span>
          <span className="text-sub">{r.intent} · {fmt(r.cost)}{r.route !== "large" && ` (Sonnet이면 ${fmt(r.baseline)})`}</span>
          <span className="w-full text-sub">{r.reason}</span>
          {r.steps && r.steps.length > 0 && (
            <span className="w-full text-sub">{r.steps.map((s) => `${s.stage}${s.model ? ` (${s.model})` : ""}`).join(" → ")}</span>
          )}
        </div>
      )}
    </div>
  );
}

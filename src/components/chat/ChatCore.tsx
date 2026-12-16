"use client";
// 대화 화면 본체. 드로어(ChatWidget)와 /ai 시연 화면이 같이 씀
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Camera, ScanBarcode, Heart, Zap, Cpu, Brain, ChevronRight } from "lucide-react";
import ProductArt from "@/components/ProductImage";
import { useStore } from "@/components/Store";
import { useChat, type Msg } from "./useChat";
import { salePrice, won, CONCERN_KO, type Product } from "@/lib/data";
import { INFO } from "@/lib/skin";
import { SEASON_INFO } from "@/lib/color";
import type { ChatReply, Route } from "@/lib/router";

export const ROUTE: Record<Route, { label: string; icon: typeof Zap; dot: string; cls: string }> = {
  cache: { label: "코드·캐시", icon: Zap, dot: "bg-emerald-500", cls: "text-emerald-700 bg-emerald-50" },
  small: { label: "저가 · Haiku", icon: Cpu, dot: "bg-sky-500", cls: "text-sky-700 bg-sky-50" },
  large: { label: "고급 · Sonnet", icon: Brain, dot: "bg-cobalt", cls: "text-cobalt bg-[#eef2ff]" },
};
export const fmt = (n: number) => (n === 0 ? "0원" : `${(n * 1400).toFixed(n * 1400 < 1 ? 2 : 1)}원`); // USD → 원 (환율 1,400 가정)
const bold = (s: string) => s.split(/\*\*(.+?)\*\*/g).map((x, i) => (i % 2 ? <b key={i} className="font-semibold">{x}</b> : x));

const SUGGEST: [string, string][] = [
  ["진단", "피부 진단 해볼래"], ["진단", "퍼스널 컬러 찾아줘"], ["추천", "건성 피부 루틴 추천해줘"], ["추천", "웜톤 립 틴트 추천해줘"],
  ["상품", "시카 카밍 토너 재고 있어?"], ["주문", "내 주문 어디쯤이야?"], ["안내", "배송비 얼마야?"], ["상담", "택배가 파손돼서 왔어요"],
];

export default function ChatCore({ big = false }: { big?: boolean }) {
  const { msgs, busy, ops, send, choose, upload } = useChat();
  const { member } = useStore();
  const [input, setInput] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.scrollTo({ top: 1e6, behavior: "smooth" }); }, [msgs, busy]);
  const lastBot = [...msgs].reverse().find((m) => m.from === "bot")?.id;
  const pad = big ? "px-8" : "px-5";

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div ref={box} className={`flex-1 overflow-y-auto ${pad} py-6`}>
        {msgs.length === 0 ? (
          <div className={big ? "max-w-[640px] mx-auto pt-10" : "pt-4"}>
            <p className="label text-cobalt">AI BEAUTY ADVISOR</p>
            <h3 className={`mt-3 font-bold tracking-[-0.03em] leading-[1.3] ${big ? "text-[34px]" : "text-[24px]"}`}>
              {member ? `${member.name}님,` : "안녕하세요,"}<br />오늘은 뭘 도와드릴까요?
            </h3>
            <p className="mt-3 text-[14px] text-sub leading-[1.7]">주문·배송 확인부터 피부 진단, 퍼스널 컬러, 제품 비교까지.<br />사진이나 바코드를 올려도 돼요.</p>
            <div className={`mt-8 grid gap-2 ${big ? "grid-cols-2" : "grid-cols-1"}`}>
              {SUGGEST.map(([tag, q]) => (
                <button key={q} onClick={() => send(q)} className="group flex items-center gap-3 text-left border border-line rounded-lg px-4 py-3.5 hover:border-cobalt hover:bg-ice transition-colors">
                  <span className="text-[11px] font-semibold text-cobalt bg-[#eef2ff] rounded px-1.5 py-0.5 shrink-0">{tag}</span>
                  <span className="text-[14px] flex-1">{q}</span>
                  <ChevronRight size={16} className="text-sub group-hover:text-cobalt" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className={`space-y-6 ${big ? "max-w-[720px] mx-auto" : ""}`}>
            {msgs.map((m) => m.from === "me"
              ? <Me key={m.id} m={m} />
              : <Bot key={m.id} m={m} ops={ops} last={m.id === lastBot && !busy} onChoose={choose} onSend={send} />)}
            {busy && (
              <div className="flex items-center gap-2 text-[13px] text-sub">
                <span className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 rounded-full bg-cobalt animate-bounce" style={{ animationDelay: `${i * 120}ms` }} />)}</span>
                질문을 분류하고 있어요
              </div>
            )}
          </div>
        )}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(input); setInput(""); }} className={`${pad} pb-5 pt-3 border-t border-line bg-white`}>
        <div className={`flex items-center gap-1 border border-line rounded-xl pl-2 pr-1.5 h-14 focus-within:border-cobalt transition-colors ${big ? "max-w-[720px] mx-auto" : ""}`}>
          <label title="사진으로 퍼스널 컬러" className="h-10 w-10 grid place-items-center rounded-lg text-sub hover:text-cobalt hover:bg-ice cursor-pointer">
            <Camera size={20} /><input id="chat-photo" type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f, "photo"); e.target.value = ""; }} />
          </label>
          <label title="바코드로 제품 찾기" className="h-10 w-10 grid place-items-center rounded-lg text-sub hover:text-cobalt hover:bg-ice cursor-pointer">
            <ScanBarcode size={20} /><input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f, "barcode"); e.target.value = ""; }} />
          </label>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="궁금한 걸 편하게 물어보세요" className="flex-1 h-full px-2 text-[15px] outline-none bg-transparent" />
          <button disabled={!input.trim() || busy} className="h-10 w-10 rounded-lg bg-cobalt text-white grid place-items-center disabled:bg-line disabled:text-sub transition-colors" aria-label="보내기"><ArrowUp size={19} /></button>
        </div>
      </form>
    </div>
  );
}

function Me({ m }: { m: Msg }) {
  return (
    <div className="flex flex-col items-end gap-2">
      {m.image && <img src={m.image} alt="" className="w-40 rounded-lg border border-line" />} {/* eslint-disable-line @next/next/no-img-element */}
      <p className="max-w-[80%] bg-night text-white rounded-xl rounded-br-sm px-4 py-3 text-[14px] leading-[1.6]">{m.text}</p>
    </div>
  );
}

function Bot({ m, ops, last, onChoose, onSend }: { m: Msg; ops: boolean; last: boolean; onChoose: ReturnType<typeof useChat>["choose"]; onSend: (t: string) => void }) {
  return (
    <div className="max-w-[94%]">
      <div className="flex items-center gap-2 mb-2">
        <span className="h-6 w-6 rounded-md bg-night text-white grid place-items-center font-display italic text-[14px]">g</span>
        {m.tag && <span className="text-[11px] font-semibold text-cobalt bg-[#eef2ff] rounded px-1.5 py-0.5">{m.tag}</span>}
      </div>
      <p className="text-[15px] leading-[1.75] whitespace-pre-line">{bold(m.text)}</p>

      {m.card?.kind === "skin" && <SkinCard type={m.card.type} concern={m.card.concern} />}
      {m.card?.kind === "tone" && <ToneCard season={m.card.res.season} hex={m.card.res.hex} />}

      {m.products && m.products.length > 0 && (
        <div className="mt-4 border border-line rounded-lg divide-y divide-line">
          {m.products.map((p, i) => <Row key={p.id} p={p} n={i + 1} why={m.reasons?.[p.id]} />)}
        </div>
      )}

      {m.options && (
        <div className="mt-4 flex flex-col gap-1.5">
          {m.options.map((o) => (
            <button key={o.value} disabled={!last} onClick={() => onChoose(o)} className="text-left text-[14px] border border-line rounded-lg px-4 py-3 hover:border-cobalt hover:text-cobalt disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink transition-colors">{o.label}</button>
          ))}
        </div>
      )}

      {last && m.follow && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {m.follow.map((q) => <button key={q} onClick={() => onSend(q)} className="text-[13px] border border-cobalt/30 text-cobalt rounded-full px-3 py-1.5 hover:bg-cobalt hover:text-white transition-colors">{q}</button>)}
        </div>
      )}

      {ops && m.r && <Meta r={m.r} />}
    </div>
  );
}

function Row({ p, n, why }: { p: Product; n: number; why?: string }) {
  const [like, setLike] = useState(false);
  return (
    <div className="flex items-center gap-3 p-3">
      <Link href={`/products/${p.id}/`} className="shrink-0 h-16 w-16 rounded-md overflow-hidden bg-ice"><ProductArt p={p} className="w-full h-full" /></Link>
      <Link href={`/products/${p.id}/`} className="flex-1 min-w-0">
        <p className="text-[12px] text-sub">{n}. {p.brand}</p>
        <p className="text-[14px] leading-[1.4] truncate">{p.name}</p>
        <p className="text-[14px] mt-0.5">{p.salePercent > 0 && <span className="text-cobalt font-semibold mr-1">{p.salePercent}%</span>}<b>{won(salePrice(p))}</b></p>
        {why && <p className="text-[12px] text-sub mt-1 leading-[1.5] line-clamp-2">{why}</p>}
      </Link>
      <button onClick={() => setLike(!like)} aria-label="찜" className="self-start p-1"><Heart size={18} className={like ? "fill-cobalt text-cobalt" : "text-sub"} /></button>
    </div>
  );
}

function SkinCard({ type, concern }: { type: string; concern: string }) {
  const i = INFO[type];
  return (
    <div className="mt-4 rounded-lg overflow-hidden border border-line">
      <div className="px-5 py-5 text-white bg-night relative">
        <p className="label text-aqua">SKIN TYPE</p>
        <p className="mt-2 text-[26px] font-bold tracking-[-0.03em]">{i.title} <span className="font-display italic font-normal text-white/60 text-[22px]">{i.en}</span></p>
        <p className="mt-1 text-[13px] text-white/70">주요 고민 #{CONCERN_KO[concern]}</p>
        <span className="absolute right-5 top-5 h-12 w-12 rounded-full" style={{ background: `radial-gradient(circle at 30% 30%, #fff, ${i.hue})` }} />
      </div>
    </div>
  );
}

function ToneCard({ season, hex }: { season: keyof typeof SEASON_INFO; hex: string }) {
  const s = SEASON_INFO[season];
  return (
    <div className="mt-4 rounded-lg border border-line overflow-hidden">
      <div className="flex">{s.palette.map((c) => <span key={c} className="flex-1 h-12" style={{ background: c }} />)}</div>
      <div className="px-4 py-3 flex items-center gap-3">
        <span className="h-8 w-8 rounded-full border border-line" style={{ background: hex }} />
        <div><p className="text-[14px] font-semibold">{s.title}</p><p className="text-[12px] text-sub">{s.en} · 측정한 피부색 {hex}</p></div>
      </div>
    </div>
  );
}

function Meta({ r }: { r: ChatReply }) {
  const R = ROUTE[r.route];
  return (
    <div className="mt-3 pt-3 border-t border-dashed border-line text-[12px] text-sub leading-[1.6]">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-semibold ${R.cls}`}><R.icon size={12} />{R.label}</span>
        <span>{fmt(r.cost)}{r.route !== "large" && r.baseline > 0 && ` · Sonnet이면 ${fmt(r.baseline)}`}</span>
      </div>
      <p className="mt-1">{r.reason}</p>
      {r.steps && r.steps.length > 0 && <p>{r.steps.map((s) => `${s.stage}${s.model ? ` (${s.model})` : ""}`).join(" → ")}</p>}
    </div>
  );
}


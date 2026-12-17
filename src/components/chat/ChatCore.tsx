"use client";
// 대화 화면 본체. 드로어(ChatWidget)와 /ai 시연 화면이 같이 씀
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Pending } from "./useChat";
import { ArrowUp, Camera, ScanBarcode, Heart, Zap, Cpu, Brain, ChevronRight } from "lucide-react";
import ProductArt from "@/components/ProductImage";
import { useStore } from "@/components/Store";
import { useChat, type Msg, type PhotoCard } from "./useChat";
import { salePrice, won, CONCERN_KO, type Product } from "@/lib/data";
import { INFO } from "@/lib/skin";
import { SEASON_INFO } from "@/lib/color";
import type { ChatReply, Route } from "@/lib/router";

export const ROUTE: Record<Route, { label: string; icon: typeof Zap; dot: string; cls: string }> = {
  cache: { label: "코드·캐시", icon: Zap, dot: "bg-emerald-500", cls: "text-emerald-700 bg-emerald-50" },
  small: { label: "저가 · Haiku", icon: Cpu, dot: "bg-sky-500", cls: "text-sky-700 bg-sky-50" },
  large: { label: "고급 · Sonnet", icon: Brain, dot: "bg-[#111111]", cls: "text-[#111111] bg-[#efeef2]" },
};
export const fmt = (n: number) => (n === 0 ? "0원" : `${(n * 1400).toFixed(n * 1400 < 1 ? 2 : 1)}원`); // USD → 원 (환율 1,400 가정)
const bold = (s: string) => s.split(/\*\*(.+?)\*\*/g).map((x, i) => (i % 2 ? <b key={i} className="font-semibold">{x}</b> : x));

const SUGGEST: [string, string][] = [
  ["진단", "피부 진단 해볼래"], ["진단", "퍼스널 컬러 찾아줘"], ["추천", "건성 피부 루틴 추천해줘"], ["추천", "웜톤 립 틴트 추천해줘"],
  ["상품", "시카 카밍 토너 재고 있어?"], ["주문", "내 주문 어디쯤이야?"], ["안내", "배송비 얼마야?"], ["상담", "택배가 파손돼서 왔어요"],
];

export default function ChatCore({ big = false }: { big?: boolean }) {
  const { msgs, busy, pending, ops, send, choose, upload } = useChat();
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
            <Orb className="h-14 w-14 mb-6" /><p className="label text-sub">AI Beauty Advisor</p>
            <h3 className={`mt-3 font-bold tracking-[-0.03em] leading-[1.3] ${big ? "text-[34px]" : "text-[24px]"}`}>
              {member ? `${member.name}님,` : "안녕하세요,"}<br />오늘은 뭘 도와드릴까요?
            </h3>
            <p className="mt-3 text-[14px] text-sub leading-[1.7]">주문·배송 확인부터 피부 진단, 퍼스널 컬러, 제품 비교까지.<br />사진이나 바코드를 올려도 돼요.</p>
            <div className={`mt-8 grid gap-2 ${big ? "grid-cols-2" : "grid-cols-1"}`}>
              {SUGGEST.map(([tag, q]) => (
                <button key={q} onClick={() => send(q)} style={{ animationDelay: `${120 + SUGGEST.findIndex((x) => x[1] === q) * 50}ms` }} className={`rise group flex items-center gap-3 text-left border rounded-lg px-4 py-3.5 hover:-translate-y-0.5 transition-all ${tag === "진단" ? "holo-diag" : tag === "추천" ? "holo-rec" : "border-line hover:border-ink/30 hover:bg-white"}`}>
                  <span className={`text-[11px] font-semibold rounded px-1.5 py-0.5 shrink-0 ${tag === "진단" ? "bg-white/70 text-[#5a4fb0]" : tag === "추천" ? "bg-white/70 text-[#2f6f96]" : "text-cobalt bg-[#f1f1f0]"}`}>{tag}</span>
                  <span className="text-[14px] flex-1">{q}</span>
                  <ChevronRight size={16} className="text-sub group-hover:text-ink group-hover:translate-x-0.5 transition" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className={`space-y-6 ${big ? "max-w-[720px] mx-auto" : ""}`}>
            {msgs.map((m) => m.from === "me"
              ? <Me key={m.id} m={m} />
              : <Bot key={m.id} m={m} ops={ops} last={m.id === lastBot && !busy} onChoose={choose} onSend={send} />)}
            {busy && <Thinking route={pending?.route} />}
          </div>
        )}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(input); setInput(""); }} className={`${pad} pb-5 pt-3 border-t border-line bg-ivory`}>
        <div className={`flex items-center gap-1 border border-line rounded-xl pl-2 pr-1.5 h-14 bg-white focus-within:border-ink/40 focus-within:shadow-[0_0_0_4px_rgba(141,156,245,.15)] transition ${big ? "max-w-[720px] mx-auto" : ""}`}>
          <label title="사진으로 퍼스널 컬러" className="h-10 w-10 grid place-items-center rounded-lg text-sub hover:text-cobalt hover:bg-ice cursor-pointer">
            <Camera size={20} /><input id="chat-photo" type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f, "photo"); e.target.value = ""; }} />
          </label>
          <label title="바코드로 제품 찾기" className="h-10 w-10 grid place-items-center rounded-lg text-sub hover:text-cobalt hover:bg-ice cursor-pointer">
            <ScanBarcode size={20} /><input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f, "barcode"); e.target.value = ""; }} />
          </label>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="궁금한 걸 편하게 물어보세요" className="flex-1 h-full px-2 text-[15px] outline-none bg-transparent" />
          <button disabled={!input.trim() || busy} className="h-10 w-10 rounded-lg bg-ink text-white grid place-items-center disabled:bg-line disabled:text-sub transition-colors" aria-label="보내기"><ArrowUp size={19} /></button>
        </div>
      </form>
    </div>
  );
}

function Me({ m }: { m: Msg }) {
  return (
    <div className="rise flex flex-col items-end gap-2">
      {m.image && <img src={m.image} alt="" className="w-40 rounded-lg border border-line" />} {/* eslint-disable-line @next/next/no-img-element */}
      <p className="max-w-[80%] bg-[#f1f1f0] text-ink rounded-xl rounded-br-sm px-4 py-3 text-[14px] leading-[1.6]">{m.text}</p>
    </div>
  );
}

function Bot({ m, ops, last, onChoose, onSend }: { m: Msg; ops: boolean; last: boolean; onChoose: ReturnType<typeof useChat>["choose"]; onSend: (t: string) => void }) {
  return (
    <div className="rise max-w-[94%]">
      <div className="flex items-center gap-2 mb-2">
        <Orb className="h-6 w-6" />
        {m.tag && <span className="text-[11px] font-semibold text-cobalt bg-[#f1f1f0] rounded px-1.5 py-0.5">{m.tag}</span>}
      </div>
      <p className="text-[15px] leading-[1.75] whitespace-pre-line"><Typed text={m.text} fresh={!!m.at && Date.now() - m.at < 800} /></p>

      {m.card?.kind === "skin" && <SkinCard type={m.card.type} concern={m.card.concern} />}
      {m.card?.kind === "tone" && <ToneCard season={m.card.res.season} hex={m.card.res.hex} />}
      {m.card?.kind === "skinPhoto" && <SkinPhotoCard c={m.card} />}
      {m.card?.kind === "colorPhoto" && <ColorPhotoCard c={m.card} />}

      {m.products && m.products.length > 0 && (
        <div className="mt-4 bg-white border border-line rounded-lg divide-y divide-line overflow-hidden">
          {m.products.map((p, i) => <div key={p.id} className="rise" style={{ animationDelay: `${250 + i * 90}ms` }}><Row p={p} n={i + 1} why={m.reasons?.[p.id]} /></div>)}
        </div>
      )}

      {m.options && (
        <div className="mt-4 flex flex-col gap-1.5">
          {m.options.map((o, i) => (
            <button key={o.value} style={{ animationDelay: `${200 + i * 60}ms` }} disabled={!last} onClick={() => onChoose(o)} className="rise text-left text-[14px] bg-white border border-line rounded-lg px-4 py-3 hover:border-ink/40 hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink transition-colors">{o.label}</button>
          ))}
        </div>
      )}

      {last && m.follow && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {m.follow.map((q, i) => <button key={q} onClick={() => onSend(q)} style={{ animationDelay: `${400 + i * 70}ms` }} className="rise text-[13px] bg-white border border-line rounded-full px-3.5 py-1.5 hover:border-[#b8b4c8] hover:text-[#111111] transition-colors">{q}</button>)}
        </div>
      )}

      {ops && m.r && <Meta r={m.r} ms={m.ms} />}
    </div>
  );
}

function Row({ p, n, why }: { p: Product; n: number; why?: string }) {
  const [like, setLike] = useState(false);
  return (
    <div className="flex items-center gap-3 p-3 hover:bg-ice/60 transition-colors">
      <Link href={`/products/${p.id}/`} className="shrink-0 h-16 w-16 rounded-md overflow-hidden bg-ice"><ProductArt p={p} className="w-full h-full" /></Link>
      <Link href={`/products/${p.id}/`} className="flex-1 min-w-0">
        <p className="text-[12px] text-sub">{n}. {p.brand}</p>
        <p className="text-[14px] leading-[1.4] truncate">{p.name}</p>
        <p className="text-[14px] mt-0.5">{p.salePercent > 0 && <span className="text-cobalt font-semibold mr-1">{p.salePercent}%</span>}<b>{won(salePrice(p))}</b></p>
        {why && <p className="text-[12px] text-sub mt-1 leading-[1.5] line-clamp-2">{why}</p>}
      </Link>
      <button onClick={() => setLike(!like)} aria-label="찜" className="self-start p-1"><Heart size={18} className={`transition-transform ${like ? "fill-[#111111] text-[#111111] scale-110" : "text-sub"}`} /></button>
    </div>
  );
}

function SkinCard({ type, concern }: { type: string; concern: string }) {
  const i = INFO[type];
  return (
    <div className="mt-4 rounded-lg overflow-hidden border border-line">
      <div className="px-5 py-5 relative bg-gradient-to-br from-[#f1eff4] via-[#f7f7f6] to-[#efedea]">
        <p className="label text-sub">Skin type</p>
        <p className="mt-2 text-[26px] font-bold tracking-[-0.03em]">{i.title} <span className="font-display italic font-normal text-ink/50 text-[22px]">{i.en}</span></p>
        <p className="mt-1 text-[13px] text-ink/60">주요 고민 #{CONCERN_KO[concern]}</p>
        <span className="absolute right-5 top-5 h-12 w-12 rounded-full" style={{ background: `radial-gradient(circle at 30% 30%, #fff, ${i.hue})` }} />
      </div>
    </div>
  );
}

function ToneCard({ season, hex }: { season: keyof typeof SEASON_INFO; hex: string }) {
  const s = SEASON_INFO[season];
  return (
    <div className="mt-4 bg-white rounded-lg border border-line overflow-hidden">
      <div className="flex">{s.palette.map((c) => <span key={c} className="flex-1 h-12" style={{ background: c }} />)}</div>
      <div className="px-4 py-3 flex items-center gap-3">
        <span className="h-8 w-8 rounded-full border border-line" style={{ background: hex }} />
        <div><p className="text-[14px] font-semibold">{s.title}</p><p className="text-[12px] text-sub">{s.en} · 측정한 피부색 {hex}</p></div>
      </div>
    </div>
  );
}

// 사진 분석 점수. 유분·모공·트러블·붉은기는 높을수록 두드러짐, 수분·결은 높을수록 좋음
const GOOD_HIGH = new Set(["수분", "결"]);
function SkinPhotoCard({ c }: { c: Extract<PhotoCard, { kind: "skinPhoto" }> }) {
  return (
    <div className="mt-4 bg-white rounded-lg border border-line px-5 py-4">
      <div className="flex items-baseline justify-between"><p className="label text-sub">Skin photo</p><p className="text-[12px] text-sub">확신도 {c.confidence}</p></div>
      <p className="mt-1 text-[20px] font-bold tracking-[-0.02em]">{c.type} 경향</p>
      <div className="mt-3 space-y-2">
        {Object.entries(c.scores).map(([k, v], i) => (
          <div key={k} className="flex items-center gap-3 text-[13px]">
            <span className="w-12 shrink-0 text-sub">{k}</span>
            <span className="flex-1 h-1.5 rounded-full bg-[#f1f1f0] overflow-hidden">
              <span className="block h-full rounded-full grow-x" style={{ width: `${v}%`, animationDelay: `${i * 80}ms`, background: GOOD_HIGH.has(k) ? "#8d9cf5" : "#c9a99a" }} />
            </span>
            <span className="w-8 text-right tabular-nums">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ColorPhotoCard({ c }: { c: Extract<PhotoCard, { kind: "colorPhoto" }> }) {
  const s = SEASON_INFO[c.season as keyof typeof SEASON_INFO];
  return (
    <div className="mt-4 bg-white rounded-lg border border-line overflow-hidden">
      <div className="flex">{c.best.map((b) => <span key={b.hex + b.name} title={b.name} className="flex-1 h-12" style={{ background: b.hex }} />)}</div>
      <div className="px-4 py-3">
        <p className="text-[14px] font-semibold">{s?.title ?? "판단 보류"} <span className="text-[12px] text-sub font-normal">확신도 {c.confidence}</span></p>
        {c.avoid.length > 0 && <p className="mt-2 flex items-center gap-2 text-[12px] text-sub">피할 색 {c.avoid.map((a) => <span key={a.hex} title={a.name} className="h-4 w-4 rounded-full border border-line" style={{ background: a.hex }} />)}</p>}
      </div>
    </div>
  );
}

function Meta({ r, ms }: { r: ChatReply; ms?: number }) {
  const R = ROUTE[r.route];
  return (
    <div className="mt-3 pt-3 border-t border-dashed border-line text-[12px] text-sub leading-[1.6]">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-semibold ${R.cls}`}><R.icon size={12} />{R.label}</span>
        <span>{fmt(r.cost)}{r.route !== "large" && r.baseline > 0 && ` · Sonnet이면 ${fmt(r.baseline)}`}</span>
        {ms != null && <span className="ml-auto tabular-nums">응답 {(ms / 1000).toFixed(2)}초</span>}
      </div>
      <p className="mt-1">{r.reason}</p>
      {r.steps && r.steps.length > 0 && <p>{r.steps.map((s) => `${s.stage}${s.model ? ` (${s.model})` : ""}`).join(" → ")}</p>}
    </div>
  );
}


export function Orb({ className = "" }: { className?: string }) {
  return <span className={`relative inline-block rounded-full shrink-0 ${className}`} style={{ background: "radial-gradient(circle at 30% 28%, #fff 0 10%, transparent 40%), conic-gradient(from 200deg, #b8b4c8, #f3ece6, #e6e3ee, #b8b4c8)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.6)" }} />;
}

// 답변이 한 글자씩 써지는 효과 (새 메시지만)
function Typed({ text, fresh }: { text: string; fresh: boolean }) {
  const [n, setN] = useState(fresh ? 0 : text.length);
  useEffect(() => {
    if (n >= text.length) return;
    const t = setTimeout(() => setN((x) => Math.min(text.length, x + 3)), 16);
    return () => clearTimeout(t);
  }, [n, text]);
  const shown = text.slice(0, n);
  return <>{bold(shown)}{n < text.length && <span className="inline-block w-[2px] h-[1em] align-[-2px] bg-[#b8b4c8] ml-0.5 animate-pulse" />}</>;
}

// 처리 단계가 차례로 켜지는 로딩 표시
function Thinking({ route }: { route?: Pending extends null ? never : NonNullable<Pending>["route"] }) {
  const [step, setStep] = useState(0);
  useEffect(() => { const a = setTimeout(() => setStep(1), 250), b = setTimeout(() => setStep(2), 700); return () => { clearTimeout(a); clearTimeout(b); }; }, []);
  const steps = ["질문 이해", route ? `${ROUTE[route].label} 경로 선택` : "경로 선택", "답변 작성"];
  return (
    <div className="rise flex items-start gap-3">
      <Orb className="h-6 w-6 animate-spin [animation-duration:2.4s]" />
      <div className="space-y-1.5 pt-0.5">
        {steps.map((s, i) => (
          <p key={s} className={`text-[13px] flex items-center gap-2 transition-opacity duration-300 ${i <= step ? "opacity-100" : "opacity-0"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${i < step ? "bg-[#b8b4c8]" : "bg-sub/40"}`} />
            <span className={i === step ? "shimmer-text font-medium" : "text-sub"}>{s}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

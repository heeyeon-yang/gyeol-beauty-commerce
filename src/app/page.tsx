"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import Spot from "@/components/Spot";
import { HAS_PHOTO } from "@/data/images";
import { useStore } from "@/components/Store";
import { products, CATEGORIES, SKIN_KO } from "@/lib/data";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const SKINS = [
  { id: "dry", note: "세안 후 당기고 각질이 올라와요" },
  { id: "oily", note: "오후만 되면 T존이 번들거려요" },
  { id: "combination", note: "T존은 번들, 볼은 건조해요" },
  { id: "sensitive", note: "쉽게 붉어지고 따가워요" },
];

// 사진 위에 띄우는 글래스 버튼
const glass = "glass-btn h-12 px-5 rounded-full inline-flex items-center gap-2 text-[14px] font-medium text-ink";

export default function Home() {
  const { ask, member } = useStore();
  const [tab, setTab] = useState("all");
  // 사진 있는 상품을 먼저 보여준다 (대용량·호수 중복은 한 개만)
  const pool = tab === "all" ? products.filter((p) => HAS_PHOTO(p.id) || p.tags.includes("best")) : products.filter((p) => p.category === tab);
  const seen = new Set<string>();
  const best = pool.sort((a, b) => Number(HAS_PHOTO(b.id)) - Number(HAS_PHOTO(a.id)) || b.reviews - a.reviews)
    .filter((p) => { const k = (p.line ?? p.name.replace(" 대용량", "")) + p.brand; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 8);

  return (
    <>
      {/* Hero: 인물 사진 + 유리 버튼 */}
      <Hero ask={ask} member={member} />

      {/* Ranking */}
      <Reveal as="section" className="mx-auto max-w-[1280px] px-5 md:px-10 mt-28">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div><p className="font-display italic text-[20px] text-sub">Weekly best</p><h2 className="mt-1 font-semibold tracking-[-0.02em] text-[28px] md:text-[32px]">이번 주 랭킹</h2></div>
          <Link href="/products/?c=best" className="text-[13px] text-sub hover:text-ink flex items-center gap-1">전체 보기 <ArrowRight size={14} /></Link>
        </div>
        <div className="mt-9 flex gap-9 overflow-x-auto no-scrollbar border-b border-line">
          {[{ id: "all", label: "전체" }, ...CATEGORIES].map((c) => (
            <button key={c.id} onClick={() => setTab(c.id)} className={`shrink-0 pb-4 text-[17px] border-b-2 -mb-px transition ${tab === c.id ? "border-ink text-ink font-semibold" : "border-transparent text-sub hover:text-ink"}`}>{c.label}</button>
          ))}
        </div>
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-14">
          {best.map((p, i) => <ProductCard key={p.id} p={p} rank={i + 1} />)}
        </div>
      </Reveal>

      {/* 에디토리얼 그리드: 텍스처 · 텍스트 · 인물 */}
      <section className="mt-32 grid md:grid-cols-2">
        <div className="grid grid-cols-2">
          <Reveal className="aspect-square overflow-hidden relative"><Img src="swatch-red.jpg" className="hover:scale-[1.04] transition-transform duration-[1.6s]" /></Reveal>
          <Reveal delay={100} className="aspect-square px-6 md:px-12 flex flex-col justify-center">
            <p className="text-[16px] font-semibold">AI 퍼스널 컬러</p>
            <span className="tag mt-4 w-fit">셀카 한 장</span>
            <p className="mt-6 text-[13px] text-sub leading-[1.9]">사진으로 웜·쿨 톤을 읽고 립, 블러셔, 쿠션 컬러를 골라드려요.</p>
            <button onClick={() => ask("퍼스널 컬러 찾아줘")} className="mt-7 text-[13px] font-medium border-b border-ink pb-0.5 w-fit">진단하기</button>
          </Reveal>
          <Reveal delay={100} className="aspect-square px-6 md:px-12 flex flex-col justify-center">
            <p className="text-[16px] font-semibold">AI 피부 진단</p>
            <span className="tag mt-4 w-fit">질문 7개</span>
            <p className="mt-6 text-[13px] text-sub leading-[1.9]">피부 타입과 고민을 찾고, 단계별로 맞는 제품을 추천해 드려요.</p>
            <button onClick={() => ask("피부 진단 해볼래")} className="mt-7 text-[13px] font-medium border-b border-ink pb-0.5 w-fit">진단하기</button>
          </Reveal>
          <Reveal className="aspect-square overflow-hidden relative"><Img src="swatch-peach.jpg" className="hover:scale-[1.04] transition-transform duration-[1.6s]" /></Reveal>
        </div>
        <Reveal delay={150} className="relative min-h-[560px] overflow-hidden bg-white">
          <Img src="face-front.jpg" className="object-[50%_45%]" />
          <Spot className="!absolute inset-0" size={520} strength={0.3}><span /></Spot>
          <div className="absolute z-[2] left-6 bottom-6 md:left-10 md:bottom-10">
            <button onClick={() => ask("건성 피부 루틴 추천해줘")} className={glass}>AI 루틴 추천 받기 <ArrowUpRight size={16} /></button>
          </div>
        </Reveal>
      </section>

      {/* 제품 배너 2: 텍스트 | 사진 */}
      <Reveal as="section" className="mt-32 grid md:grid-cols-2 bg-[#ece7e0]">
        <div className="order-2 md:order-1 flex flex-col items-center justify-center text-center px-8 py-16">
          <p className="font-display text-[18px] tracking-[.12em]">ÉLAN VITAL</p>
          <h2 className="mt-3 text-[28px] md:text-[34px] font-semibold tracking-[-0.02em]">글로우 쿠션 & 립 글로우 오일</h2>
          <p className="mt-5 max-w-[420px] text-[14px] text-ink/70 leading-[1.9]">물광 쿠션과 투명한 립 오일. 6가지 호수 중 내 피부톤에 맞는 걸 AI가 골라드려요.</p>
          <div className="mt-8 flex gap-6">
            <Link href="/products/P1098/" className="text-[14px] font-medium border-b border-ink pb-1">자세히 보기</Link>
            <button onClick={() => ask("웜톤인데 쿠션 호수 추천해줘")} className="text-[14px] font-medium border-b border-ink pb-1">AI 호수 추천</button>
          </div>
        </div>
        <div className="order-1 md:order-2 aspect-square md:aspect-auto md:min-h-[560px] relative overflow-hidden"><Img src="../products/elan-vital.jpg" className="hover:scale-[1.03] transition-transform duration-[1.6s]" /></div>
      </Reveal>

      {/* By skin */}
      <Reveal as="section" className="mx-auto max-w-[1280px] px-5 md:px-10 mt-32">
        <p className="font-display italic text-[20px] text-sub">Shop by skin</p>
        <h2 className="mt-1 font-semibold tracking-[-0.02em] text-[28px] md:text-[32px]">피부 타입별 추천</h2>
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 border-t border-l border-line">
          {SKINS.map((s) => (
            <Link key={s.id} href={`/products/?skin=${s.id}`} className="group relative overflow-hidden border-r border-b border-line p-7 min-h-48 flex flex-col justify-between hover:bg-[#eef4f8] transition">
              <span className="flex justify-between items-start"><span className="font-semibold text-[20px]">{SKIN_KO[s.id]}</span>{member?.skinType === s.id && <span className="tag">내 피부</span>}</span>
              <span className="text-[13px] text-sub leading-[1.7] flex items-end justify-between gap-3">{s.note}<ArrowRight size={16} className="shrink-0 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition text-ink" /></span>
            </Link>
          ))}
        </div>
      </Reveal>

    </>
  );
}

function Img({ src, className = "", eager }: { src: string; className?: string; eager?: boolean }) {
  return <img src={`${BASE}/hero/${src}`} alt="" loading={eager ? "eager" : "lazy"} className={`absolute inset-0 w-full h-full object-cover ${className}`} />; // eslint-disable-line @next/next/no-img-element
}

const IDEAS = ["건성 피부 루틴 추천해줘", "웜톤 립 틴트 추천해줘", "내 퍼스널 컬러가 궁금해", "트러블 피부에 순한 토너 있어?", "쿠션 호수 골라줘"];

function Hero({ ask, member }: { ask: (q: string) => void; member: ReturnType<typeof useStore>["member"] }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [idea, setIdea] = useState(0);
  useEffect(() => { const t = setInterval(() => setIdea((i) => (i + 1) % IDEAS.length), 2600); return () => clearInterval(t); }, []);
  const float = (d: number, delay = 0) => ({ ["--d" as string]: `${d}s`, animationDelay: `-${delay}s` });

  return (
    <section className="relative h-[calc(100vh-101px)] min-h-[600px] max-h-[900px] overflow-hidden bg-[#e3e3e5]">
      <svg className="absolute w-0 h-0" aria-hidden>
        <filter id="liquid-glass" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.01" numOctaves="1" seed="2" result="t" />
          <feGaussianBlur in="t" stdDeviation="2" result="b" />
          <feDisplacementMap in="SourceGraphic" in2="b" scale="22" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <img src={`${BASE}/hero/hero-wide.jpg`} alt="" className="absolute inset-0 w-full h-full object-cover object-[100%_20%]" /> {/* eslint-disable-line @next/next/no-img-element */}

      <div className="rise absolute inset-x-0 top-[16%] text-center text-white [text-shadow:0_1px_18px_rgba(50,60,75,.4)] pointer-events-none">
        <h1 className="font-display italic text-[52px] md:text-[76px] leading-none tracking-[-0.01em]">Read your skin.</h1>
        <p className="mt-5 text-[16px] md:text-[18px] font-normal tracking-[-0.01em] [text-shadow:0_1px_10px_rgba(40,50,65,.55)]">피부를 먼저 읽고, 꼭 맞는 제품만 골라드려요.</p>
      </div>

      {/* 유리 오브젝트: 천천히 떠 있는 정도로만 */}
      <span className="liquid bob absolute left-[34%] top-[58%] w-14 h-14" style={float(13, 2)} aria-hidden />
      <span className="liquid bob absolute left-[47%] top-[70%] w-7 h-7" style={float(11, 5)} aria-hidden />
      <span className="liquid bob absolute left-[7%] top-[36%] w-10 h-10" style={float(14, 8)} aria-hidden />

      <Link href="/products/" className="liquid bob absolute left-[10%] top-[70%] h-12 px-6 inline-flex items-center gap-2 text-[14px] font-medium" style={float(12)}>상품 보기 <ArrowRight size={16} /></Link>
      <button onClick={() => ask("퍼스널 컬러 찾아줘")} className="liquid bob absolute left-[56%] top-[76%] h-12 px-6 text-[14px] font-medium" style={float(14, 4)}>AI 퍼스널 컬러 진단</button>
      <button onClick={() => ask(member ? `${SKIN_KO[member.skinType]} 피부 루틴 추천해줘` : "피부 진단 해볼래")} className="liquid bob absolute left-[31%] top-[82%] h-12 px-6 text-[14px] font-medium" style={float(13, 7)}>AI 상품 추천 받기</button>

      {/* 원형 AI 버튼: 호버하면 펼쳐져서 물어볼 수 있다 */}
      <div onMouseEnter={() => setOpen(true)} onMouseLeave={() => { if (!q) setOpen(false); }}
        className={`liquid absolute z-10 left-[20%] top-[48%] overflow-hidden ${open ? "w-[360px] h-[188px]" : "bob w-[104px] h-[104px]"}`}
        style={{ ...float(15, 3), borderRadius: open ? 28 : 9999, transition: "width .5s cubic-bezier(.2,.8,.2,1), height .5s cubic-bezier(.2,.8,.2,1), border-radius .5s" }}>
        {!open && <span className="absolute inset-0 grid place-items-center text-center text-[13px] font-semibold leading-tight">Ask<br />gyeol AI</span>}
        {open && (
          <form onSubmit={(e) => { e.preventDefault(); ask(q || IDEAS[idea]); setQ(""); setOpen(false); }} className="fade absolute inset-0 p-5 flex flex-col">
            <p className="text-[12px] text-ink/60">이렇게 물어보세요</p>
            <button type="button" key={idea} onClick={() => ask(IDEAS[idea])} className="mt-1.5 text-left text-[17px] font-semibold" style={{ animation: "swap 2.6s ease both" }}>“{IDEAS[idea]}”</button>
            <div className="mt-auto flex items-center gap-2 rounded-full pl-4 pr-1.5 h-11 border border-white/80 shadow-[inset_0_1px_0_rgba(255,255,255,.7)]">
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="피부 고민을 적어보세요" className="flex-1 bg-transparent outline-none text-[14px] placeholder:text-ink/45" />
              <button className="shrink-0 h-8 w-8 rounded-full bg-ink text-white grid place-items-center" aria-label="보내기"><ArrowRight size={15} /></button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

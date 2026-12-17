"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import FaceScan from "@/components/FaceScan";
import { HAS_HOVER } from "@/data/images";
import { useStore } from "@/components/Store";
import { products, CATEGORIES, SKIN_KO } from "@/lib/data";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const SKINS = [
  { id: "dry", note: "세안 후 당기고 각질이 올라와요" },
  { id: "oily", note: "오후만 되면 T존이 번들거려요" },
  { id: "combination", note: "T존은 번들, 볼은 건조해요" },
  { id: "sensitive", note: "쉽게 붉어지고 따가워요" },
];

export default function Home() {
  const { ask, member } = useStore();
  const [tab, setTab] = useState("all");
  // 메인은 호버하면 질감·발색 컷이 나오는 상품만 보여준다 (대용량·호수 중복은 한 개만)
  const ready = products.filter((p) => HAS_HOVER(p.id));
  const tabs = [{ id: "all", label: "전체" }, ...CATEGORIES.filter((c) => ready.some((p) => p.category === c.id))];
  const seen = new Set<string>();
  const best = ready.filter((p) => tab === "all" || p.category === tab).sort((a, b) => b.reviews - a.reviews)
    .filter((p) => { const k = (p.line ?? p.name.replace(" 대용량", "")) + p.brand; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 8);

  return (
    <>
      {/* Hero: 인물 사진 + 유리 버튼 */}
      <Hero ask={ask} member={member} />

      {/* Ranking */}
      <Reveal as="section" className="mx-auto max-w-[1280px] px-5 md:px-10 mt-28">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div><p className="font-display italic text-[22px] text-sub">Weekly best</p><h2 className="mt-1 font-semibold tracking-[-0.02em] text-[28px] md:text-[32px]">이번 주 랭킹</h2></div>
          <Link href="/products/?c=best" className="text-[15px] text-sub hover:text-ink flex items-center gap-1">전체 보기 <ArrowRight size={14} /></Link>
        </div>
        <div className="mt-9 flex gap-9 overflow-x-auto no-scrollbar border-b border-line">
          {tabs.map((c) => (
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
            <p className="text-[22px] font-semibold tracking-[-0.02em]">AI 퍼스널 컬러</p>
                        <p className="mt-5 text-[15px] text-ink/70 leading-[1.8]">셀카 한 장으로 웜톤·쿨톤을 보고, 어울리는 립·블러셔·쿠션 컬러를 골라드려요.</p>
            <button onClick={() => ask("퍼스널 컬러 찾아줘")} className="mt-7 text-[15px] font-medium border-b border-ink pb-0.5 w-fit">진단 시작하기</button>
          </Reveal>
          <Reveal delay={100} className="aspect-square px-6 md:px-12 flex flex-col justify-center">
            <p className="text-[22px] font-semibold tracking-[-0.02em]">AI 피부 진단</p>
                        <p className="mt-5 text-[15px] text-ink/70 leading-[1.8]">간단한 질문 7개로 피부 타입과 고민을 찾고, 단계별로 맞는 제품을 추천해 드려요.</p>
            <button onClick={() => ask("피부 진단 해볼래")} className="mt-7 text-[15px] font-medium border-b border-ink pb-0.5 w-fit">진단 시작하기</button>
          </Reveal>
          <Reveal className="aspect-square overflow-hidden relative"><Img src="swatch-peach.jpg" className="hover:scale-[1.04] transition-transform duration-[1.6s]" /></Reveal>
        </div>
        <Reveal delay={150} className="relative min-h-[560px] overflow-hidden bg-white">
          <Img src="face-front.jpg" className="object-[50%_45%]" />
          <FaceScan src="face-front-scan.webp" className="object-[50%_45%]" />
          <button onClick={() => ask("퍼스널 컬러 찾아줘")} className="liquid face-btn float absolute z-[2] right-[5%] top-[42%] h-14 px-8 inline-flex items-center text-[15px] font-semibold text-white" style={{ ["--d" as string]: "8s", animationDelay: "-0s" }}>AI 퍼스널 컬러 진단</button>
          <button onClick={() => ask("피부 진단 해볼래")} className="liquid face-btn float absolute z-[2] left-[6%] top-[58%] h-14 px-8 inline-flex items-center text-[15px] font-semibold text-white" style={{ ["--d" as string]: "9s", animationDelay: "-3s" }}>AI 피부 진단</button>
          <button onClick={() => ask("건성 피부 루틴 추천해줘")} className="liquid face-btn float absolute z-[2] right-[10%] bottom-[12%] h-14 px-8 inline-flex items-center text-[15px] font-semibold text-white" style={{ ["--d" as string]: "7.5s", animationDelay: "-5s" }}>AI 루틴 추천 받기</button>
        </Reveal>
      </section>

      {/* 제품 배너 2: 텍스트 | 사진 */}
      <Reveal as="section" className="mt-32 grid md:grid-cols-2 bg-[#eef1f4]">
        <div className="order-2 md:order-1 flex flex-col items-center justify-center text-center px-8 py-16">
          <p className="font-display italic text-[22px] text-ink/60">gyeol</p>
          <h2 className="mt-3 text-[30px] md:text-[38px] font-semibold tracking-[-0.02em]">피부의 결을 먼저 봅니다</h2>
          <p className="mt-5 max-w-[440px] text-[16px] text-ink/70 leading-[1.8]">피부 타입과 톤, 요즘의 고민까지 살펴본 뒤 지금 내 피부에 맞는 제품을 골라 드립니다.</p>
          <div className="mt-8 flex gap-6">
            <button onClick={() => ask("피부 진단 해볼래")} className="text-[15px] font-medium border-b border-ink pb-1">AI 피부 진단</button>
            <Link href="/products/" className="text-[15px] font-medium border-b border-ink pb-1">상품 보기</Link>
          </div>
        </div>
        <div className="order-1 md:order-2 aspect-square md:aspect-auto md:min-h-[560px] relative overflow-hidden"><Img src="../products/banner-skin.webp" className="object-[50%_50%] hover:scale-[1.03] transition-transform duration-[1.6s]" /></div>
      </Reveal>

      {/* By skin */}
      <Reveal as="section" className="mx-auto max-w-[1280px] px-5 md:px-10 mt-32">
        <p className="font-display italic text-[22px] text-sub">Shop by skin</p>
        <h2 className="mt-1 font-semibold tracking-[-0.02em] text-[28px] md:text-[32px]">피부 타입별 추천</h2>
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 border-t border-l border-line">
          {SKINS.map((s) => (
            <Link key={s.id} href={`/products/?skin=${s.id}`} className="group relative overflow-hidden border-r border-b border-line p-7 min-h-48 flex flex-col justify-between hover:bg-[#eef4f8] transition">
              <span className="flex justify-between items-start"><span className="font-semibold text-[20px]">{SKIN_KO[s.id]}</span>{member?.skinType === s.id && <span className="tag">내 피부</span>}</span>
              <span className="text-[15px] text-sub leading-[1.7] flex items-end justify-between gap-3">{s.note}<ArrowRight size={16} className="shrink-0 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition text-ink" /></span>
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

const IDEAS = ["건성 피부 루틴 추천해줘", "웜톤 립 틴트 추천해줘", "트러블 피부용 순한 토너 찾아줘", "21호 쿠션 골라줘", "모공 케어 제품 보여줘"];
const chip = "h-9 px-4 rounded-full border border-white/90 text-[14px] font-medium hover:bg-white/70 transition";

function Hero({ ask }: { ask: (q: string) => void; member: ReturnType<typeof useStore>["member"] }) {
  const [q, setQ] = useState("");
  const [idea, setIdea] = useState(0);
  useEffect(() => { const t = setInterval(() => setIdea((i) => (i + 1) % IDEAS.length), 4500); return () => clearInterval(t); }, []);

  return (
    <section className="relative h-[calc(100vh-101px)] min-h-[620px] max-h-[900px] overflow-hidden bg-[#a8b6c3]">
      <svg className="absolute w-0 h-0" aria-hidden>
        <filter id="liquid-glass" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.0045" numOctaves="1" seed="2" result="t" />
          <feGaussianBlur in="t" stdDeviation="2" result="b" />
          <feDisplacementMap in="SourceGraphic" in2="b" scale="30" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className="absolute inset-0">
        <img src={`${BASE}/hero/hero-wide.jpg`} alt="" className="absolute inset-0 w-full h-full object-cover object-[100%_75%]" /> {/* eslint-disable-line @next/next/no-img-element */}
      </div>
      <FaceScan src="hero-wide-scan.webp" className="object-[100%_75%]" />
      {/* 글씨 뒤만 아주 옅게 가라앉혀서 흰 글씨가 읽히게 (그림자 없음) */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(34% 26% at 50% 24%, rgba(96,116,138,.30), transparent 72%)" }} />

      <div className="rise absolute inset-x-0 top-[15%] text-center text-white pointer-events-none">
        <h1 className="font-display italic text-[44px] md:text-[60px] leading-none">Read your skin.</h1>
        <p className="mt-6 text-[16px] md:text-[18px] font-normal leading-[1.5] tracking-[-0.01em]">피부마다 저마다의 결이 있습니다.<br />결(gyeol)과 함께, 내 피부에 꼭 맞는 제품을 만나보세요.</p>
      </div>

      {/* 작은 점: 10자리에서 천천히 나타났다 사라짐 */}
      <span className="tw" style={{ left: "9%", top: "22%", ["--t" as string]: "18s", animationDelay: "-4s" }} aria-hidden><span className="dot" /></span>
      <span className="tw" style={{ left: "36%", top: "58%", ["--t" as string]: "20s", animationDelay: "-1s" }} aria-hidden><span className="dot" /></span>
      <span className="tw" style={{ left: "60%", top: "48%", ["--t" as string]: "14s", animationDelay: "-17s" }} aria-hidden><span className="dot" /></span>
      <span className="tw" style={{ left: "8%", top: "72%", ["--t" as string]: "14s", animationDelay: "-11s" }} aria-hidden><span className="dot" /></span>
      <span className="tw" style={{ left: "66%", top: "88%", ["--t" as string]: "14s", animationDelay: "-16s" }} aria-hidden><span className="dot" /></span>
      <span className="tw" style={{ left: "24%", top: "34%", ["--t" as string]: "16s", animationDelay: "-1s" }} aria-hidden><span className="dot" /></span>
      <span className="tw" style={{ left: "50%", top: "70%", ["--t" as string]: "14s", animationDelay: "-13s" }} aria-hidden><span className="dot" /></span>
      <span className="tw" style={{ left: "31%", top: "90%", ["--t" as string]: "20s", animationDelay: "-2s" }} aria-hidden><span className="dot" /></span>
      <span className="tw" style={{ left: "46%", top: "14%", ["--t" as string]: "16s", animationDelay: "-2s" }} aria-hidden><span className="dot" /></span>
      <span className="tw" style={{ left: "16%", top: "52%", ["--t" as string]: "20s", animationDelay: "-1s" }} aria-hidden><span className="dot" /></span>

      {/* 알약 버튼: 호버하면 위로 펼쳐져서 고르거나 물어볼 수 있다 */}
      <Bubble pos="left-[15%] bottom-[52%]" cw={220} label="AI 뷰티 상담" w={360} h={190} d={20}>
        <form onSubmit={(e) => { e.preventDefault(); ask(q || IDEAS[idea]); setQ(""); }} className="h-full flex flex-col">
          <p className="text-[13px] text-ink/60">피부 고민을 편하게 물어보세요</p>
          <button type="button" key={idea} onClick={() => ask(IDEAS[idea])} className="mt-1.5 text-left text-[18px] font-semibold" style={{ animation: "swap 4.5s ease both" }}>“{IDEAS[idea]}”</button>
          <div className="mt-auto flex items-center gap-2 rounded-full pl-4 pr-1.5 h-11 border border-white/90">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="피부 고민을 적어보세요" className="flex-1 bg-transparent outline-none text-[14px] placeholder:text-ink/50" />
            <button className="shrink-0 h-8 w-8 rounded-full bg-ink text-white grid place-items-center" aria-label="보내기"><ArrowRight size={15} /></button>
          </div>
        </form>
      </Bubble>
      <Bubble pos="left-[65%] bottom-[34%]" cw={230} label="피부 타입 테스트" w={340} h={180} d={23} delay={4}>
        <p className="font-display italic text-[24px] leading-none">What&apos;s your skin type?</p>
        <p className="mt-2 text-[14px] text-ink/70">피부 타입을 고르면 맞는 루틴을 알려 드립니다.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {SKINS.map((x) => <button key={x.id} onClick={() => ask(`${SKIN_KO[x.id]} 피부 루틴 추천해줘`)} className={chip}>{SKIN_KO[x.id]}</button>)}
          <button onClick={() => ask("피부 진단 해볼래")} className={chip}>잘 모르겠어요</button>
        </div>
      </Bubble>
      <Bubble pos="left-[22%] bottom-[12%]" cw={190} label="내 톤 찾기" w={320} h={170} d={21} delay={8}>
        <p className="font-display italic text-[24px] leading-none">Warm or cool?</p>
        <p className="mt-2 text-[14px] text-ink/70">톤에 어울리는 립과 블러셔를 찾아 드립니다.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => ask("웜톤 립 추천해줘")} className={chip}>웜톤</button>
          <button onClick={() => ask("쿨톤 립 추천해줘")} className={chip}>쿨톤</button>
          <button onClick={() => ask("퍼스널 컬러 찾아줘")} className={chip}>셀카로 진단</button>
        </div>
      </Bubble>
      <Bubble pos="left-[47%] bottom-[24%]" cw={220} label="쿠션 호수 찾기" w={310} h={170} d={24} delay={2}>
        <p className="font-display italic text-[24px] leading-none">Find your shade.</p>
        <p className="mt-2 text-[14px] text-ink/70">지금 쓰는 호수를 고르면 맞는 쿠션을 골라 드립니다.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {["17호", "21호", "23호", "25호"].map((n) => <button key={n} onClick={() => ask(`${n} 쓰는데 쿠션 추천해줘`)} className={chip}>{n}</button>)}
        </div>
      </Bubble>

      <Bubble pos="left-[40%] bottom-[44%]" cw={170} label="상품 보기" w={410} h={150} d={19} delay={6}>
        <p className="font-display italic text-[24px] leading-none">Shop gyeol.</p>
        <p className="mt-2 text-[14px] text-ink/70">지금 많이 찾는 제품부터 둘러보세요.</p>
        <div className="mt-4 flex flex-nowrap gap-2 whitespace-nowrap">
          {[["베스트", "/products/?c=best"], ["특가", "/products/?c=sale"], ["스킨케어", "/products/?g=skincare"], ["메이크업", "/products/?g=makeup"]].map(([t, h]) => <Link key={t} href={h} className={`${chip} inline-flex items-center`}>{t}</Link>)}
        </div>
      </Bubble>
    </section>
  );
}

// 떠 있는 유리 알약. 호버하면 패널로 펼쳐진다 (아래 기준으로 위로 열림)
function Bubble({ pos, cw, label, w, h, d, delay = 0, children }: { pos: string; cw: number; label: string; w: number; h: number; d: number; delay?: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}
      className={`liquid bob absolute ${pos} ${open ? "z-20" : "invite z-10 cursor-pointer"}`}
      style={{ width: open ? w : cw, height: open ? h : 56, borderRadius: 28, ...(open ? { background: "rgba(255,255,255,.42)", backdropFilter: "blur(16px) saturate(1.2)", WebkitBackdropFilter: "blur(16px) saturate(1.2)" } : {}), ["--d" as string]: `${d}s`, animationDelay: `-${delay}s`,
        transition: "width .5s cubic-bezier(.2,.8,.2,1), height .5s cubic-bezier(.2,.8,.2,1), border-radius .5s, background .4s, translate .4s" }}>
      {!open && <span className="absolute inset-0 flex items-center justify-center text-[15px] font-semibold text-white whitespace-nowrap">{label}</span>}
      {open && <div className="absolute inset-0 p-5 overflow-hidden text-ink" style={{ animation: "fade .45s ease .28s both" }}>{children}</div>}
    </div>
  );
}


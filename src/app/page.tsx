"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import ProductArt from "@/components/ProductImage";
import Reveal from "@/components/Reveal";
import RouteArcs from "@/components/RouteArcs";
import { useStore } from "@/components/Store";
import { products, bestSellers, newArrivals, CATEGORIES, SKIN_KO } from "@/lib/data";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const SKINS = [
  { id: "dry", note: "세안 후 당기고 각질이 올라와요", g: "from-[#efedea] to-[#f8f2ec]" },
  { id: "oily", note: "오후만 되면 T존이 번들거려요", g: "from-[#e3ece6] to-[#f3f6f2]" },
  { id: "combination", note: "T존은 번들, 볼은 건조해요", g: "from-[#e6e8f7] to-[#f4f4fb]" },
  { id: "sensitive", note: "쉽게 붉어지고 따가워요", g: "from-[#f5e1e1] to-[#faf2f1]" },
];
const BRANDS = ["하늘결", "달빛랩", "물결", "숲앤코", "봄스킨", "가을스튜디오", "여름", "퓨어리"];

export default function Home() {
  const { ask, member } = useStore();
  const [tab, setTab] = useState("all");
  const best = (tab === "all" ? bestSellers() : products.filter((p) => p.category === tab)).sort((a, b) => b.reviews - a.reviews).slice(0, 8);
  const hero = useRef<HTMLDivElement>(null);
  const move = (e: React.MouseEvent) => {
    const el = hero.current; if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <>
      {/* Hero: 인물 사진 + 마우스 따라 움직이는 빛 */}
      <section className="px-3 md:px-5 pt-3">
        <div ref={hero} onMouseMove={move} className="group relative overflow-hidden bg-[#c3cdd0] min-h-[600px] md:min-h-[calc(100vh-130px)] max-h-[860px]">
          <img src={`${BASE}/hero/face.jpg`} alt="" className="kenburns absolute inset-y-0 right-0 h-full w-full md:w-[72%] object-cover object-[60%_30%] [mask-image:linear-gradient(90deg,transparent,#000_28%)]" /> {/* eslint-disable-line @next/next/no-img-element */}
          <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700"
            style={{ background: "radial-gradient(420px circle at var(--mx,70%) var(--my,40%), rgba(255,255,255,.28), transparent 60%)" }} />
          <div className="absolute inset-0 bg-gradient-to-r from-[#c3cdd0] via-[#c3cdd0]/70 to-transparent md:via-transparent md:from-[#c3cdd0]/90 md:w-[60%]" />
          <div className="relative h-full min-h-[inherit] mx-auto max-w-[1280px] px-6 md:px-12 flex flex-col justify-between py-10 md:py-14">
            <p className="label text-ink/60 fade">Winter 2026 · Skin Edit</p>
            <div className="max-w-[520px]">
              <p className="rise font-display italic text-[28px] md:text-[34px] text-ink/80" style={{ animationDelay: "150ms" }}>Read your skin.</p>
              <h1 className="rise mt-3 font-semibold text-[38px] md:text-[56px] leading-[1.2] tracking-[-0.04em]" style={{ animationDelay: "300ms" }}>피부의 결을 읽고,<br />맞는 것만 고르다.</h1>
              <p className="rise mt-6 text-[16px] md:text-[17px] text-ink/70 leading-[1.75]" style={{ animationDelay: "450ms" }}>1분 피부 진단과 셀카 퍼스널 컬러로<br className="hidden md:block" />나에게 맞는 제품만 골라드려요.</p>
              <div className="rise mt-9 flex flex-wrap gap-3" style={{ animationDelay: "600ms" }}>
                <Link href="/skin-test/" className="h-[50px] px-7 bg-ink text-white text-[14px] font-medium flex items-center gap-2 hover:gap-3 transition-all">피부 진단 시작 <ArrowRight size={17} /></Link>
                <button onClick={() => ask("퍼스널 컬러 찾아줘")} className="h-[50px] px-7 border border-ink text-[14px] font-medium hover:bg-ink hover:text-white transition">AI에게 톤 물어보기</button>
              </div>
            </div>
            <div className="fade flex gap-8 text-[13px] text-ink/60" style={{ animationDelay: "900ms" }}>
              <span><b className="text-ink text-[20px] font-semibold block">112</b>큐레이션 제품</span>
              <span><b className="text-ink text-[20px] font-semibold block">0원</b>진단 비용</span>
              <span><b className="text-ink text-[20px] font-semibold block">−54%</b>AI 상담 비용</span>
            </div>
          </div>
        </div>
      </section>

      {/* 브랜드 흐르는 띠 */}
      <div className="mt-10 overflow-hidden border-y border-line py-5">
        <div className="marquee flex w-max gap-16 text-[22px] font-display italic text-ink/50">
          {[...BRANDS, ...BRANDS, ...BRANDS, ...BRANDS].map((b, i) => <span key={i} className="whitespace-nowrap">{b}<span className="ml-16 text-[14px] not-italic align-middle">✦</span></span>)}
        </div>
      </div>

      {/* Categories */}
      <Reveal as="section" className="mx-auto max-w-[1280px] px-4 md:px-8 mt-16">
        <div className="flex gap-5 md:gap-0 overflow-x-auto no-scrollbar md:justify-between">
          {CATEGORIES.map((c) => {
            const p = products.find((x) => x.category === c.id)!;
            return (
              <Link key={c.id} href={`/products/?c=${c.id}`} className="shrink-0 flex flex-col items-center gap-3 group">
                <span className="h-[84px] w-[84px] rounded-full overflow-hidden bg-ice group-hover:-translate-y-1 group-hover:shadow-lg transition duration-300"><ProductArt p={p} className="w-full h-full" fill /></span>
                <span className="text-[13px]">{c.label}</span>
              </Link>
            );
          })}
        </div>
      </Reveal>

      {/* AI: 질문이 어디로 가는지 보여주는 아크 그래픽 */}
      <section className="mt-28 relative overflow-hidden">
        <div className="absolute inset-0 grain pointer-events-none" />
        <div className="absolute left-1/2 top-[55%] -translate-x-1/2 -translate-y-1/2 w-[900px] h-[520px] rounded-full bg-[#e6e3ee] blur-[140px] opacity-60" />
        <div className="relative mx-auto max-w-[1280px] px-4 md:px-8">
          <Reveal className="text-center max-w-[640px] mx-auto">
            <p className="label text-sub">gyeol AI Advisor</p>
            <h2 className="mt-4 font-bold text-[32px] md:text-[46px] leading-[1.25] tracking-[-0.04em]">질문마다, 딱 필요한 만큼만<br />똑똑하게 답해요.</h2>
            <p className="mt-5 text-[16px] text-sub leading-[1.75]">배송비처럼 답이 정해진 질문은 바로, 루틴 추천처럼 판단이 필요한 질문은 고급 AI가 답해요. 질문에 마우스를 올려보세요.</p>
          </Reveal>
          <Reveal className="mt-10" delay={150}><RouteArcs onAsk={ask} /></Reveal>
          <div className="mt-14 grid md:grid-cols-3 gap-px bg-line border border-line rounded-lg overflow-hidden">
            {[
              { t: "피부 진단", d: "7개 질문으로 타입과 고민을 찾고 루틴을 골라요.", q: "피부 진단 해볼래" },
              { t: "퍼스널 컬러", d: "셀카 한 장이나 질문 3개로 톤을 읽어요.", q: "퍼스널 컬러 찾아줘" },
              { t: "뷰티 상담", d: "주문, 재고, 반품부터 제품 비교까지 물어보세요.", q: "건성 피부 루틴 추천해줘" },
            ].map((c, i) => (
              <button key={c.t} onClick={() => ask(c.q)} className="group text-left bg-ivory/90 hover:bg-white p-8 transition">
                <span className="font-display italic text-[30px] text-ink/40">0{i + 1}</span>
                <p className="mt-6 text-[20px] font-semibold flex items-center justify-between">{c.t}<ArrowUpRight size={20} className="text-sub group-hover:text-ink group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition" /></p>
                <p className="mt-2 text-[15px] text-sub leading-[1.7]">{c.d}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Ranking */}
      <Reveal as="section" className="mx-auto max-w-[1280px] px-4 md:px-8 mt-28">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div><p className="font-display italic text-[22px] text-sub">Weekly best</p><h2 className="mt-1 font-bold tracking-[-0.04em] text-[30px] md:text-[38px]">이번 주 랭킹</h2></div>
          <Link href="/products/?c=best" className="text-sm text-sub hover:text-ink flex items-center gap-1">전체 보기 <ArrowRight size={15} /></Link>
        </div>
        <div className="mt-7 flex gap-6 overflow-x-auto no-scrollbar border-b border-line">
          {[{ id: "all", label: "전체" }, ...CATEGORIES].map((c) => (
            <button key={c.id} onClick={() => setTab(c.id)} className={`shrink-0 pb-3 text-[15px] border-b-2 -mb-px transition ${tab === c.id ? "border-ink text-ink font-semibold" : "border-transparent text-sub hover:text-ink"}`}>{c.label}</button>
          ))}
        </div>
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-12">
          {best.map((p, i) => <ProductCard key={p.id} p={p} rank={i + 1} />)}
        </div>
      </Reveal>

      {/* 에디토리얼 그리드: 사진·텍스트 교차 */}
      <section className="mt-28 grid md:grid-cols-2">
        <div className="grid grid-cols-2">
          <Reveal className="aspect-square overflow-hidden"><Photo src="lineup.jpg" /></Reveal>
          <Reveal delay={100} className="aspect-square p-6 md:p-10 flex flex-col justify-center">
            <p className="text-[17px] font-semibold">맞는 것만, 고른다</p>
            <span className="tag mt-4 w-fit">피부 타입 진단</span>
            <p className="mt-6 text-[13px] text-sub leading-[1.8]">7개 질문으로 피부 타입과 고민을 찾아요. 진단 결과는 쇼핑하는 내내 상품마다 나에게 맞는지로 보여드려요.</p>
            <Link href="/skin-test/" className="mt-6 text-[13px] underline underline-offset-4 w-fit">진단 시작</Link>
          </Reveal>
          <Reveal delay={100} className="aspect-square p-6 md:p-10 flex flex-col justify-end">
            <p className="text-[17px] font-semibold">나의 톤을 읽는다</p>
            <span className="tag mt-4 w-fit">퍼스널 컬러</span>
            <p className="mt-6 text-[13px] text-sub leading-[1.8]">셀카 한 장으로 웜·쿨 톤을 읽고 립, 블러셔, 쿠션 컬러를 골라요. 사진은 기기 밖으로 나가지 않아요.</p>
            <button onClick={() => ask("퍼스널 컬러 찾아줘")} className="mt-6 text-[13px] underline underline-offset-4 w-fit">AI에게 묻기</button>
          </Reveal>
          <Reveal className="aspect-square overflow-hidden"><Photo src="lip-swatch.jpg" /></Reveal>
        </div>
        <Reveal delay={150} className="relative min-h-[520px] overflow-hidden">
          <Photo src="brush.jpg" />
          <p className="absolute left-8 bottom-8 text-[12px] text-ink/70 tracking-[.18em] uppercase">Less, but right.</p>
        </Reveal>
      </section>

      {/* By skin */}
      <Reveal as="section" className="mx-auto max-w-[1280px] px-4 md:px-8 mt-28">
        <p className="font-display italic text-[22px] text-sub">Shop by skin</p>
        <h2 className="mt-1 font-bold tracking-[-0.04em] text-[30px] md:text-[38px]">피부 타입별 추천</h2>
        {member && <p className="text-sub mt-3">{member.name}님은 {SKIN_KO[member.skinType]} 피부예요. 맞는 카드에 표시해 뒀어요.</p>}
        <div className="mt-9 grid grid-cols-2 md:grid-cols-4 gap-4">
          {SKINS.map((s) => (
            <Link key={s.id} href={`/products/?skin=${s.id}`}
              className={`group relative overflow-hidden rounded-lg bg-gradient-to-br ${s.g} p-7 min-h-56 flex flex-col justify-between hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/5 transition duration-300`}>
              <span className="flex justify-between items-start"><span className="font-bold tracking-[-0.03em] text-[26px]">{SKIN_KO[s.id]}</span>{member?.skinType === s.id && <span className="text-[11px] bg-white rounded px-2 py-1">내 피부</span>}</span>
              <span className="text-[14px] text-ink/60 leading-[1.6]">{s.note}<ArrowRight size={16} className="mt-3 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition" /></span>
            </Link>
          ))}
        </div>
      </Reveal>

      {/* New */}
      <Reveal as="section" className="mx-auto max-w-[1280px] px-4 md:px-8 mt-28">
        <p className="font-display italic text-[22px] text-sub">New in</p>
        <h2 className="mt-1 font-bold tracking-[-0.04em] text-[30px] md:text-[38px]">새로 들어왔어요</h2>
        <div className="mt-9 flex gap-5 overflow-x-auto no-scrollbar snap-x">
          {newArrivals().map((p) => <div key={p.id} className="w-[46%] md:w-[19%] shrink-0 snap-start"><ProductCard p={p} /></div>)}
        </div>
      </Reveal>
    </>
  );
}

function Photo({ src }: { src: string }) {
  return <img src={`${BASE}/hero/${src}`} alt="" loading="lazy" className="w-full h-full object-cover hover:scale-[1.04] transition-transform duration-[1.6s] ease-out" />; // eslint-disable-line @next/next/no-img-element
}

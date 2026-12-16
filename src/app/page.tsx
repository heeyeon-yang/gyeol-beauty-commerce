"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import ProductArt from "@/components/ProductImage";
import Reveal from "@/components/Reveal";
import { useStore } from "@/components/Store";
import { products, bestSellers, newArrivals, CATEGORIES, SKIN_KO } from "@/lib/data";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const SKINS = [
  { id: "dry", note: "세안 후 당기고 각질이 올라와요" },
  { id: "oily", note: "오후만 되면 T존이 번들거려요" },
  { id: "combination", note: "T존은 번들, 볼은 건조해요" },
  { id: "sensitive", note: "쉽게 붉어지고 따가워요" },
];

// 사진 위에 띄우는 글래스 버튼
const glass = "h-12 px-5 inline-flex items-center gap-2 text-[14px] font-medium text-ink bg-white/40 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,.06)] hover:bg-white/70 transition";

export default function Home() {
  const { ask, member } = useStore();
  const [tab, setTab] = useState("all");
  const best = (tab === "all" ? bestSellers() : products.filter((p) => p.category === tab)).sort((a, b) => b.reviews - a.reviews).slice(0, 8);

  return (
    <>
      {/* Hero: 사진 한 장 + 글래스 버튼 */}
      <section className="relative h-[calc(100vh-101px)] min-h-[560px] max-h-[900px] overflow-hidden bg-[#c3cdd0]">
        <Img src="face.jpg" className="kenburns object-[62%_30%]" eager />
        <div className="absolute left-0 right-0 bottom-0 mx-auto max-w-[1280px] px-5 md:px-10 pb-10 md:pb-14">
          <p className="rise font-display italic text-[22px] md:text-[26px] text-ink/70">Read your skin.</p>
          <div className="rise mt-5 flex flex-wrap gap-2.5" style={{ animationDelay: "200ms" }}>
            <Link href="/products/" className={glass}>상품 보기 <ArrowRight size={16} /></Link>
            <button onClick={() => ask("퍼스널 컬러 찾아줘")} className={glass}>AI 퍼스널 컬러 진단</button>
            <button onClick={() => ask(member ? `${SKIN_KO[member.skinType]} 피부 루틴 추천해줘` : "피부 진단 해볼래")} className={glass}>AI 상품 추천 받기</button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <Reveal as="section" className="mx-auto max-w-[1280px] px-5 md:px-10 mt-20">
        <div className="flex gap-6 md:gap-0 overflow-x-auto no-scrollbar md:justify-between">
          {CATEGORIES.map((c) => {
            const p = products.find((x) => x.category === c.id)!;
            return (
              <Link key={c.id} href={`/products/?c=${c.id}`} className="shrink-0 flex flex-col items-center gap-3 group">
                <span className="h-[80px] w-[80px] rounded-full overflow-hidden bg-ice group-hover:-translate-y-1 transition duration-300"><ProductArt p={p} className="w-full h-full" fill /></span>
                <span className="text-[13px] text-ink/80">{c.label}</span>
              </Link>
            );
          })}
        </div>
      </Reveal>

      {/* 제품 배너 1: 사진 | 파우더 블루 텍스트 */}
      <Reveal as="section" className="mt-24 grid md:grid-cols-2 bg-[#a9c9d6]">
        <div className="aspect-square md:aspect-auto md:min-h-[560px] relative overflow-hidden bg-[#e5eae3]"><Img src="../products/verde-serum.jpg" className="hover:scale-[1.03] transition-transform duration-[1.6s]" /></div>
        <div className="flex flex-col items-center justify-center text-center px-8 py-16">
          <p className="text-[13px] font-semibold tracking-[.08em]">그린티 라인</p>
          <h2 className="mt-3 text-[28px] md:text-[34px] font-semibold tracking-[-0.02em]">하이드로 세럼</h2>
          <p className="mt-5 max-w-[420px] text-[14px] text-ink/70 leading-[1.9]">녹차 추출물과 히알루론산이 들어간 가벼운 세럼이에요. 끈적임 없이 스며들어 지성·복합성 피부에 잘 맞아요.</p>
          <Link href="/products/P1021/" className="mt-8 text-[14px] font-medium border-b border-ink pb-1">자세히 보기</Link>
        </div>
      </Reveal>

      {/* Ranking */}
      <Reveal as="section" className="mx-auto max-w-[1280px] px-5 md:px-10 mt-28">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div><p className="font-display italic text-[20px] text-sub">Weekly best</p><h2 className="mt-1 font-semibold tracking-[-0.02em] text-[28px] md:text-[32px]">이번 주 랭킹</h2></div>
          <Link href="/products/?c=best" className="text-[13px] text-sub hover:text-ink flex items-center gap-1">전체 보기 <ArrowRight size={14} /></Link>
        </div>
        <div className="mt-8 flex gap-7 overflow-x-auto no-scrollbar border-b border-line">
          {[{ id: "all", label: "전체" }, ...CATEGORIES].map((c) => (
            <button key={c.id} onClick={() => setTab(c.id)} className={`shrink-0 pb-3.5 text-[14px] border-b -mb-px transition ${tab === c.id ? "border-ink text-ink font-semibold" : "border-transparent text-sub hover:text-ink"}`}>{c.label}</button>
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
        <Reveal delay={150} className="relative min-h-[560px] overflow-hidden bg-[#e3e3e5]">
          <Img src="face-side.jpg" className="object-[50%_35%]" />
          <div className="absolute left-6 bottom-6 md:left-10 md:bottom-10">
            <button onClick={() => ask("건성 피부 루틴 추천해줘")} className={glass}>AI 루틴 추천 받기 <ArrowUpRight size={16} /></button>
          </div>
        </Reveal>
      </section>

      {/* 제품 배너 2: 텍스트 | 사진 */}
      <Reveal as="section" className="mt-32 grid md:grid-cols-2 bg-[#ece6dd]">
        <div className="order-2 md:order-1 flex flex-col items-center justify-center text-center px-8 py-16">
          <p className="text-[13px] font-semibold tracking-[.08em]">베이스</p>
          <h2 className="mt-3 text-[28px] md:text-[34px] font-semibold tracking-[-0.02em]">스킨핏 파운데이션</h2>
          <p className="mt-5 max-w-[420px] text-[14px] text-ink/70 leading-[1.9]">얇게 밀착되는 리퀴드 파운데이션이에요. 7가지 호수 중 내 피부톤에 맞는 걸 AI가 골라드려요.</p>
          <div className="mt-8 flex gap-6">
            <Link href="/products/P1104/" className="text-[14px] font-medium border-b border-ink pb-1">자세히 보기</Link>
            <button onClick={() => ask("웜톤인데 파운데이션 호수 추천해줘")} className="text-[14px] font-medium border-b border-ink pb-1">AI 호수 추천</button>
          </div>
        </div>
        <div className="order-1 md:order-2 aspect-square md:aspect-auto md:min-h-[560px] relative overflow-hidden"><Img src="../products/aura-foundation.jpg" className="hover:scale-[1.03] transition-transform duration-[1.6s]" /></div>
      </Reveal>

      {/* By skin */}
      <Reveal as="section" className="mx-auto max-w-[1280px] px-5 md:px-10 mt-32">
        <p className="font-display italic text-[20px] text-sub">Shop by skin</p>
        <h2 className="mt-1 font-semibold tracking-[-0.02em] text-[28px] md:text-[32px]">피부 타입별 추천</h2>
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 border-t border-l border-line">
          {SKINS.map((s) => (
            <Link key={s.id} href={`/products/?skin=${s.id}`} className="group border-r border-b border-line p-7 min-h-48 flex flex-col justify-between hover:bg-ice transition">
              <span className="flex justify-between items-start"><span className="font-semibold text-[20px]">{SKIN_KO[s.id]}</span>{member?.skinType === s.id && <span className="tag">내 피부</span>}</span>
              <span className="text-[13px] text-sub leading-[1.7] flex items-end justify-between gap-3">{s.note}<ArrowRight size={16} className="shrink-0 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition text-ink" /></span>
            </Link>
          ))}
        </div>
      </Reveal>

      {/* 인물 클로즈업 */}
      <Reveal as="section" className="mt-32 relative h-[70vh] min-h-[480px] overflow-hidden bg-white">
        <Img src="face-front.jpg" className="object-[50%_40%]" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[1280px] px-5 md:px-10 pb-10 flex flex-wrap gap-2.5">
          <button onClick={() => ask("퍼스널 컬러 찾아줘")} className={glass}>AI 퍼스널 컬러 진단</button>
          <Link href="/products/?g=makeup" className={glass}>메이크업 보기 <ArrowRight size={16} /></Link>
        </div>
      </Reveal>

      {/* New */}
      <Reveal as="section" className="mx-auto max-w-[1280px] px-5 md:px-10 mt-28">
        <p className="font-display italic text-[20px] text-sub">New in</p>
        <h2 className="mt-1 font-semibold tracking-[-0.02em] text-[28px] md:text-[32px]">새로 들어왔어요</h2>
        <div className="mt-10 flex gap-5 overflow-x-auto no-scrollbar snap-x">
          {newArrivals().map((p) => <div key={p.id} className="w-[46%] md:w-[19%] shrink-0 snap-start"><ProductCard p={p} /></div>)}
        </div>
      </Reveal>
    </>
  );
}

function Img({ src, className = "", eager }: { src: string; className?: string; eager?: boolean }) {
  return <img src={`${BASE}/hero/${src}`} alt="" loading={eager ? "eager" : "lazy"} className={`absolute inset-0 w-full h-full object-cover ${className}`} />; // eslint-disable-line @next/next/no-img-element
}

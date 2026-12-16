"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import ProductArt from "@/components/ProductImage";
import { useStore } from "@/components/Store";
import { Ribbon, Orbit, GlassOrb, Sparkle } from "@/components/Decor";
import { products, bestSellers, newArrivals, CATEGORIES, getProduct, SKIN_KO } from "@/lib/data";

const SKINS = [
  { id: "dry", note: "세안 후 당기고 각질이 올라와요", hue: "#f2c9a8" },
  { id: "oily", note: "오후만 되면 T존이 번들거려요", hue: "#9fd4c4" },
  { id: "combination", note: "T존은 번들, 볼은 건조해요", hue: "#b7bdf0" },
  { id: "sensitive", note: "쉽게 붉어지고 따가워요", hue: "#f0b3c2" },
];
const LAB = [
  { href: "/skin-test/", no: "01", t: "피부 진단", d: "7개 질문으로 피부 타입과 고민을 찾고, 딱 맞는 루틴을 골라드려요.", tag: "AI 비용 0원 · 규칙 기반" },
  { href: "/color-match/", no: "02", t: "퍼스널 컬러", d: "셀카 한 장으로 웜·쿨 톤을 읽고 립, 블러셔, 쿠션 컬러를 추천해요.", tag: "사진은 기기 밖으로 안 나가요" },
  { href: "#chat", no: "03", t: "뷰티 상담", d: "주문 조회는 바로, 루틴 고민은 전문 AI가. 질문 난이도에 맞는 AI가 답해요.", tag: "코드 → Haiku → Sonnet" },
];

export default function Home() {
  const { ask, member } = useStore();
  const [tab, setTab] = useState("all");
  const best = (tab === "all" ? bestSellers() : products.filter((p) => p.category === tab)).sort((a, b) => b.reviews - a.reviews).slice(0, 8);
  const hero = getProduct("P1021") ?? products[0];
  const hero2 = getProduct("P1059") ?? products[1];

  return (
    <>
      {/* Hero */}
      <section className="px-3 md:px-5 pt-3">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-white via-ice to-mist min-h-[620px] md:min-h-[680px]">
          <Ribbon className="absolute inset-0 w-full h-full" />
          <Orbit className="absolute left-1/2 top-[8%] -translate-x-1/2 w-[1100px] text-cobalt/30 spin-slow" />
          <GlassOrb className="absolute right-[9%] top-[14%] w-28 h-28 float" />
          <GlassOrb className="absolute left-[46%] bottom-[12%] w-14 h-14 float" hue="#a9b4e8" />
          <div className="relative mx-auto max-w-[1280px] px-6 md:px-10 pt-8 flex justify-between label text-ink/50">
            <span>Vol. 01 — Skin Lab</span><span className="hidden sm:inline">37.5665° N · Seoul</span><span>2026 Winter</span>
          </div>
          <div className="relative mx-auto max-w-[1280px] px-6 md:px-10 pt-16 md:pt-24 grid md:grid-cols-[1.15fr_1fr] gap-10 items-end">
            <div>
              <p className="eyebrow text-[15px] text-cobalt">Read your skin, find your gyeol.</p>
              <h1 className="mt-4 font-bold tracking-[-0.03em] text-[42px] md:text-[68px] leading-[1.2] tracking-[-0.04em]">피부의 결을 읽고,<br />맞는 것만 고르다.</h1>
              <p className="mt-6 text-[17px] text-ink/70 max-w-md leading-relaxed">1분 피부 진단과 셀카 퍼스널 컬러로 나에게 맞는 제품만 골라드려요. 고민이 생기면 AI 뷰티 상담에 물어보세요.</p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/skin-test/" className="h-[52px] px-7 rounded-full bg-cobalt text-white font-semibold flex items-center gap-2 hover:bg-cobalt-dark shadow-lg shadow-cobalt/25">1분 피부 진단 <ArrowRight size={18} /></Link>
                <Link href="/color-match/" className="h-[52px] px-7 rounded-full glass font-semibold flex items-center gap-2 hover:bg-white">퍼스널 컬러 찾기</Link>
              </div>
            </div>
            <div className="relative h-[300px] md:h-[420px] hidden sm:block">
              <Link href={`/products/${hero.id}/`} className="absolute right-[18%] top-0 w-[52%] rounded-[28px] overflow-hidden glass p-2 shadow-2xl shadow-cobalt/10 rotate-[-4deg] hover:rotate-0 transition">
                <ProductArt p={hero} className="w-full aspect-[4/5] rounded-[22px]" fill />
              </Link>
              <Link href={`/products/${hero2.id}/`} className="absolute right-0 bottom-0 w-[38%] rounded-[24px] overflow-hidden glass p-2 shadow-xl rotate-[6deg] hover:rotate-0 transition">
                <ProductArt p={hero2} className="w-full aspect-square rounded-[18px]" fill />
              </Link>
              <div className="absolute left-0 bottom-6 glass rounded-2xl px-4 py-3 text-sm flex items-center gap-3 shadow-lg">
                <Sparkle className="w-4 h-4 text-cobalt" />
                <span><b>건성 · 민감성</b> 맞춤 루틴<br /><span className="text-sub text-xs">AI 추천 4단계 준비됐어요</span></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-[1280px] px-4 md:px-8 mt-14">
        <div className="flex gap-5 md:gap-0 overflow-x-auto no-scrollbar md:justify-between">
          {CATEGORIES.map((c) => {
            const p = products.find((x) => x.category === c.id)!;
            return (
              <Link key={c.id} href={`/products/?c=${c.id}`} className="shrink-0 flex flex-col items-center gap-2.5 group">
                <span className="h-[76px] w-[76px] rounded-full overflow-hidden ring-1 ring-line group-hover:ring-cobalt transition"><ProductArt p={p} className="w-full h-full" fill /></span>
                <span className="text-[13px] font-medium">{c.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* AI Beauty Lab */}
      <section className="px-3 md:px-5 mt-20">
        <div className="relative overflow-hidden rounded-[32px] bg-night text-white px-6 md:px-14 py-16 md:py-20">
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-cobalt/30 blur-[120px]" />
          <Orbit className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[1300px] text-white/25" />
          <div className="relative mx-auto max-w-[1180px]">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="label text-white/50">AI Beauty Lab</p>
                <h2 className="mt-4 font-bold tracking-[-0.03em] text-[34px] md:text-[48px] leading-[1.2]">내 피부를 아는 가장 쉬운 방법</h2>
              </div>
              <p className="max-w-sm text-white/60 text-[15px] leading-relaxed">답이 정해진 건 바로, 판단이 필요한 건 똑똑한 AI가. 질문마다 알맞은 방식으로 답해서 빠르고 합리적이에요.</p>
            </div>
            <div className="mt-12 grid md:grid-cols-3 gap-4">
              {LAB.map((l) => {
                const inner = (
                  <>
                    <div className="flex justify-between items-start"><span className="font-display italic text-[44px] leading-none text-white/90">{l.no}</span><ArrowUpRight className="text-white/50 group-hover:text-white group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition" /></div>
                    <h3 className="mt-10 text-[24px] font-semibold">{l.t}</h3>
                    <p className="mt-3 text-white/60 text-[15px] leading-relaxed">{l.d}</p>
                    <p className="mt-auto pt-8 text-[12px] text-aqua">{l.tag}</p>
                  </>
                );
                const cls = "group text-left rounded-[24px] border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] backdrop-blur p-7 flex flex-col min-h-[300px] transition";
                return l.href === "#chat"
                  ? <button key={l.no} onClick={() => ask("건성 피부 루틴 추천해줘")} className={cls}>{inner}</button>
                  : <Link key={l.no} href={l.href} className={cls}>{inner}</Link>;
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Ranking */}
      <section className="mx-auto max-w-[1280px] px-4 md:px-8 mt-24">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div><p className="eyebrow text-cobalt text-[15px]">Weekly best</p><h2 className="mt-1 font-bold tracking-[-0.03em] text-[32px] md:text-[40px]">이번 주 랭킹</h2></div>
          <Link href="/products/?c=best" className="text-sm text-sub hover:text-ink flex items-center gap-1">전체 보기 <ArrowRight size={15} /></Link>
        </div>
        <div className="mt-6 flex gap-2 overflow-x-auto no-scrollbar">
          {[{ id: "all", label: "전체" }, ...CATEGORIES].map((c) => (
            <button key={c.id} onClick={() => setTab(c.id)} className={`shrink-0 h-10 px-4 rounded-full text-sm border transition ${tab === c.id ? "bg-ink text-white border-ink" : "border-line hover:border-ink"}`}>{c.label}</button>
          ))}
        </div>
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10">
          {best.map((p, i) => <ProductCard key={p.id} p={p} rank={i + 1} />)}
        </div>
      </section>

      {/* By skin */}
      <section className="mx-auto max-w-[1280px] px-4 md:px-8 mt-24">
        <p className="eyebrow text-cobalt text-[15px]">Shop by skin</p>
        <h2 className="mt-1 font-bold tracking-[-0.03em] text-[32px] md:text-[40px]">피부 타입별 추천</h2>
        {member && <p className="text-sub mt-2">{member.name}님은 {SKIN_KO[member.skinType]} 피부예요. 맞는 카드를 표시해 뒀어요.</p>}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          {SKINS.map((s) => (
            <Link key={s.id} href={`/products/?skin=${s.id}`}
              className={`relative overflow-hidden rounded-[24px] bg-ice p-6 min-h-52 flex flex-col justify-between hover:-translate-y-1 transition ${member?.skinType === s.id ? "ring-2 ring-cobalt" : ""}`}>
              <GlassOrb className="absolute -right-6 -top-6 w-32 h-32" hue={s.hue} />
              <span className="relative font-bold tracking-[-0.03em] text-[26px]">{SKIN_KO[s.id]}</span>
              <span className="relative text-[14px] text-sub leading-snug">{s.note}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Story band */}
      <section className="px-3 md:px-5 mt-24">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-cobalt via-[#2f5ee8] to-[#5fb4d6] text-white px-6 md:px-14 py-16 md:py-24">
          <Ribbon className="absolute inset-0 w-full h-full opacity-40 mix-blend-screen" />
          <GlassOrb className="absolute right-[10%] top-1/2 -translate-y-1/2 w-40 h-40 md:w-64 md:h-64 float" hue="#bfe3f0" />
          <div className="relative max-w-xl">
            <p className="eyebrow text-[15px] text-white/80">Less, but right.</p>
            <p className="mt-4 font-bold tracking-[-0.03em] text-[30px] md:text-[44px] leading-[1.3]">많이 바르는 것보다<br />맞게 바르는 것.</p>
            <p className="mt-6 text-white/75 leading-relaxed">gyeol은 피부 타입, 고민, 톤을 기준으로 상품을 골라요. 진단 결과는 쇼핑하는 내내 상품마다 &quot;나에게 맞는지&quot;로 보여드려요.</p>
          </div>
        </div>
      </section>

      {/* New */}
      <section className="mx-auto max-w-[1280px] px-4 md:px-8 mt-24">
        <p className="eyebrow text-cobalt text-[15px]">New in</p>
        <h2 className="mt-1 font-bold tracking-[-0.03em] text-[32px] md:text-[40px]">새로 들어왔어요</h2>
        <div className="mt-8 flex gap-4 overflow-x-auto no-scrollbar snap-x">
          {newArrivals().map((p) => <div key={p.id} className="w-[46%] md:w-[19%] shrink-0 snap-start"><ProductCard p={p} /></div>)}
        </div>
      </section>
    </>
  );
}

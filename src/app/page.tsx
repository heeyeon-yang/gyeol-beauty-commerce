"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Sparkles, Palette, Droplets, MessageCircle } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import ProductArt from "@/components/ProductArt";
import { useStore } from "@/components/Store";
import { products, bestSellers, newArrivals, CATEGORIES, getProduct } from "@/lib/data";

const HERO = ["P1021", "P1059", "P1033"];
const SKINS = [
  { id: "dry", label: "Dry", note: "Tight after cleansing", c: "#fde7d8" },
  { id: "oily", label: "Oily", note: "Shiny by noon", c: "#e3efe6" },
  { id: "combination", label: "Combination", note: "Oily T-zone, dry cheeks", c: "#eee7f7" },
  { id: "sensitive", label: "Sensitive", note: "Redness, stinging", c: "#fbe1e6" },
];

export default function Home() {
  const { ask, member } = useStore();
  const [tab, setTab] = useState("all");
  const best = (tab === "all" ? bestSellers() : products.filter((p) => p.category === tab)).sort((a, b) => b.reviews - a.reviews).slice(0, 8);
  const hero = HERO.map((id) => getProduct(id)).filter(Boolean);
  const heroItems = hero.length === 3 ? hero : bestSellers().slice(0, 3);
  return (
    <>
      {/* Hero */}
      <section className="bg-blush">
        <div className="mx-auto max-w-[1240px] px-4 md:px-6 py-12 md:py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose bg-white rounded-full px-3 py-1"><Sparkles size={14} />AI Beauty Lab</p>
            <h1 className="mt-5 text-[40px] md:text-[56px] font-extrabold leading-[1.05] tracking-[-0.03em]">Korean skincare,<br />matched to <span className="text-rose">your</span> skin.</h1>
            <p className="mt-5 text-[17px] text-sub max-w-md leading-relaxed">Take a 1-minute skin test or upload a selfie to find your shade. We pick the routine, you just glow.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/skin-test/" className="h-12 px-6 rounded-full bg-ink text-white font-semibold flex items-center gap-2 hover:bg-rose">Start skin test <ArrowRight size={18} /></Link>
              <Link href="/color-match/" className="h-12 px-6 rounded-full bg-white border border-line font-semibold flex items-center gap-2 hover:border-ink">Find my shade</Link>
            </div>
          </div>
          <div className="relative h-[340px] md:h-[440px]">
            {heroItems.map((p, i) => (
              <Link key={p!.id} href={`/products/${p!.id}/`}
                className={`absolute rounded-[28px] overflow-hidden shadow-xl transition-transform hover:-translate-y-2 ${["left-0 top-8 w-[46%] rotate-[-5deg]", "left-[28%] top-0 w-[48%] z-10", "right-0 top-16 w-[44%] rotate-[6deg]"][i]}`}>
                <ProductArt p={p!} fill className="w-full aspect-[4/5]" />
              </Link>
            ))}
            <div className="absolute bottom-0 left-[8%] z-20 bg-white rounded-2xl shadow-lg px-4 py-3 text-sm flex items-center gap-3">
              <span className="h-9 w-9 rounded-full bg-rose/10 text-rose grid place-items-center"><Droplets size={18} /></span>
              <span><b>Dry + Sensitive</b><br /><span className="text-sub">4-step routine ready</span></span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-[1240px] px-4 md:px-6 mt-12">
        <div className="flex gap-5 md:gap-8 overflow-x-auto no-scrollbar pb-2 md:justify-between">
          {CATEGORIES.map((c) => {
            const p = products.find((x) => x.category === c.id)!;
            return (
              <Link key={c.id} href={`/products/?c=${c.id}`} className="shrink-0 flex flex-col items-center gap-2 group">
                <span className="h-20 w-20 rounded-full overflow-hidden ring-1 ring-line group-hover:ring-rose transition"><ProductArt p={p} className="w-full h-full" /></span>
                <span className="text-[13px] font-semibold">{c.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* AI Lab */}
      <section className="mx-auto max-w-[1240px] px-4 md:px-6 mt-16 grid md:grid-cols-3 gap-4">
        <Link href="/skin-test/" className="rounded-3xl bg-sage p-7 flex flex-col min-h-56 group">
          <Droplets className="text-emerald-700" /><h3 className="mt-4 text-2xl font-extrabold tracking-tight">Skin Test</h3>
          <p className="mt-2 text-sub">7 quick questions. Get your skin type and a routine that fits.</p>
          <span className="mt-auto pt-6 font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">Take the test <ArrowRight size={16} /></span>
        </Link>
        <Link href="/color-match/" className="rounded-3xl bg-[#f8e3d6] p-7 flex flex-col min-h-56 group">
          <Palette className="text-[#b5553a]" /><h3 className="mt-4 text-2xl font-extrabold tracking-tight">Color Match</h3>
          <p className="mt-2 text-sub">Upload a selfie. We read your undertone and pick lip, cheek and base shades.</p>
          <span className="mt-auto pt-6 font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">Find my shade <ArrowRight size={16} /></span>
        </Link>
        <button onClick={() => ask("Recommend a routine for my skin")} className="text-left rounded-3xl bg-ink text-white p-7 flex flex-col min-h-56 group">
          <MessageCircle className="text-rose" /><h3 className="mt-4 text-2xl font-extrabold tracking-tight">Beauty Chat</h3>
          <p className="mt-2 text-white/70">Orders, stock, routines. Simple questions are answered instantly, the tricky ones go to our AI stylist.</p>
          <span className="mt-auto pt-6 font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">Ask anything <ArrowRight size={16} /></span>
        </button>
      </section>

      {/* Best */}
      <section className="mx-auto max-w-[1240px] px-4 md:px-6 mt-20">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <h2 className="text-[30px] font-extrabold tracking-tight">Best sellers this week</h2>
          <Link href="/products/?c=best" className="text-sm font-semibold text-sub hover:text-ink">See all</Link>
        </div>
        <div className="mt-5 flex gap-2 overflow-x-auto no-scrollbar">
          {[{ id: "all", label: "All" }, ...CATEGORIES].map((c) => (
            <button key={c.id} onClick={() => setTab(c.id)} className={`shrink-0 h-10 px-4 rounded-full text-sm font-semibold border ${tab === c.id ? "bg-ink text-white border-ink" : "border-line hover:border-ink"}`}>{c.label}</button>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-8">
          {best.map((p, i) => <ProductCard key={p.id} p={p} rank={i + 1} />)}
        </div>
      </section>

      {/* Shop by skin */}
      <section className="mx-auto max-w-[1240px] px-4 md:px-6 mt-20">
        <h2 className="text-[30px] font-extrabold tracking-tight">Shop by skin type</h2>
        {member && <p className="text-sub mt-1">You&apos;re {member.skinType}, {member.name.split(" ")[0]}. We highlighted yours.</p>}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {SKINS.map((s) => (
            <Link key={s.id} href={`/products/?skin=${s.id}`} style={{ background: s.c }}
              className={`rounded-3xl p-6 min-h-40 flex flex-col justify-between hover:-translate-y-1 transition ${member?.skinType === s.id ? "ring-2 ring-ink" : ""}`}>
              <span className="text-xl font-extrabold">{s.label}</span><span className="text-sm text-sub">{s.note}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* New */}
      <section className="mx-auto max-w-[1240px] px-4 md:px-6 mt-20">
        <h2 className="text-[30px] font-extrabold tracking-tight">Just landed from Seoul</h2>
        <div className="mt-6 flex gap-4 overflow-x-auto no-scrollbar snap-x">
          {newArrivals().map((p) => <div key={p.id} className="w-[46%] md:w-[19%] shrink-0 snap-start"><ProductCard p={p} /></div>)}
        </div>
      </section>
    </>
  );
}

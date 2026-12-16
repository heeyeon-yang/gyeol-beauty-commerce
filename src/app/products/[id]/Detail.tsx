"use client";
import Link from "next/link";
import { Star, Truck, RotateCcw, Check } from "lucide-react";
import ProductArt from "@/components/ProductImage";
import ProductCard from "@/components/ProductCard";
import { Sparkle } from "@/components/Decor";
import { useStore } from "@/components/Store";
import { products, getProduct, salePrice, won, catLabel, SKIN_KO, CONCERN_KO, TONE_KO } from "@/lib/data";

const REVIEWS = [
  ["드디어 안 따가운 제품", "3주째 쓰는 중인데 붉은기가 확실히 덜해요. 선크림 밑에 발라도 밀리지 않아요."],
  ["재구매 확정", "제형이 가볍고 흡수가 빨라요. 벌써 두 번째 구매예요."],
  ["좋은데 용량이 아쉬워요", "사용감은 정말 좋은데 가격 대비 용량이 조금 작게 느껴져요."],
];

export default function Detail({ id }: { id: string }) {
  const p = getProduct(id)!;
  const { add, ask, member } = useStore();
  const shades = p.line ? products.filter((x) => x.line === p.line) : [];
  const fitsSkin = member ? p.skinTypes.includes(member.skinType) : false;
  const fitsTone = member && p.tone ? p.tone === member.tone || p.tone === "neutral" : false;
  const related = products.filter((x) => x.category === p.category && x.id !== p.id && x.line !== p.line).slice(0, 4);
  return (
    <div className="mx-auto max-w-[1280px] px-4 md:px-8 pt-8">
      <p className="text-sm text-sub"><Link href="/">홈</Link> / <Link href={`/products/?c=${p.category}`}>{catLabel(p.category)}</Link></p>
      <div className="mt-5 grid md:grid-cols-2 gap-10 md:gap-16">
        <div className="rounded-[32px] overflow-hidden bg-ice"><ProductArt p={p} className="w-full aspect-square" fill /></div>
        <div className="md:pt-4">
          <p className="text-sub">{p.brand}</p>
          <h1 className="mt-1 font-bold tracking-[-0.03em] text-[30px] md:text-[38px] leading-tight">{p.name}</h1>
          <p className="mt-3 flex items-center gap-1 text-sm"><Star size={15} className="fill-ink" /><b>{p.rating}</b><span className="text-sub">· 리뷰 {p.reviews.toLocaleString()} · {p.size}</span></p>
          <p className="mt-6 flex items-baseline gap-2">
            {p.salePercent > 0 && <span className="text-cobalt text-2xl font-bold">{p.salePercent}%</span>}
            <span className="text-3xl font-bold">{won(salePrice(p))}</span>
            {p.salePercent > 0 && <span className="text-sub line-through">{won(p.price)}</span>}
          </p>
          {member && p.group === "skincare" && (
            <p className={`mt-6 rounded-2xl px-4 py-3.5 text-sm flex items-center gap-2 ${fitsSkin ? "bg-mist" : "bg-ice"}`}>
              <Sparkle className="w-3.5 h-3.5 text-cobalt" />{fitsSkin ? <><b>{SKIN_KO[member.skinType]}</b> 피부인 {member.name}님께 잘 맞아요</> : <>{SKIN_KO[member.skinType]} 피부용은 아니에요. 피부 진단으로 더 맞는 제품을 찾아보세요.</>}
            </p>
          )}
          {member && p.tone && (
            <p className={`mt-6 rounded-2xl px-4 py-3.5 text-sm flex items-center gap-2 ${fitsTone ? "bg-mist" : "bg-ice"}`}>
              <Sparkle className="w-3.5 h-3.5 text-cobalt" />{fitsTone ? <><b>{TONE_KO[member.tone]}</b>인 {member.name}님께 잘 어울려요</> : <>{TONE_KO[p.tone]}용 컬러예요. {member.name}님은 {TONE_KO[member.tone]}이에요.</>}
            </p>
          )}
          {shades.length > 0 && (
            <div className="mt-7">
              <p className="text-sm font-semibold">컬러: {p.shade}</p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {shades.map((s) => (
                  <Link key={s.id} href={`/products/${s.id}/`} title={s.shade} style={{ background: s.hex }}
                    className={`h-10 w-10 rounded-full ring-offset-2 ${s.id === p.id ? "ring-2 ring-ink" : "hover:ring-2 hover:ring-line"}`} />
                ))}
              </div>
            </div>
          )}
          {p.group === "skincare" && (
            <div className="mt-7 flex flex-wrap gap-2">
              {p.skinTypes.map((t) => <span key={t} className="text-xs bg-ice rounded-full px-3 py-1.5">{SKIN_KO[t]}</span>)}
              {p.concerns.map((t) => <span key={t} className="text-xs bg-mist rounded-full px-3 py-1.5">#{CONCERN_KO[t]}</span>)}
            </div>
          )}
          <div className="mt-9 flex gap-3">
            <button disabled={!p.stock} onClick={() => add(p.id)} className="flex-1 h-14 rounded-full bg-ink text-white font-semibold hover:bg-cobalt disabled:bg-line disabled:text-sub transition">{p.stock ? "장바구니 담기" : "품절"}</button>
            <button onClick={() => ask(`${p.name} 내 피부에 괜찮을까? 비슷한 제품이랑 비교해줘`)} className="h-14 px-6 rounded-full border border-line font-semibold hover:border-ink flex items-center gap-1.5"><Sparkle className="w-3 h-3 text-cobalt" />AI에게 묻기</button>
          </div>
          <ul className="mt-9 space-y-3 text-sm text-sub border-t border-line pt-6">
            <li className="flex gap-2"><Truck size={18} />3만 원 이상 무료배송 · 오후 2시 전 주문 시 당일 출고</li>
            <li className="flex gap-2"><RotateCcw size={18} />미개봉 30일 이내 반품 가능</li>
            <li className="flex gap-2"><Check size={18} />{p.stock ? `재고 ${p.stock}개` : "재입고 예정"}</li>
          </ul>
        </div>
      </div>
      <section className="mt-20">
        <h2 className="font-bold tracking-[-0.03em] text-[28px]">리뷰</h2>
        <div className="mt-5 grid md:grid-cols-3 gap-4">
          {REVIEWS.map(([t, b], i) => (
            <div key={i} className="rounded-[22px] bg-ice p-6"><p className="flex gap-0.5">{[...Array(5 - (i === 2 ? 1 : 0))].map((_, k) => <Star key={k} size={14} className="fill-ink" />)}</p><p className="mt-3 font-semibold">{t}</p><p className="mt-1.5 text-sm text-sub leading-relaxed">{b}</p></div>
          ))}
        </div>
        <p className="mt-2 text-xs text-sub">데모용 예시 리뷰예요</p>
      </section>
      {related.length > 0 && (
        <section className="mt-20"><h2 className="font-bold tracking-[-0.03em] text-[28px]">함께 보면 좋은 제품</h2>
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div></section>
      )}
    </div>
  );
}

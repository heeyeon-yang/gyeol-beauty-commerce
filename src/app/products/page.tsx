"use client";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/components/Store";
import { products, CATEGORIES, salePrice, getProduct, won, SKIN_KO } from "@/lib/data";

const SORTS = { popular: "인기순", rating: "평점순", low: "낮은 가격순", high: "높은 가격순" } as const;
const SKINS = ["dry", "oily", "combination", "sensitive", "normal"];

function List() {
  const sp = useSearchParams();
  const { cart } = useStore();
  const c = sp.get("c"), g = sp.get("g"), q = sp.get("q")?.toLowerCase() ?? "";
  const [skin, setSkin] = useState<string | null>(sp.get("skin"));
  const [sort, setSort] = useState<keyof typeof SORTS>("popular");

  const list = useMemo(() => {
    let l = products;
    if (c === "cart") l = Object.keys(cart).map((id) => getProduct(id)!).filter(Boolean);
    else if (c === "best") l = l.filter((p) => p.tags.includes("best"));
    else if (c === "sale") l = l.filter((p) => p.salePercent > 0);
    else if (c) l = l.filter((p) => p.category === c);
    if (g) l = l.filter((p) => p.group === g);
    if (q) l = l.filter((p) => `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q));
    if (skin) l = l.filter((p) => p.skinTypes.includes(skin));
    const s = [...l];
    if (sort === "popular") s.sort((a, b) => b.reviews - a.reviews);
    if (sort === "rating") s.sort((a, b) => b.rating - a.rating);
    if (sort === "low") s.sort((a, b) => salePrice(a) - salePrice(b));
    if (sort === "high") s.sort((a, b) => salePrice(b) - salePrice(a));
    return s;
  }, [c, g, q, skin, sort, cart]);

  const title = c === "cart" ? "장바구니" : c === "best" ? "랭킹" : c === "sale" ? "특가" : q ? `“${q}” 검색 결과` : CATEGORIES.find((x) => x.id === c)?.label ?? (g === "makeup" ? "메이크업" : g === "skincare" ? "스킨케어" : "전체 상품");
  const total = c === "cart" ? Object.entries(cart).reduce((a, [id, n]) => a + salePrice(getProduct(id)!) * n, 0) : 0;
  const cats = CATEGORIES.filter((x) => !g || x.group === g);

  return (
    <div className="mx-auto max-w-[1280px] px-4 md:px-8 pt-12">
      <p className="eyebrow text-cobalt text-[15px]">Shop</p>
      <h1 className="mt-1 font-bold tracking-[-0.03em] text-[36px] md:text-[44px]">{title}</h1>
      {c === "cart" && <p className="mt-2 text-sub">{list.length}개 상품 · 합계 <b className="text-ink">{won(total)}</b> · 결제는 데모 범위에 없어요</p>}
      {c !== "cart" && (
        <>
          <div className="mt-6 flex gap-2 overflow-x-auto no-scrollbar">
            <Link href={g ? `/products/?g=${g}` : "/products/"} className={`shrink-0 h-10 px-4 grid place-items-center rounded-full text-sm border ${!c ? "bg-ink text-white border-ink" : "border-line"}`}>전체</Link>
            {cats.map((x) => <Link key={x.id} href={`/products/?c=${x.id}`} className={`shrink-0 h-10 px-4 grid place-items-center rounded-full text-sm border ${c === x.id ? "bg-ink text-white border-ink" : "border-line hover:border-ink"}`}>{x.label}</Link>)}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 border-y border-line py-3">
            <span className="text-sm text-sub mr-1">피부 타입</span>
            {SKINS.map((s) => <button key={s} onClick={() => setSkin(skin === s ? null : s)} className={`h-9 px-3.5 rounded-full text-sm border ${skin === s ? "bg-cobalt text-white border-cobalt" : "border-line"}`}>{SKIN_KO[s]}</button>)}
            <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} className="ml-auto h-9 rounded-full border border-line px-3 text-sm bg-white">
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <p className="mt-4 text-sm text-sub">{list.length}개 상품</p>
        </>
      )}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      {list.length === 0 && <p className="py-20 text-center text-sub">아직 담긴 상품이 없어요.</p>}
    </div>
  );
}
export default function Page() { return <Suspense><List /></Suspense>; }

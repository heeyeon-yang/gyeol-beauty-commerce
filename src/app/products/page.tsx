"use client";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/components/Store";
import { products, CATEGORIES, salePrice, getProduct, usd } from "@/lib/data";

const SORTS = { popular: "Most popular", rating: "Top rated", low: "Price: low to high", high: "Price: high to low" } as const;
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

  const title = c === "cart" ? "Your bag" : c === "best" ? "Best sellers" : c === "sale" ? "Sale" : q ? `“${q}”` : CATEGORIES.find((x) => x.id === c)?.label ?? (g === "makeup" ? "Makeup" : g === "skincare" ? "Skincare" : "All products");
  const total = c === "cart" ? Object.entries(cart).reduce((a, [id, n]) => a + salePrice(getProduct(id)!) * n, 0) : 0;
  const cats = CATEGORIES.filter((x) => !g || x.group === g);

  return (
    <div className="mx-auto max-w-[1240px] px-4 md:px-6 pt-10">
      <h1 className="text-[34px] font-extrabold tracking-tight">{title}</h1>
      {c === "cart" && <p className="mt-2 text-sub">{list.length} items · subtotal <b className="text-ink">{usd(total)}</b> · checkout is not part of this demo</p>}
      {c !== "cart" && (
        <>
          <div className="mt-6 flex gap-2 overflow-x-auto no-scrollbar">
            <Link href={g ? `/products/?g=${g}` : "/products/"} className={`shrink-0 h-10 px-4 grid place-items-center rounded-full text-sm font-semibold border ${!c ? "bg-ink text-white border-ink" : "border-line"}`}>All</Link>
            {cats.map((x) => <Link key={x.id} href={`/products/?c=${x.id}`} className={`shrink-0 h-10 px-4 grid place-items-center rounded-full text-sm font-semibold border ${c === x.id ? "bg-ink text-white border-ink" : "border-line hover:border-ink"}`}>{x.label}</Link>)}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 border-y border-line py-3">
            <span className="text-sm text-sub mr-1">Skin type</span>
            {SKINS.map((s) => <button key={s} onClick={() => setSkin(skin === s ? null : s)} className={`h-9 px-3 rounded-full text-sm capitalize border ${skin === s ? "bg-rose text-white border-rose" : "border-line"}`}>{s}</button>)}
            <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} className="ml-auto h-9 rounded-full border border-line px-3 text-sm bg-white">
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <p className="mt-4 text-sm text-sub">{list.length} products</p>
        </>
      )}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      {list.length === 0 && <p className="py-20 text-center text-sub">Nothing here yet.</p>}
    </div>
  );
}
export default function Page() { return <Suspense><List /></Suspense>; }

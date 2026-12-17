"use client";
import Link from "next/link";
import { useState } from "react";
import { Star, ShoppingBag, Check } from "lucide-react";
import ProductArt from "./ProductImage";
import Spot from "./Spot";
import { PRODUCT_HOVER } from "@/data/images";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
import { useStore } from "./Store";
import { salePrice, won, SKIN_KO, type Product } from "@/lib/data";

export default function ProductCard({ p, rank }: { p: Product; rank?: number }) {
  const { add } = useStore();
  const [added, setAdded] = useState(false);
  const put = (e: React.MouseEvent) => { e.preventDefault(); add(p.id); setAdded(true); setTimeout(() => setAdded(false), 1800); };
  const tags = p.group === "skincare" ? p.skinTypes.slice(0, 2).map((s) => SKIN_KO[s]) : [];
  return (
    <div className="group">
      <Spot><Link href={`/products/${p.id}/`} className="block relative rounded-lg overflow-hidden bg-ice">
        <ProductArt p={p} className="w-full aspect-[4/5] transition-transform duration-700 group-hover:scale-[1.04]" fill />
        {PRODUCT_HOVER[p.id] && <img src={`${BASE}/products/${PRODUCT_HOVER[p.id]}`} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-700" />} {/* eslint-disable-line @next/next/no-img-element */}
        {rank && <span className="absolute top-3 left-3 font-display italic text-[28px] leading-none text-ink/80">{String(rank).padStart(2, "0")}</span>}
        <div className="absolute top-3 right-3 flex flex-col gap-1 items-end">
          {p.isNew && <span className="glass text-[11px] font-semibold px-2.5 py-1 rounded-full">NEW</span>}
        </div>
        {p.stock === 0 && <div className="absolute inset-0 z-[4] bg-black/45 grid place-items-center"><span className="text-white text-[17px] font-semibold tracking-[.08em]">품절</span></div>}
        {tags.length > 0 && <div className="absolute z-[2] left-3 bottom-3 flex gap-1.5 transition-opacity duration-300 group-hover:opacity-0">{tags.map((t) => <span key={t} className="glass-btn h-7 px-2.5 rounded-full text-[12.5px] font-medium inline-flex items-center">{t}</span>)}</div>}
        {p.stock > 0 && (
          <button onClick={put} aria-label="장바구니 담기"
            className={`absolute z-[3] inset-x-3 bottom-3 h-11 rounded-full inline-flex items-center justify-center gap-2 text-[14px] font-semibold transition-all duration-300 ${added ? "bg-ink text-white opacity-100 translate-y-0" : "glass-btn text-ink opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 hover:!bg-white"}`}>
            {added ? <><Check size={16} /> 장바구니에 담았어요</> : <><ShoppingBag size={16} /> 장바구니 담기</>}
          </button>
        )}
      </Link></Spot>
      <div className="pt-3.5 px-0.5">
        <p className="text-[13.5px] text-sub tracking-[.02em]">{p.brand}</p>
        <Link href={`/products/${p.id}/`} className="text-[16px] leading-snug line-clamp-2 mt-1 hover:underline">{p.name}</Link>
        <p className="mt-2 flex items-baseline gap-1.5 text-[17px]">
          {p.salePercent > 0 && <span className="text-cobalt font-bold">{p.salePercent}%</span>}
          <span className="font-bold">{won(salePrice(p))}</span>
          {p.salePercent > 0 && <span className="text-sub text-[13px] line-through">{won(p.price)}</span>}
        </p>
        <p className="mt-1.5 flex items-center gap-2 text-[13px] text-sub">
          <span className="flex items-center gap-0.5"><Star size={12} className="fill-ink text-ink" />{p.rating} ({p.reviews.toLocaleString()})</span>
        </p>
      </div>
    </div>
  );
}

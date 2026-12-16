"use client";
import Link from "next/link";
import { Star, Plus } from "lucide-react";
import ProductArt from "./ProductImage";
import Spot from "./Spot";
import { PRODUCT_HOVER } from "@/data/images";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
import { useStore } from "./Store";
import { salePrice, won, SKIN_KO, type Product } from "@/lib/data";

export default function ProductCard({ p, rank }: { p: Product; rank?: number }) {
  const { add } = useStore();
  return (
    <div className="group">
      <Spot><Link href={`/products/${p.id}/`} className="block relative rounded-lg overflow-hidden bg-ice">
        <ProductArt p={p} className="w-full aspect-[4/5] transition-transform duration-700 group-hover:scale-[1.04]" fill />
        {PRODUCT_HOVER[p.id] && <img src={`${BASE}/products/${PRODUCT_HOVER[p.id]}`} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-700" />} {/* eslint-disable-line @next/next/no-img-element */}
        {rank && <span className="absolute top-3 left-3 font-display italic text-[28px] leading-none text-ink/80">{String(rank).padStart(2, "0")}</span>}
        <div className="absolute top-3 right-3 flex flex-col gap-1 items-end">
          {p.isNew && <span className="glass text-[11px] font-semibold px-2.5 py-1 rounded-full">NEW</span>}
          {p.stock === 0 && <span className="bg-ink/80 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">품절</span>}
        </div>
        {p.stock > 0 && (
          <button onClick={(e) => { e.preventDefault(); add(p.id); }} aria-label="장바구니 담기"
            className="absolute z-[2] bottom-3 right-3 h-10 w-10 rounded-full glass grid place-items-center opacity-0 group-hover:opacity-100 transition hover:bg-cobalt hover:text-white">
            <Plus size={18} />
          </button>
        )}
      </Link></Spot>
      <div className="pt-3.5 px-0.5">
        <p className="text-[12px] text-sub">{p.brand}</p>
        <Link href={`/products/${p.id}/`} className="text-[14.5px] leading-snug line-clamp-2 mt-0.5 hover:underline">{p.name}</Link>
        <p className="mt-1.5 flex items-baseline gap-1.5">
          {p.salePercent > 0 && <span className="text-cobalt font-bold">{p.salePercent}%</span>}
          <span className="font-bold">{won(salePrice(p))}</span>
          {p.salePercent > 0 && <span className="text-sub text-xs line-through">{won(p.price)}</span>}
        </p>
        <p className="mt-1.5 flex items-center gap-2 text-[11.5px] text-sub">
          <span className="flex items-center gap-0.5"><Star size={11} className="fill-ink text-ink" />{p.rating} ({p.reviews.toLocaleString()})</span>
          {p.group === "skincare" && <span className="truncate">{p.skinTypes.slice(0, 2).map((s) => SKIN_KO[s]).join("·")}</span>}
        </p>
      </div>
    </div>
  );
}

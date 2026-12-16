"use client";
import Link from "next/link";
import { Star, Plus } from "lucide-react";
import ProductArt from "./ProductArt";
import { useStore } from "./Store";
import { salePrice, usd, type Product } from "@/lib/data";

export default function ProductCard({ p, rank }: { p: Product; rank?: number }) {
  const { add } = useStore();
  return (
    <div className="group">
      <Link href={`/products/${p.id}/`} className="block relative rounded-2xl overflow-hidden">
        <ProductArt p={p} className="w-full aspect-square transition-transform duration-500 group-hover:scale-105" />
        {rank && <span className="absolute top-0 left-0 bg-ink text-white text-sm font-bold w-8 h-8 grid place-items-center rounded-br-xl">{rank}</span>}
        <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
          {p.isNew && <span className="bg-white text-[11px] font-bold px-2 py-0.5 rounded-full">NEW</span>}
          {p.stock === 0 && <span className="bg-ink/80 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">Sold out</span>}
        </div>
        {p.stock > 0 && (
          <button onClick={(e) => { e.preventDefault(); add(p.id); }} aria-label="Add to bag"
            className="absolute bottom-2 right-2 h-10 w-10 rounded-full bg-white shadow grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose hover:text-white">
            <Plus size={18} />
          </button>
        )}
      </Link>
      <div className="pt-3">
        <p className="text-[13px] font-bold">{p.brand}</p>
        <Link href={`/products/${p.id}/`} className="text-[14px] leading-snug line-clamp-2 mt-0.5 hover:underline">{p.name}</Link>
        <p className="mt-1.5 flex items-baseline gap-1.5">
          {p.salePercent > 0 && <span className="text-rose font-bold">{p.salePercent}%</span>}
          <span className="font-bold">{usd(salePrice(p))}</span>
          {p.salePercent > 0 && <span className="text-sub text-xs line-through">{usd(p.price)}</span>}
        </p>
        <p className="mt-1 flex items-center gap-1 text-xs text-sub"><Star size={12} className="fill-ink text-ink" />{p.rating} ({p.reviews.toLocaleString()})</p>
      </div>
    </div>
  );
}

// 사진이 등록된 상품은 사진, 없으면 SVG 일러스트
import ProductArt from "./ProductArt";
import { PRODUCT_IMAGES } from "@/data/images";
import type { Product } from "@/lib/data";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function ProductImage({ p, className = "", fill }: { p: Product; className?: string; fill?: boolean }) {
  const file = PRODUCT_IMAGES[p.id] ?? (p.line ? undefined : PRODUCT_IMAGES[p.name]);
  if (file) return <img src={`${BASE}/products/${file}`} alt={p.name} loading="lazy" className={`object-cover ${className}`} />; // eslint-disable-line @next/next/no-img-element
  return <ProductArt p={p} className={className} fill={fill} />;
}

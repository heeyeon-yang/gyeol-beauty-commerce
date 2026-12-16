import productsJson from "@/data/products.json";
import membersJson from "@/data/members.json";
import ordersJson from "@/data/orders.json";

export type SkinType = "dry" | "oily" | "combination" | "sensitive" | "normal";
export type Tone = "warm" | "cool" | "neutral";
export type Season = "spring" | "summer" | "autumn" | "winter";
export type Product = {
  id: string; name: string; brand: string; category: string; group: "skincare" | "makeup"; shape: string;
  color: string; price: number; salePercent: number; rating: number; reviews: number; stock: number; size: string;
  skinTypes: string[]; concerns: string[]; isNew: boolean; tags: string[];
  line?: string; shade?: string; hex?: string; tone?: Tone; season?: Season;
};
export type Member = { id: string; name: string; state: string; tier: string; skinType: SkinType; concerns: string[]; tone: Tone; points: number; joined: string };
export type Order = { id: string; memberId: string; status: string; items: { productId: string; qty: number }[]; orderedAt: string; carrier: string | null; eta: string | null };

export const products = productsJson as Product[];
export const members = membersJson as Member[];
export const orders = ordersJson as Order[];

export const CATEGORIES = [
  { id: "cleanser", label: "클렌징", group: "skincare" },
  { id: "toner", label: "토너", group: "skincare" },
  { id: "serum", label: "세럼·앰플", group: "skincare" },
  { id: "moisturizer", label: "크림", group: "skincare" },
  { id: "sunscreen", label: "선케어", group: "skincare" },
  { id: "mask", label: "마스크팩", group: "skincare" },
  { id: "lip", label: "립", group: "makeup" },
  { id: "cheek", label: "블러셔", group: "makeup" },
  { id: "base", label: "베이스", group: "makeup" },
  { id: "eye", label: "아이", group: "makeup" },
] as const;

export const SKIN_KO: Record<string, string> = { dry: "건성", oily: "지성", combination: "복합성", sensitive: "민감성", normal: "중성" };
export const CONCERN_KO: Record<string, string> = { hydration: "수분", acne: "트러블", redness: "붉은기", brightening: "미백", pores: "모공", "anti-aging": "탄력", dullness: "칙칙함" };
export const TONE_KO: Record<string, string> = { warm: "웜톤", cool: "쿨톤", neutral: "뉴트럴" };
export const catLabel = (id: string) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

export const salePrice = (p: Product) => Math.round((p.price * (1 - p.salePercent / 100)) / 100) * 100;
export const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
export const getProduct = (id: string) => products.find((p) => p.id === id);
export const bestSellers = () => products.filter((p) => p.tags.includes("best"));
export const newArrivals = () => products.filter((p) => p.isNew && p.stock > 0).slice(0, 10);

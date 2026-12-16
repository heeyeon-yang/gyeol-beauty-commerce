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
  { id: "cleanser", label: "Cleansers", group: "skincare" },
  { id: "toner", label: "Toners", group: "skincare" },
  { id: "serum", label: "Serums", group: "skincare" },
  { id: "moisturizer", label: "Moisturizers", group: "skincare" },
  { id: "sunscreen", label: "Sun Care", group: "skincare" },
  { id: "mask", label: "Masks", group: "skincare" },
  { id: "lip", label: "Lips", group: "makeup" },
  { id: "cheek", label: "Cheeks", group: "makeup" },
  { id: "base", label: "Base", group: "makeup" },
  { id: "eye", label: "Eyes", group: "makeup" },
] as const;

export const salePrice = (p: Product) => +(p.price * (1 - p.salePercent / 100)).toFixed(2);
export const usd = (n: number) => `$${n.toFixed(2)}`;
export const getProduct = (id: string) => products.find((p) => p.id === id);
export const bestSellers = () => products.filter((p) => p.tags.includes("best"));
export const newArrivals = () => products.filter((p) => p.isNew && p.stock > 0).slice(0, 10);

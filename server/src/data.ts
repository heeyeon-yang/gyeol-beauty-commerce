// 프론트와 같은 더미 데이터를 그대로 사용 (실서비스에선 DynamoDB / RDS 조회로 교체)
import productsJson from "../../src/data/products.json" with { type: "json" };
import membersJson from "../../src/data/members.json" with { type: "json" };
import ordersJson from "../../src/data/orders.json" with { type: "json" };
import { FAQ } from "../../src/data/faq";

export type Product = (typeof productsJson)[number] & { tone?: string; season?: string; shade?: string; hex?: string; line?: string };
export type Member = (typeof membersJson)[number];
export type Order = (typeof ordersJson)[number];

export const products = productsJson as Product[];
export const members = membersJson as Member[];
export const orders = ordersJson as Order[];
export { FAQ };

export const price = (p: Product) => Math.round((p.price * (1 - p.salePercent / 100)) / 100) * 100; // 원

// ---- 툴: 모델이 아니라 코드가 실행하는 조회 함수들 ----
export const tools = {
  member: (id?: string) => members.find((m) => m.id === id),
  order: (id: string) => orders.find((o) => o.id === id),
  latestOrder: (memberId?: string) => orders.filter((o) => o.memberId === memberId).at(-1),
  product: (id: string) => products.find((p) => p.id === id),
  // 간단 키워드 + 필터 검색. 실서비스에선 Titan V2 임베딩 + 벡터 검색으로 교체
  search(q: { text?: string; category?: string; group?: string; skin?: string[]; tone?: string; concern?: string; limit?: number }) {
    const words = (q.text ?? "").toLowerCase().split(/[\s,.?!]+/).filter((w) => w.length >= 2);
    return products
      .filter((p) => p.stock > 0)
      .filter((p) => !q.category || p.category === q.category)
      .filter((p) => !q.group || p.group === q.group)
      .filter((p) => !q.skin?.length || q.skin.every((s) => (p.skinTypes as string[]).includes(s)))
      .filter((p) => !q.tone || p.tone === q.tone || p.tone === "neutral")
      .map((p) => {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.concerns.join(" ")}`.toLowerCase();
        const score = words.filter((w) => hay.includes(w)).length * 2 + (q.concern && (p.concerns as string[]).includes(q.concern) ? 2 : 0) + p.rating;
        return { p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, q.limit ?? 5)
      .map(({ p }) => p);
  },
  // 모델에 넘길 때는 필요한 필드만 짧게 (토큰 절약)
  brief: (p: Product) => ({ id: p.id, name: p.name, brand: p.brand, category: p.category, price: price(p), rating: p.rating, stock: p.stock, skin: p.skinTypes, concerns: p.concerns, tone: p.tone }),
};

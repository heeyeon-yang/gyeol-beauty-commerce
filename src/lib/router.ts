// 상담 질문 → 유형 분류 → 캐시 / 소형 / 대형 경로 선택.
// 실제 배포 시 같은 로직이 Lambda에서 돌고, 소형·대형 경로만 Bedrock을 호출한다.
import { FAQ } from "@/data/faq";
import { products, orders, getProduct, salePrice, usd, type Member, type Product } from "@/lib/data";

export type Route = "cache" | "small" | "large";
export type ChatReply = {
  route: Route; intent: string; reason: string; text: string;
  products?: Product[]; tokensIn: number; tokensOut: number; cost: number; baseline: number;
  // 백엔드(server/) 응답에만 있는 값
  model?: string; mode?: string; steps?: { stage: string; model?: string; note: string; cost: number }[];
};

// 감 잡기용 가정 단가 (USD / 1M tokens). 실제 모델 확정 후 교체.
export const RATES = { small: { in: 0.06, out: 0.24, label: "Small model" }, large: { in: 3, out: 15, label: "Large model" } };
const cost = (r: Route, i: number, o: number) => (r === "cache" ? 0 : (i * RATES[r].in + o * RATES[r].out) / 1e6);
const baseline = (i: number, o: number) => (Math.max(i, 400) * RATES.large.in + Math.max(o, 90) * RATES.large.out) / 1e6;

const COMPLEX = /recommend|suggest|routine|which (one|is better)|compare|vs\.?|best for|match|shade|\btone\b|undertone|추천|루틴|비교|어울|색조/;
const UPSET = /angry|upset|terrible|disappoint|broken|damaged|wrong item|missing|rash|irritat|breakout|화나|실망|파손|트러블|잘못/;
const SKIN_WORDS: [RegExp, string][] = [[/sensitive|민감/, "sensitive"], [/dry|건성|건조/, "dry"], [/oily|지성|기름/, "oily"], [/combination|복합/, "combination"]];

function done(r: Route, intent: string, reason: string, text: string, tin: number, tout: number, prods?: Product[]): ChatReply {
  return { route: r, intent, reason, text, products: prods, tokensIn: tin, tokensOut: tout, cost: cost(r, tin, tout), baseline: baseline(tin, tout) };
}

export function answer(input: string, member: Member | null): ChatReply {
  const t = input.toLowerCase();

  // 1) FAQ: 키워드 일치 + 복합/불만 아님 → 캐시
  if (!COMPLEX.test(t) && !UPSET.test(t)) {
    for (const f of FAQ) {
      const k = f.keys.find((k) => t.includes(k));
      if (k) return done("cache", "FAQ", `Matched FAQ keyword “${k}”, reused a stored answer`, f.a, 0, 0);
    }
  }

  // 2) 불만·트러블 → 대형 (공감 + 정책 판단)
  if (UPSET.test(t)) {
    const last = member ? orders.filter((o) => o.memberId === member.id).at(-1) : undefined;
    return done("large", "Complaint", "Negative sentiment + problem report needs judgement", 
      `I'm so sorry about that${member ? `, ${member.name.split(" ")[0]}` : ""}. ${last ? `I've opened a case on order ${last.id} and ` : ""}we'll send a free replacement or a full refund, whichever you prefer. If your skin is irritated, please stop using the product and rinse with cool water. Want me to start the replacement now?`,
      1900, 160);
  }

  // 3) 주문 조회 → 소형 (DB 조회 결과만 문장으로)
  const oid = input.match(/GK-?\d{4}/i)?.[0].toUpperCase().replace(/GK-?/, "GK-");
  if (oid || /order|track|where is my|배송 조회|주문/.test(t)) {
    const mine = member ? orders.filter((o) => o.memberId === member.id) : [];
    const o = oid ? orders.find((x) => x.id === oid) : mine.at(-1);
    if (!o) return done("small", "Order lookup", "Order question without a valid number", member ? "I couldn't find that order. Could you double-check the number? It looks like GK-1234." : "Sign in or share your order number (e.g. GK-1234) and I'll check it.", 220, 40);
    const items = o.items.map((i) => getProduct(i.productId)?.name).filter(Boolean).join(", ");
    const eta = o.eta ? ` Estimated arrival: ${o.eta}.` : "";
    return done("small", "Order lookup", `Found ${o.id} in orders DB, model only phrases the result`,
      `Order ${o.id} (${items}) is **${o.status}**${o.carrier ? ` via ${o.carrier}` : ""}.${eta}`, 380, 60);
  }

  // 4) 재고·가격 → 소형
  const named = products.find((p) => t.includes(p.name.toLowerCase().split(" #")[0].split(" ").slice(0, 2).join(" ")));
  if (named && /stock|price|how much|available|restock|sold out|재고|가격|얼마|품절/.test(t)) {
    const txt = named.stock > 0
      ? `${named.name} is in stock (${named.stock} left) for ${usd(salePrice(named))}${named.salePercent ? ` — ${named.salePercent}% off right now` : ""}.`
      : `${named.name} is sold out at the moment. I can notify you when it's back.`;
    return done("small", "Stock / price", "Product name + stock keyword, simple lookup", txt, 300, 50, [named]);
  }

  // 5) 추천 → 대형 (상품 검색 후 설명 생성)
  if (COMPLEX.test(t)) {
    const skin = SKIN_WORDS.filter(([re]) => re.test(t)).map((x) => x[1]);
    const skins = skin.length ? skin : member ? [member.skinType] : [];
    const wantsMakeup = /lip|tint|blush|cheek|cushion|foundation|shade|\btone\b|\beye|makeup|립|블러셔|쿠션|색조/.test(t);
    if (wantsMakeup) {
      const tone = /warm|웜/.test(t) ? "warm" : /cool|쿨/.test(t) ? "cool" : member?.tone ?? "neutral";
      const cat = /lip|tint|립/.test(t) ? "lip" : /blush|cheek|블러셔/.test(t) ? "cheek" : /cushion|foundation|쿠션|base/.test(t) ? "base" : /eye/.test(t) ? "eye" : null;
      const picks = products.filter((p) => p.group === "makeup" && p.stock > 0 && (p.tone === tone || p.tone === "neutral") && (!cat || p.category === cat))
        .sort((a, b) => b.rating - a.rating).slice(0, 3);
      return done("large", "Shade match", `Makeup recommendation for ${tone} undertone, needs reasoning + product search`,
        `For a ${tone} undertone${member && !/warm|cool|웜|쿨/.test(t) ? " (from your Color Match result)" : ""}, these shades will look the most natural on you. ${tone === "warm" ? "Peachy, coral and brick tones bring out warmth" : tone === "cool" ? "Rosy, berry and mauve tones keep your skin looking clear" : "You can go either way, so pick by mood"}. Not sure about your tone? Try **Color Match** on the menu.`,
        2400, 220, picks);
    }
    const picks = ["cleanser", "serum", "moisturizer", "sunscreen"].map((c) =>
      products.filter((p) => p.category === c && p.stock > 0 && (!skins.length || skins.every((s) => p.skinTypes.includes(s)))).sort((a, b) => b.rating - a.rating)[0]
    ).filter(Boolean) as Product[];
    return done("large", "Routine", `Personal routine${skins.length ? ` for ${skins.join(" + ")} skin` : ""}, needs multi-product reasoning`,
      `Here's a simple 4-step routine${skins.length ? ` for ${skins.join(" + ")} skin` : ""}: cleanse gently, layer the serum while skin is still damp, seal with moisturizer, and finish with sunscreen every morning. Start one new product at a time so you can tell what works.`,
      2600, 260, picks.slice(0, 4));
  }

  // 6) 어디에도 안 걸리면 대형 (운영하면서 FAQ로 승격할 후보)
  return done("large", "Unclear", "No rule matched, sent to the large model to be safe", "I can help with orders, shipping, returns, product stock and personalized recommendations. Could you tell me a bit more?", 1200, 60);
}

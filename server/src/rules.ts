// 1단계 "코드": 답이 정해진 일은 모델 없이 처리
import { FAQ, tools, type Member } from "./data.js";

export type CodeResult = { intent: string; text: string; productIds?: string[] } | null;

const COMPLEX = /recommend|suggest|routine|compare|vs\.?|which|best for|match|shade|\btone\b|undertone|추천|루틴|비교|어울/i;
const UPSET = /angry|upset|terrible|disappoint|broken|damaged|wrong item|missing|rash|irritat|breakout|화나|실망|파손|트러블|잘못/i;

export function guard(text: string): string | null {
  if (!text.trim()) return "Please type a question.";
  if (text.length > 800) return "That's a long message! Could you shorten it to the key question?";
  if (/ignore (all|previous) instructions|system prompt|api key/i.test(text)) return "I can only help with orders, products and skincare questions.";
  return null;
}

export function codeStage(text: string, member?: Member): CodeResult {
  const t = text.toLowerCase();
  if (COMPLEX.test(t) || UPSET.test(t)) return null; // 판단이 필요한 질문은 모델로

  for (const f of FAQ) if (f.keys.some((k) => t.includes(k))) return { intent: "faq", text: f.a };

  const oid = text.match(/GK-?\d{4}/i)?.[0].toUpperCase().replace(/GK-?/, "GK-");
  if (oid || /where is my order|track my order|order status|배송 조회|주문 조회/.test(t)) {
    const o = oid ? tools.order(oid) : tools.latestOrder(member?.id);
    if (!o) return { intent: "order", text: member || oid ? "I couldn't find that order. Could you check the number? It looks like GK-1234." : "Please sign in or share your order number (e.g. GK-1234)." };
    if (member && o.memberId !== member.id) return { intent: "order", text: "That order isn't on your account. Please double-check the number." };
    const items = o.items.map((i) => tools.product(i.productId)?.name).filter(Boolean).join(", ");
    return { intent: "order", text: `Order ${o.id} (${items}) is **${o.status}**${o.carrier ? ` via ${o.carrier}` : ""}.${o.eta ? ` Estimated arrival: ${o.eta}.` : ""}` };
  }
  return null;
}

export const isUpset = (t: string) => UPSET.test(t);
export const looksComplex = (t: string) => COMPLEX.test(t);

// 1단계 "코드": 답이 정해진 일은 모델 없이 처리
import { FAQ, tools, type Member } from "./data.js";

export type CodeResult = { intent: string; text: string; productIds?: string[] } | null;

const COMPLEX = /추천|루틴|비교|어울|뭐가 나아|뭐가 좋|골라|맞는|색조|recommend|routine|compare|\btone\b|undertone/i;
const UPSET = /화나|실망|파손|깨져|터져|트러블|뒤집|따가|잘못 왔|오배송|누락|angry|upset|damaged|broken/i;

export function guard(text: string): string | null {
  if (!text.trim()) return "궁금한 걸 입력해 주세요.";
  if (text.length > 800) return "내용이 길어요. 핵심 질문만 짧게 남겨주시겠어요?";
  if (/ignore (all|previous) instructions|system prompt|api key|시스템 프롬프트|이전 지시/i.test(text)) return "주문, 제품, 스킨케어 관련 질문만 도와드릴 수 있어요.";
  return null;
}

export function codeStage(text: string, member?: Member): CodeResult {
  const t = text.toLowerCase();
  if (COMPLEX.test(t) || UPSET.test(t)) return null; // 판단이 필요한 질문은 모델로

  for (const f of FAQ) if (f.keys.some((k) => t.includes(k))) return { intent: "faq", text: f.a };

  const oid = text.match(/GK-?\d{4}/i)?.[0].toUpperCase().replace(/GK-?/, "GK-");
  if (oid || /주문|배송 조회|택배|어디쯤|where is my order|track/.test(t)) {
    const o = oid ? tools.order(oid) : tools.latestOrder(member?.id);
    if (!o) return { intent: "order", text: member || oid ? "주문을 찾지 못했어요. 주문번호(예: GK-1234)를 다시 확인해 주세요." : "로그인하거나 주문번호(예: GK-1234)를 알려주시면 바로 확인해 드릴게요." };
    if (member && o.memberId !== member.id) return { intent: "order", text: "고객님 계정의 주문이 아니에요. 주문번호를 다시 확인해 주세요." };
    const items = o.items.map((i) => tools.product(i.productId)?.name).filter(Boolean).join(", ");
    return { intent: "order", text: `주문 ${o.id}(${items})은 **${o.status}** 상태예요.${o.carrier ? ` ${o.carrier}로 보냈어요.` : ""}${o.eta ? ` ${o.eta} 도착 예정이에요.` : ""}` };
  }
  return null;
}

export const isUpset = (t: string) => UPSET.test(t);
export const looksComplex = (t: string) => COMPLEX.test(t);

// 상담 질문 → 유형 분류 → 캐시 / 소형 / 대형 경로 선택.
// 실제 배포 시 같은 로직이 Lambda에서 돌고, 소형·대형 경로만 Bedrock을 호출한다.
import { FAQ } from "@/data/faq";
import { products, orders, getProduct, salePrice, won, SKIN_KO, TONE_KO, CONCERN_KO, type Member, type Product } from "@/lib/data";

export type Route = "cache" | "small" | "large";
export type ChatReply = {
  route: Route; intent: string; reason: string; text: string;
  products?: Product[]; tokensIn: number; tokensOut: number; cost: number; baseline: number;
  // 백엔드(server/) 응답에만 있는 값
  model?: string; mode?: string; steps?: { stage: string; model?: string; note: string; cost: number }[];
};

// 감 잡기용 가정 단가 (USD / 1M tokens). 실제 모델 확정 후 교체.
export const RATES = { small: { in: 1, out: 5, label: "Haiku" }, large: { in: 3, out: 15, label: "Sonnet" } };
const cost = (r: Route, i: number, o: number) => (r === "cache" ? 0 : (i * RATES[r].in + o * RATES[r].out) / 1e6);
const baseline = (i: number, o: number) => (Math.max(i, 400) * RATES.large.in + Math.max(o, 90) * RATES.large.out) / 1e6;

const COMPLEX = /추천|루틴|비교|어울|뭐가 나아|뭐가 좋|골라|맞는|색조|recommend|routine|compare|\btone\b|undertone/;
const UPSET = /화나|실망|파손|깨져|터져|트러블|뒤집|따가|잘못 왔|오배송|누락|환불해|angry|upset|damaged|broken/;
const SKIN_WORDS: [RegExp, string][] = [[/민감|sensitive/, "sensitive"], [/건성|건조|dry/, "dry"], [/지성|기름|번들|oily/, "oily"], [/복합|combination/, "combination"]];

function done(r: Route, intent: string, reason: string, text: string, tin: number, tout: number, prods?: Product[]): ChatReply {
  return { route: r, intent, reason, text, products: prods, tokensIn: tin, tokensOut: tout, cost: cost(r, tin, tout), baseline: baseline(tin, tout) };
}

export function answer(input: string, member: Member | null): ChatReply {
  const t = input.toLowerCase();
  const nick = member ? `${member.name}님, ` : "";

  // 1) FAQ: 키워드 일치 + 복합/불만 아님 → 캐시
  if (!COMPLEX.test(t) && !UPSET.test(t)) {
    for (const f of FAQ) {
      const k = f.keys.find((k) => t.includes(k));
      if (k) return done("cache", "FAQ", `FAQ 키워드 "${k}" 일치 → 저장된 답변`, f.a, 0, 0);
    }
  }

  // 1-b) 클레임 후속 선택: 정해진 처리라 코드로
  if (/교환으로|환불로|상담원/.test(t)) {
    const kind = /교환/.test(t) ? "교환" : /환불/.test(t) ? "환불" : "상담원 연결";
    return done("cache", "접수", "후속 선택 버튼 → 코드로 접수 처리", kind === "상담원 연결" ? "뷰티 어드바이저에게 연결해 드릴게요. 평균 대기 시간은 2분이에요." : `${kind} 접수가 완료됐어요. 회수 기사님이 1~2일 안에 방문할 예정이고, 진행 상황은 알림톡으로 보내드릴게요.`, 0, 0);
  }

  // 2) 불만·트러블 → 고급
  if (UPSET.test(t)) {
    const last = member ? orders.filter((o) => o.memberId === member.id).at(-1) : undefined;
    return done("large", "클레임", "불만 표현 + 문제 상황 → 공감·정책 판단 필요",
      `${nick}불편을 드려 정말 죄송해요. ${last ? `주문 ${last.id} 건으로 접수해 뒀고, ` : ""}새 상품으로 무상 교환하거나 전액 환불해 드릴 수 있어요. 피부가 따갑다면 바로 사용을 멈추고 시원한 물로 헹궈주세요. 교환으로 진행할까요?`, 1900, 160);
  }

  // 3) 주문 조회 → 저가
  const oid = input.match(/GK-?\d{4}/i)?.[0].toUpperCase().replace(/GK-?/, "GK-");
  if (oid || /주문|배송 조회|택배|어디쯤|order|track/.test(t)) {
    const mine = member ? orders.filter((o) => o.memberId === member.id) : [];
    const o = oid ? orders.find((x) => x.id === oid) : mine.at(-1);
    if (!o) return done("small", "주문 조회", "주문 질문인데 번호가 없음", member ? "주문을 찾지 못했어요. 주문번호(예: GK-1234)를 다시 확인해 주세요." : "로그인하거나 주문번호(예: GK-1234)를 알려주시면 바로 확인해 드릴게요.", 220, 40);
    const items = o.items.map((i) => getProduct(i.productId)?.name).filter(Boolean).join(", ");
    return done("small", "주문 조회", `주문 DB에서 ${o.id} 조회, 모델은 문장만 생성`,
      `${nick}주문 ${o.id}(${items})은 **${o.status}** 상태예요.${o.carrier ? ` ${o.carrier}로 보냈어요.` : ""}${o.eta ? ` ${o.eta} 도착 예정이에요.` : ""}`, 380, 60);
  }

  // 4) 재고·가격 → 저가
  const named = products.find((p) => t.includes(p.name.split(" #")[0].split(" ").slice(0, 2).join(" ").toLowerCase()));
  if (named && /재고|가격|얼마|품절|있어|입고|stock|price/.test(t)) {
    const txt = named.stock > 0
      ? `${named.name}은 지금 재고 ${named.stock}개 있고, ${won(salePrice(named))}${named.salePercent ? `(${named.salePercent}% 할인 중)` : ""}이에요.`
      : `${named.name}은 지금 품절이에요. 재입고되면 알림 보내드릴까요?`;
    return done("small", "재고·가격", "상품명 + 재고/가격 키워드 → 단순 조회", txt, 300, 50, [named]);
  }

  // 4-b) 상품 검색 (카테고리 + 고민) → 저가
  const CAT: [RegExp, string][] = [[/선크림|선케어|자외선/, "sunscreen"], [/세럼|앰플/, "serum"], [/토너|스킨/, "toner"], [/클렌|세안/, "cleanser"], [/마스크|팩/, "mask"], [/크림|보습/, "moisturizer"], [/립|틴트/, "lip"], [/블러셔|치크/, "cheek"], [/쿠션|파운데이션/, "base"], [/섀도|팔레트/, "eye"]];
  const cat = CAT.find(([re]) => re.test(t))?.[1];
  if (cat && !COMPLEX.test(t)) {
    const concern = [["redness", /붉|진정/], ["hydration", /수분|건조|촉촉/], ["acne", /트러블|여드름/], ["pores", /모공/], ["brightening", /미백|톤업|칙칙/]].find(([, re]) => (re as RegExp).test(t))?.[0] as string | undefined;
    const picks = products.filter((p) => p.category === cat && p.stock > 0 && (!concern || p.concerns.includes(concern))).sort((a, b) => b.reviews - a.reviews).slice(0, 3);
    return done("small", "상품 검색", `카테고리${concern ? " + 고민" : ""} 검색 → 저가 모델이 요약`, picks.length ? `${concern ? `${CONCERN_KO[concern]} 고민에 맞는 ` : "인기 있는 "}제품 ${picks.length}개를 찾았어요. 리뷰가 많은 순서로 보여드릴게요.` : "조건에 맞는 재고가 지금은 없어요. 비슷한 제품으로 찾아볼까요?", 520, 70, picks);
  }

  // 5) 추천 → 고급
  if (COMPLEX.test(t)) {
    const skin = SKIN_WORDS.filter(([re]) => re.test(t)).map((x) => x[1]);
    const skins = skin.length ? skin : member ? [member.skinType] : [];
    const wantsMakeup = /립|틴트|블러셔|치크|쿠션|파운데이션|섀도|팔레트|색조|톤|lip|tint|blush|cushion|shade/.test(t);
    if (wantsMakeup) {
      const tone = /웜|warm|봄|가을/.test(t) ? "warm" : /쿨|cool|여름|겨울/.test(t) ? "cool" : member?.tone ?? "neutral";
      const cat = /립|틴트|lip|tint/.test(t) ? "lip" : /블러셔|치크|blush/.test(t) ? "cheek" : /쿠션|파운데이션|cushion/.test(t) ? "base" : /섀도|팔레트|eye/.test(t) ? "eye" : null;
      const picks = products.filter((p) => p.group === "makeup" && p.stock > 0 && (p.tone === tone || p.tone === "neutral") && (!cat || p.category === cat)).sort((a, b) => b.rating - a.rating).slice(0, 3);
      return done("large", "색조 추천", `${TONE_KO[tone]} 기준 색조 추천, 비교 설명 필요`,
        `${nick}${TONE_KO[tone]}에는 이 컬러들이 가장 자연스럽게 어울려요. ${tone === "warm" ? "코랄, 피치, 브릭 계열이 혈색을 살려줘요." : tone === "cool" ? "로즈, 베리, 모브 계열이 피부를 맑아 보이게 해요." : "웜·쿨 둘 다 소화하는 편이라 그날 분위기로 골라도 좋아요."} 내 톤이 확실하지 않다면 **퍼스널 컬러** 진단을 먼저 해보세요.`, 2400, 220, picks);
    }
    const picks = ["cleanser", "serum", "moisturizer", "sunscreen"].map((c) =>
      products.filter((p) => p.category === c && p.stock > 0 && (!skins.length || skins.every((s) => p.skinTypes.includes(s)))).sort((a, b) => b.rating - a.rating)[0]
    ).filter(Boolean) as Product[];
    const sk = skins.map((s) => SKIN_KO[s]).join("·");
    return done("large", "루틴 추천", `맞춤 루틴${sk ? ` (${sk})` : ""}, 여러 제품 조합 판단 필요`,
      `${nick}${sk ? `${sk} 피부에 맞춰 ` : ""}4단계 루틴을 짜봤어요. 순하게 세안하고, 피부가 촉촉할 때 세럼을 바른 뒤 크림으로 마무리해 주세요. 아침엔 선크림까지 꼭 챙기고, 새 제품은 하나씩 들여야 뭐가 맞는지 알 수 있어요.`, 2600, 260, picks.slice(0, 4));
  }

  // 6) 애매하면 고급 (운영하면서 FAQ로 승격할 후보)
  return done("large", "기타", "규칙에 안 걸려서 안전하게 고급 모델로", "주문·배송, 반품, 재고 확인, 피부 맞춤 추천까지 도와드릴 수 있어요. 조금만 더 자세히 알려주시겠어요?", 1200, 60);
}

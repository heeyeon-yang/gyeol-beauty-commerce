// 상담 처리 흐름 (팀 운영 AI와 같은 구조)
//  코드 → 저가(Haiku) 분류 → [형식 깨지면 1회 재시도] → 단순하면 저가 답변 / 판단 필요하면 고급(Sonnet)
//  고급이 need_info 반환 → 코드가 그 항목만 조회 → 고급 재판단 (최대 1회)
import { config, priceOf } from "./config.js";
import { tools, price, type Member, type Product } from "./data.js";
import { callModel, parseJson, type LlmOut } from "./llm.js";
import { CLASSIFY, HIGH_ANSWER, INTENTS, LOW_ANSWER, type Intent } from "./prompts.js";
import { codeStage, guard, isUpset, looksComplex } from "./rules.js";

export type Route = "cache" | "small" | "large";
export type Step = { stage: string; model?: string; note: string; tokensIn: number; tokensOut: number; cost: number };
export type ChatRequest = { message: string; memberId?: string; sessionSpent?: number };
export type ChatReply = {
  route: Route; intent: string; reason: string; text: string; productIds: string[]; action?: string | null;
  tokensIn: number; tokensOut: number; cost: number; baseline: number; model: string; steps: Step[]; mode: string;
};
type Cls = { intent: Intent; difficulty: number; category: string | null; skin: string[]; tone: string | null; concern: string | null; query: string };

export async function chat(req: ChatRequest): Promise<ChatReply> {
  const steps: Step[] = [];
  const member = tools.member(req.memberId);
  const log = (stage: string, note: string, o?: LlmOut) => steps.push({ stage, note, model: o?.model, tokensIn: o?.tokensIn ?? 0, tokensOut: o?.tokensOut ?? 0, cost: o?.cost ?? 0 });
  const finish = (route: Route, intent: string, reason: string, text: string, ids: string[] = [], action?: string | null): ChatReply => {
    const tin = steps.reduce((a, s) => a + s.tokensIn, 0), tout = steps.reduce((a, s) => a + s.tokensOut, 0);
    return {
      route, intent, reason, text, action, productIds: ids.filter((id) => tools.product(id)),
      tokensIn: tin, tokensOut: tout, cost: steps.reduce((a, s) => a + s.cost, 0),
      baseline: priceOf("high", Math.max(tin, 400), Math.max(tout, 90)), // 전부 고급 모델로 처리했다면
      model: steps.filter((s) => s.model).at(-1)?.model ?? "none", steps, mode: config.mode,
    };
  };

  // 0) 입력 가드
  const blocked = guard(req.message);
  if (blocked) { log("guard", "입력 규칙에 걸림"); return finish("cache", "blocked", "입력 가드", blocked); }

  // 1) 코드: 답이 정해진 질문
  const code = codeStage(req.message, member);
  if (code) { log("code", `규칙 일치 (${code.intent})`); return finish("cache", code.intent, "규칙으로 처리, 모델 호출 없음", code.text); }

  // 2) 저가: 의도 분류 (JSON 깨지면 1회 재시도, 그래도 실패하면 규칙 분류)
  let cls: Cls | null = null;
  for (let attempt = 1; attempt <= 2 && !cls; attempt++) {
    const o = await callModel("low", CLASSIFY, req.message, () => mockClassify(req.message), 200);
    cls = validCls(parseJson<Cls>(o.text));
    log("classify", cls ? `intent=${cls.intent}, difficulty=${cls.difficulty}` : `JSON 형식 오류, 재시도 ${attempt}`, o);
  }
  if (!cls) { cls = mockClassify(req.message); log("classify", "규칙 분류로 대체"); }

  const needsHigh = cls.difficulty >= 2 || ["routine", "shade", "compare", "complaint"].includes(cls.intent);
  const overBudget = (req.sessionSpent ?? 0) >= config.sessionBudget;
  const skin = cls.skin.length ? cls.skin : member ? [member.skinType] : [];
  const tone = cls.tone ?? (cls.intent === "shade" ? member?.tone ?? null : null);
  const candidates = tools.search({ text: cls.query, category: cls.category ?? undefined, group: cls.intent === "shade" ? "makeup" : undefined, skin: cls.intent === "shade" ? [] : skin, tone: tone ?? undefined, concern: cls.concern ?? undefined, limit: needsHigh ? 8 : 4 });

  // 3-a) 단순: 저가 모델이 검색 결과로 답변
  if (!needsHigh || overBudget) {
    let ans: { answer: string; product_ids: string[] } | null = null;
    for (let attempt = 1; attempt <= 2 && !ans; attempt++) {
      const o = await callModel("low", LOW_ANSWER, JSON.stringify({ question: req.message, products: candidates.map(tools.brief) }), () => mockLow(cls!, candidates), 300);
      ans = parseJson(o.text);
      if (ans && !ans.answer) ans = null;
      log("answer", ans ? "저가 모델 답변" : `빈 답변·형식 오류, 재시도 ${attempt}`, o);
    }
    const text = (ans?.answer ?? "죄송해요, 찾지 못했어요. 다르게 한 번 물어봐 주시겠어요?") + (overBudget && needsHigh ? " 자세한 상담은 뷰티 어드바이저에게 연결해 드릴게요." : "");
    return finish("small", cls.intent, overBudget && needsHigh ? "세션 AI 예산 초과 → 저가 모델 + 상담원 연결" : `단순 질문 (${cls.intent}, 난이도 ${cls.difficulty})`, text, ans?.product_ids ?? []);
  }

  // 3-b) 판단: 고급 모델 (need_info 루프 최대 1회)
  const materials: Record<string, unknown> = {
    question: req.message, intent: cls.intent,
    customer: member ? { skin: member.skinType, concerns: member.concerns, tone: member.tone, tier: member.tier } : null,
    products: candidates.map(tools.brief),
  };
  if (cls.intent === "complaint" && member) materials.order = tools.latestOrder(member.id);

  type High = { answer: string; product_ids: string[]; need_info: string | null; action: string | null };
  let high: High | null = null;
  for (let round = 1; round <= 2; round++) {
    const o = await callModel("high", HIGH_ANSWER, JSON.stringify(materials), () => mockHigh(cls!, materials, candidates), 600);
    high = parseJson<High>(o.text);
    log("judge", high?.need_info ? `추가 정보 필요: ${high.need_info}` : "고급 모델 판단", o);
    if (!high?.need_info || round === 2) break;
    const got = resolveInfo(high.need_info, member, candidates);
    if (!got) { return finish("large", cls.intent, `${high.need_info} 정보 없음 → 고객에게 질문`, ask(high.need_info)); }
    materials[high.need_info] = got;
    log("lookup", `코드가 ${high.need_info} 조회`);
  }
  return finish("large", cls.intent, `판단 필요 (${cls.intent}, 난이도 ${cls.difficulty})`, high?.answer || "뷰티 어드바이저에게 연결해 드릴게요.", high?.product_ids ?? [], high?.action);
}

function resolveInfo(k: string, m: Member | undefined, cands: Product[]) {
  if (k === "skin_type") return m ? { skin: m.skinType, concerns: m.concerns } : null;
  if (k === "order") return m ? tools.latestOrder(m.id) ?? null : null;
  if (k === "product_details") return cands.map((p) => ({ ...tools.brief(p), size: p.size, reviews: p.reviews }));
  return null;
}
const ask = (k: string) => ({ skin_type: "좋아요! 피부 타입이 건성, 지성, 복합성, 민감성 중 어디에 가까우세요? 1분 피부 진단으로 확인해도 돼요.", order: "주문번호(예: GK-1234)를 알려주시겠어요?" } as Record<string, string>)[k] ?? "조금만 더 자세히 알려주시겠어요?";

function validCls(c: Cls | null): Cls | null {
  if (!c || !INTENTS.includes(c.intent) || typeof c.difficulty !== "number") return null;
  return { ...c, skin: Array.isArray(c.skin) ? c.skin : [], query: c.query ?? "" };
}

// ---------- mock (AI_MODE=mock): 실제 모델 대신 규칙으로 같은 형식의 JSON 생성 ----------
const SKIN_KO: Record<string, string> = { dry: "건성", oily: "지성", combination: "복합성", sensitive: "민감성", normal: "중성" };
const TONE_KO: Record<string, string> = { warm: "웜톤", cool: "쿨톤", neutral: "뉴트럴" };
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

function mockClassify(text: string): Cls {
  const t = text.toLowerCase();
  const skin = [["sensitive", /민감|sensitive/], ["dry", /건성|건조|dry/], ["oily", /지성|번들|기름|oily/], ["combination", /복합|combination/]].filter(([, re]) => (re as RegExp).test(t)).map(([s]) => s as string);
  const tone = /웜|warm|봄|가을/.test(t) ? "warm" : /쿨|cool|여름|겨울/.test(t) ? "cool" : null;
  const category = [["cleanser", /클렌|세안/], ["toner", /토너/], ["serum", /세럼|앰플/], ["sunscreen", /선크림|선케어|자외선|spf/], ["moisturizer", /크림|보습/], ["mask", /마스크|팩/], ["lip", /립|틴트/], ["cheek", /블러셔|치크/], ["base", /쿠션|파운데이션/], ["eye", /섀도|아이 팔레트/]].find(([, re]) => (re as RegExp).test(t))?.[0] as string | undefined ?? null;
  const makeup = /립|틴트|블러셔|치크|쿠션|파운데이션|섀도|색조|톤/.test(t);
  const intent: Intent = isUpset(t) ? "complaint" : /비교|뭐가 나아|차이|vs/.test(t) ? "compare" : makeup && looksComplex(t) ? "shade" : looksComplex(t) ? "routine" : /재고|가격|얼마|품절|있어\?|입고/.test(t) ? "stock_price" : category ? "product_search" : "other";
  const difficulty = intent === "complaint" ? 3 : ["routine", "shade", "compare"].includes(intent) ? 2 : intent === "other" ? 1 : 0;
  return { intent, difficulty, category, skin, tone, concern: [["acne", /트러블|여드름/], ["redness", /붉/], ["hydration", /수분|건조/], ["pores", /모공/], ["brightening", /미백|칙칙|톤업/]].find(([, re]) => (re as RegExp).test(t))?.[0] as string ?? null, query: text.slice(0, 60) };
}
function mockLow(c: Cls, ps: Product[]) {
  if (c.intent === "other") return { answer: "주문·배송, 반품, 재고 확인, 피부 맞춤 추천까지 도와드릴 수 있어요. 어떤 게 궁금하세요?", product_ids: [] };
  if (!ps.length) return { answer: "지금 재고 있는 상품 중엔 딱 맞는 게 없어요. 비슷한 제품으로 찾아볼까요?", product_ids: [] };
  const top = ps[0];
  return c.intent === "stock_price"
    ? { answer: `${top.name}은 지금 재고 ${top.stock}개 있고, ${won(price(top))}이에요.`, product_ids: [top.id] }
    : { answer: `고객님들이 많이 찾는 ${c.category ? "제품" : "상품"} ${Math.min(3, ps.length)}개 골라봤어요.`, product_ids: ps.slice(0, 3).map((p) => p.id) };
}
function mockHigh(c: Cls, mat: Record<string, unknown>, ps: Product[]) {
  const cust = mat.customer as { skin: string; tone: string } | null;
  if (c.intent === "complaint") return { answer: `불편을 드려 정말 죄송해요. ${mat.order ? `주문 ${(mat.order as { id: string }).id} 건으로 접수해 뒀고, ` : ""}새 상품으로 무상 교환하거나 전액 환불해 드릴 수 있어요. 피부가 따갑다면 바로 사용을 멈추고 시원한 물로 헹궈주세요.`, product_ids: [], need_info: null, action: "replacement" };
  if (c.intent === "routine" && !c.skin.length && !cust && !mat.skin_type) return { answer: "", product_ids: [], need_info: "skin_type", action: null };
  if (c.intent === "shade") {
    const tone = c.tone ?? cust?.tone ?? "neutral";
    return { answer: `${TONE_KO[tone]}에는 이 컬러들이 가장 자연스럽게 어울려요. ${tone === "warm" ? "코랄, 피치, 브릭 계열이 혈색을 살려줘요." : tone === "cool" ? "로즈, 베리, 모브 계열이 피부를 맑아 보이게 해요." : "웜·쿨 둘 다 소화하는 편이라 그날 분위기로 골라도 좋아요."}`, product_ids: ps.slice(0, 3).map((p) => p.id), need_info: null, action: null };
  }
  if (c.intent === "compare") {
    const two = ps.slice(0, 2);
    return { answer: two.length === 2 ? `${two[0].name}은 가볍고 흡수가 빠르고, ${two[1].name}은 더 리치해서 건조한 부위에 좋아요. 아침엔 가벼운 쪽, 밤엔 리치한 쪽을 추천해요.` : "두 제품을 다 찾지 못했어요. 정확한 제품명을 알려주시겠어요?", product_ids: two.map((p) => p.id), need_info: null, action: null };
  }
  const skinKo = c.skin.length ? c.skin.map((s) => SKIN_KO[s]).join("·") : cust ? SKIN_KO[cust.skin] : "";
  const steps = ["cleanser", "serum", "moisturizer", "sunscreen"].map((cat) => ps.find((p) => p.category === cat) ?? tools.search({ category: cat, skin: c.skin.length ? c.skin : cust ? [cust.skin] : [], limit: 1 })[0]).filter(Boolean) as Product[];
  return { answer: `${skinKo ? `${skinKo} 피부에 맞춰 ` : ""}4단계 루틴을 짜봤어요. 순하게 세안하고, 피부가 촉촉할 때 세럼을 바른 뒤 크림으로 마무리해 주세요. 아침엔 선크림까지 꼭 챙기고, 새 제품은 하나씩 들여보세요.`, product_ids: steps.map((p) => p.id), need_info: null, action: null };
}

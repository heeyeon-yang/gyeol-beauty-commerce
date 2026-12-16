// 상담 처리 흐름 (팀 운영 AI와 같은 구조)
//  코드 → 저가(Haiku) 분류 → [형식 깨지면 1회 재시도] → 단순하면 저가 답변 / 판단 필요하면 고급(Sonnet)
//  고급이 need_info 반환 → 코드가 그 항목만 조회 → 고급 재판단 (최대 1회)
import { config, priceOf } from "./config.js";
import { tools, type Member, type Product } from "./data.js";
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
  if (blocked) { log("guard", "Blocked by input rule"); return finish("cache", "blocked", "Input rule", blocked); }

  // 1) 코드: 답이 정해진 질문
  const code = codeStage(req.message, member);
  if (code) { log("code", `Rule matched (${code.intent})`); return finish("cache", code.intent, "Answered by rules, no model call", code.text); }

  // 2) 저가: 의도 분류 (JSON 깨지면 1회 재시도, 그래도 실패하면 규칙 분류)
  let cls: Cls | null = null;
  for (let attempt = 1; attempt <= 2 && !cls; attempt++) {
    const o = await callModel("low", CLASSIFY, req.message, () => mockClassify(req.message), 200);
    cls = validCls(parseJson<Cls>(o.text));
    log("classify", cls ? `intent=${cls.intent}, difficulty=${cls.difficulty}` : `Invalid JSON, retry ${attempt}`, o);
  }
  if (!cls) { cls = mockClassify(req.message); log("classify", "Fallback to rule classifier"); }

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
      log("answer", ans ? "Small model answered" : `Empty or broken answer, retry ${attempt}`, o);
    }
    const text = (ans?.answer ?? "Sorry, I couldn't find that. Could you rephrase?") + (overBudget && needsHigh ? " For a detailed consultation, I can connect you with our beauty advisor." : "");
    return finish("small", cls.intent, overBudget && needsHigh ? "Session AI budget reached, downgraded to small model + handoff" : `Simple ${cls.intent}, difficulty ${cls.difficulty}`, text, ans?.product_ids ?? []);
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
    log("judge", high?.need_info ? `Needs more info: ${high.need_info}` : "Large model answered", o);
    if (!high?.need_info || round === 2) break;
    const got = resolveInfo(high.need_info, member, candidates);
    if (!got) { return finish("large", cls.intent, `Missing ${high.need_info}, asked the customer`, ask(high.need_info)); }
    materials[high.need_info] = got;
    log("lookup", `Code fetched ${high.need_info}`);
  }
  return finish("large", cls.intent, `Needs judgement (${cls.intent}, difficulty ${cls.difficulty})`, high?.answer || "Let me connect you with a beauty advisor.", high?.product_ids ?? [], high?.action);
}

function resolveInfo(k: string, m: Member | undefined, cands: Product[]) {
  if (k === "skin_type") return m ? { skin: m.skinType, concerns: m.concerns } : null;
  if (k === "order") return m ? tools.latestOrder(m.id) ?? null : null;
  if (k === "product_details") return cands.map((p) => ({ ...tools.brief(p), size: p.size, reviews: p.reviews }));
  return null;
}
const ask = (k: string) => ({ skin_type: "Happy to help! What's your skin type: dry, oily, combination or sensitive? You can also take our 1-minute Skin Test.", order: "Could you share your order number? It looks like GK-1234." } as Record<string, string>)[k] ?? "Could you tell me a bit more?";

function validCls(c: Cls | null): Cls | null {
  if (!c || !INTENTS.includes(c.intent) || typeof c.difficulty !== "number") return null;
  return { ...c, skin: Array.isArray(c.skin) ? c.skin : [], query: c.query ?? "" };
}

// ---------- mock (AI_MODE=mock): 실제 모델 대신 규칙으로 같은 형식의 JSON 생성 ----------
function mockClassify(text: string): Cls {
  const t = text.toLowerCase();
  const skin = [["sensitive", /sensitive|민감/], ["dry", /dry|건성|건조/], ["oily", /oily|지성/], ["combination", /combination|복합/]].filter(([, re]) => (re as RegExp).test(t)).map(([s]) => s as string);
  const tone = /warm|웜/.test(t) ? "warm" : /cool|쿨/.test(t) ? "cool" : null;
  const category = ["cleanser", "toner", "serum", "moisturizer", "sunscreen", "mask"].find((c) => t.includes(c)) ?? (/cream/.test(t) ? "moisturizer" : /lip|tint/.test(t) ? "lip" : /blush|cheek/.test(t) ? "cheek" : /cushion|foundation/.test(t) ? "base" : /eye|shadow/.test(t) ? "eye" : /sun|spf/.test(t) ? "sunscreen" : null);
  const intent: Intent = isUpset(t) ? "complaint" : /compare|vs\.?|which (one|is better)|비교/.test(t) ? "compare" : /lip|tint|blush|cushion|shade|\btone\b|foundation|\beye/.test(t) && looksComplex(t) ? "shade" : looksComplex(t) ? "routine" : /stock|price|how much|available|재고|가격/.test(t) ? "stock_price" : category ? "product_search" : "other";
  const difficulty = intent === "complaint" ? 3 : ["routine", "shade", "compare"].includes(intent) ? 2 : intent === "other" ? 1 : 0;
  return { intent, difficulty, category, skin, tone, concern: ["acne", "redness", "hydration", "pores", "brightening"].find((c) => t.includes(c)) ?? null, query: text.slice(0, 60) };
}
function mockLow(c: Cls, ps: Product[]) {
  if (c.intent === "other") return { answer: "I can help with orders, shipping, returns, product stock and personalized recommendations. What are you looking for?", product_ids: [] };
  if (!ps.length) return { answer: "I couldn't find a match in stock right now. Want me to check something similar?", product_ids: [] };
  const top = ps[0];
  return c.intent === "stock_price"
    ? { answer: `${top.name} is in stock (${top.stock} left) for $${(top.price * (1 - top.salePercent / 100)).toFixed(2)}.`, product_ids: [top.id] }
    : { answer: `Here are ${Math.min(3, ps.length)} picks${c.category ? ` in ${c.category}` : ""} our customers love.`, product_ids: ps.slice(0, 3).map((p) => p.id) };
}
function mockHigh(c: Cls, mat: Record<string, unknown>, ps: Product[]) {
  const cust = mat.customer as { skin: string; tone: string } | null;
  if (c.intent === "complaint") return { answer: `I'm so sorry about that. I've opened a case${mat.order ? ` for order ${(mat.order as { id: string }).id}` : ""} and we'll send a free replacement, or a full refund if you prefer. If your skin feels irritated, please stop using it and rinse with cool water.`, product_ids: [], need_info: null, action: "replacement" };
  if (c.intent === "routine" && !c.skin.length && !cust && !mat.skin_type) return { answer: "", product_ids: [], need_info: "skin_type", action: null };
  if (c.intent === "shade") {
    const tone = c.tone ?? cust?.tone ?? "neutral";
    return { answer: `For a ${tone} undertone, these shades look the most natural. ${tone === "warm" ? "Coral, peach and brick tones bring out your warmth." : tone === "cool" ? "Rose, berry and mauve keep your skin looking clear." : "You can go either way, so pick by mood."}`, product_ids: ps.slice(0, 3).map((p) => p.id), need_info: null, action: null };
  }
  if (c.intent === "compare") {
    const two = ps.slice(0, 2);
    return { answer: two.length === 2 ? `${two[0].name} is lighter and absorbs fast, while ${two[1].name} is richer and better for very dry patches. For ${c.skin.join(" + ") || cust?.skin || "most"} skin, use the richer one at night and the lighter one in the morning.` : "I couldn't find both products. Could you share the exact names?", product_ids: two.map((p) => p.id), need_info: null, action: null };
  }
  const skin = c.skin.length ? c.skin.join(" + ") : cust?.skin ?? "your";
  const steps = ["cleanser", "serum", "moisturizer", "sunscreen"].map((cat) => ps.find((p) => p.category === cat) ?? tools.search({ category: cat, skin: c.skin.length ? c.skin : cust ? [cust.skin] : [], limit: 1 })[0]).filter(Boolean) as Product[];
  return { answer: `Here's a simple routine for ${skin} skin: cleanse gently, apply the serum on damp skin, seal with moisturizer, and finish with sunscreen every morning. Add one new product at a time.`, product_ids: steps.map((p) => p.id), need_info: null, action: null };
}

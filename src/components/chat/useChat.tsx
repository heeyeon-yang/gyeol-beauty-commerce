"use client";
// 챗봇 상태 (드로어와 /ai 시연 화면이 같은 대화를 공유)
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useStore } from "@/components/Store";
import { answer, type ChatReply } from "@/lib/router";
import { QS, INFO, scoreSkin, routineFor, type S } from "@/lib/skin";
import { analyze, SEASON_INFO, type ToneResult } from "@/lib/color";
import { products, getProduct, SKIN_KO, TONE_KO, CONCERN_KO, type Product, type Tone, type Season } from "@/lib/data";

export type Option = { label: string; value: string };
export type Msg = {
  id: number; from: "me" | "bot"; text: string; tag?: string; image?: string; ms?: number; at?: number;
  r?: ChatReply; products?: Product[]; reasons?: Record<string, string>;
  options?: Option[]; follow?: string[];
  card?: { kind: "skin"; type: string; concern: string } | { kind: "tone"; res: ToneResult } | PhotoCard;
};
// Dify 사진 분석 결과 카드 (server/src/dify.ts가 코드 노드 출력에서 꺼내 줌)
export type PhotoCard =
  | { kind: "skinPhoto"; type: string; scores: Record<string, number>; confidence: string }
  | { kind: "colorPhoto"; season: string; undertone: string; best: { name: string; hex: string }[]; avoid: { name: string; hex: string }[]; confidence: string };
type Flow = { kind: "skin"; step: number; ans: S[] } | { kind: "tone"; ans: Tone[] } | null;

const API = process.env.NEXT_PUBLIC_CHAT_API;
const TAG: Record<string, string> = {
  FAQ: "안내", faq: "안내", "주문 조회": "주문", order: "주문", "재고·가격": "상품", stock_price: "상품", "상품 검색": "상품", product_search: "상품",
  "루틴 추천": "추천", routine: "추천", "색조 추천": "추천", shade: "추천", compare: "비교", 클레임: "상담", complaint: "상담", 접수: "접수", 기타: "안내", other: "안내", blocked: "안내",
};
const FOLLOW: Record<string, string[]> = {
  주문: ["배송비 얼마야?", "반품하고 싶어", "피부 진단 해볼래"],
  추천: ["이 중에 가성비 제일 좋은 건?", "순한 클렌저만 보여줘", "퍼스널 컬러 찾아줘"],
  상품: ["비슷한 제품 추천해줘", "건성 피부 루틴 추천해줘"],
  비교: ["둘 다 민감성에 괜찮아?", "건성 피부 루틴 추천해줘"],
  상담: ["교환으로 할게요", "환불로 할게요", "상담원 연결해줘"],
  안내: ["내 주문 어디쯤이야?", "피부 진단 해볼래", "웜톤 립 틴트 추천해줘"],
  접수: ["내 주문 어디쯤이야?", "다른 제품 추천해줘"],
  진단: ["이 루틴 중에 하나만 산다면?", "퍼스널 컬러도 찾아줘", "웜톤 립 틴트 추천해줘"],
};
// baseline: 같은 걸 Sonnet에 물었을 때 비용. 진단 문항처럼 원래 모델이 필요 없는 단계는 0
const zero = (reason: string, intent: string, baseline = 0): ChatReply => ({ route: "cache", intent, reason, text: "", tokensIn: 0, tokensOut: 0, cost: 0, baseline });
const SKIN_IN: [RegExp, string][] = [[/민감/, "sensitive"], [/건성|건조/, "dry"], [/지성|번들/, "oily"], [/복합/, "combination"]];

export function reasonFor(p: Product, ctx: { skin?: string; tone?: string; concern?: string }) {
  const bits: string[] = [];
  if (p.group === "skincare") {
    if (ctx.skin && p.skinTypes.includes(ctx.skin)) bits.push(`${SKIN_KO[ctx.skin]} 피부용`);
    else bits.push(p.skinTypes.slice(0, 2).map((s) => SKIN_KO[s]).join("·") + " 피부용");
    const c = ctx.concern && p.concerns.includes(ctx.concern) ? ctx.concern : p.concerns[0];
    if (c) bits.push(`#${CONCERN_KO[c]} 케어`);
  } else if (p.tone) {
    bits.push(`${TONE_KO[p.tone]} 컬러`);
    if (p.season) bits.push(`${SEASON_INFO[p.season as keyof typeof SEASON_INFO].title}에 잘 어울려요`);
  }
  bits.push(`리뷰 ${p.reviews.toLocaleString()}개 · 평점 ${p.rating}`);
  return bits.join(" · ");
}

export type Pending = { route?: "cache" | "small" | "large"; real: boolean } | null;
type Ctx = { msgs: Msg[]; busy: boolean; pending: Pending; ops: boolean; setOps: (v: boolean) => void; send: (t: string) => void; choose: (o: Option) => void; upload: (f: File, mode: "photo" | "barcode") => void; reset: () => void };
const C = createContext<Ctx>(null as unknown as Ctx);
export const useChat = () => useContext(C);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { member, chatSeed, clearSeed, setProfile } = useStore();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<Pending>(null);
  const [ops, setOps] = useState(false); // 시연 정보(경로·비용·응답 시간). 고객 화면에선 기본으로 숨김
  const flow = useRef<Flow>(null);
  const nid = useRef(1);
  const photoKind = useRef<"skin" | "color">("color"); // 다음 사진을 무엇으로 분석할지
  const conv = useRef<string | undefined>(undefined); // Dify 대화 ID (서버가 dify 모드일 때만 옴)
  const push = (m: Omit<Msg, "id">) => setMsgs((l) => [...l, { at: Date.now(), ...m, id: nid.current++ }]);
  const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
  const ctx = () => ({ skin: member?.skinType, tone: member?.tone });

  useEffect(() => { conv.current = undefined; }, [member?.id]); // 회원 바꾸면 새 대화
  useEffect(() => { if (chatSeed) { send(chatSeed); clearSeed(); } }, [chatSeed]); // eslint-disable-line react-hooks/exhaustive-deps

  function askSkin(step: number) {
    const q = QS[step];
    push({ from: "bot", tag: "진단", text: `**Q${step + 1}/${QS.length}** ${q.q}`, options: q.a.map(([label], i) => ({ label, value: `skin:${step}:${i}` })), r: zero("피부 진단 문항 (규칙 기반)", "진단") });
  }
  function askTone(i: number) {
    const Q = [
      { q: "손목 혈관 색은 어떤 편이에요?", a: [["초록빛", "warm"], ["파란빛·보랏빛", "cool"], ["잘 모르겠어요", "neutral"]] },
      { q: "더 잘 어울리는 액세서리는요?", a: [["골드", "warm"], ["실버", "cool"], ["둘 다", "neutral"]] },
      { q: "햇볕에 오래 있으면요?", a: [["금방 까매져요", "warm"], ["빨개졌다 돌아와요", "cool"], ["반반이에요", "neutral"]] },
    ][i];
    push({ from: "bot", tag: "진단", text: `**Q${i + 1}/3** ${Q.q}`, options: Q.a.map(([label, v]) => ({ label, value: `tone:${v}` })), r: zero("퍼스널 컬러 문항 (규칙 기반)", "진단") });
  }
  function toneResult(res: ToneResult) {
    setProfile({ tone: res.tone, season: res.season });
    const info = SEASON_INFO[res.season];
    const recs = ["lip", "cheek", "base"].map((cat) => products.filter((p) => p.category === cat && p.stock > 0 && (p.season === res.season || p.tone === res.tone)).sort((a, b) => b.rating - a.rating)[0]).filter(Boolean) as Product[];
    push({ from: "bot", tag: "진단", text: `**${info.title}**이에요. ${info.desc}`, card: { kind: "tone", res }, products: recs, reasons: Object.fromEntries(recs.map((p) => [p.id, reasonFor(p, { tone: res.tone })])), follow: FOLLOW.진단, r: zero("브라우저에서 색 값 계산 (모델 호출 없음)", "진단", 0.0021) });
  }

  async function send(text: string) {
    const t = text.trim();
    if (!t || busy) return;
    push({ from: "me", text: t });
    flow.current = null;
    if (/피부\s?(진단|타입|테스트|사진|분석)/.test(t) && !/추천/.test(t)) {
      flow.current = { kind: "skin", step: 0, ans: [] };
      if (API) { // 사진 분석은 서버(Dify) 연결 시에만
        push({ from: "bot", tag: "진단", text: "얼굴 사진을 올려주시면 유분·수분·모공·트러블·붉은기·결을 분석해 드릴게요. 사진은 분석에만 쓰고 저장하지 않아요. 7개 질문으로 알아볼 수도 있어요.", options: [{ label: "📷 사진으로 분석", value: "skin:photo" }, { label: "질문으로 할게요", value: "skin:quiz" }], r: zero("진단 시작 (규칙 기반)", "진단") });
        return;
      }
      push({ from: "bot", tag: "진단", text: "좋아요, 7개 질문으로 피부 타입을 알아볼게요. 편하게 골라주세요.", r: zero("진단 시작 (규칙 기반)", "진단") });
      askSkin(0); return;
    }
    if (/퍼스널\s?컬러|톤\s?진단|내 톤|무슨 톤/.test(t)) {
      flow.current = { kind: "tone", ans: [] };
      push({ from: "bot", tag: "진단", text: `셀카를 올려주시면 피부 톤을 바로 읽어드릴게요. ${API ? "사진은 분석에만 쓰고 저장하지 않아요." : "사진은 기기 밖으로 나가지 않아요."} 사진이 없다면 질문 3개로 알아봐도 돼요.`, options: [{ label: "📷 사진 올리기", value: "tone:photo" }, { label: "질문으로 할게요", value: "tone:quiz" }], r: zero("진단 시작 (규칙 기반)", "진단") });
      return;
    }
    setBusy(true);
    // 응답 시간: 질문을 보낸 순간부터 답이 화면에 뜨기 직전까지 실제로 잰다.
    // API 연결 시엔 Lambda + Bedrock 왕복 시간이 그대로 찍히고, 데모 모드에선 경로별 가상 지연이 들어간다.
    const t0 = performance.now();
    let r: ChatReply;
    if (API) {
      setPending({ real: true });
      try {
        const spent = msgs.reduce((a, m) => a + (m.r?.cost ?? 0), 0);
        const j = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: t, memberId: member?.id, sessionSpent: spent, conversationId: conv.current }) }).then((x) => x.json());
        if (j.conversationId) conv.current = j.conversationId;
        r = { ...j, products: (j.productIds ?? []).map(getProduct).filter(Boolean) as Product[] };
      } catch { r = { ...answer(t, member), reason: "API 연결 실패 → 브라우저 데모 라우터로 응답" }; }
    } else {
      r = answer(t, member);
      setPending({ route: r.route, real: false });
      await wait(r.route === "cache" ? 350 : r.route === "small" ? 1100 : 2300);
    }
    const ms = Math.round(performance.now() - t0);
    setPending(null);
    const tag = TAG[r.intent] ?? "안내";
    const c = { ...ctx(), skin: SKIN_IN.find(([re]) => re.test(t))?.[1] ?? member?.skinType, concern: undefined as string | undefined };
    push({ from: "bot", tag, text: r.text, r, ms, products: r.products, reasons: Object.fromEntries((r.products ?? []).map((p) => [p.id, reasonFor(p, c)])), follow: FOLLOW[tag] });
    setBusy(false);
  }

  function choose(o: Option) {
    const f = flow.current;
    push({ from: "me", text: o.label.replace("📷 ", "") });
    if (o.value === "tone:photo" || o.value === "skin:photo") { photoKind.current = o.value === "skin:photo" ? "skin" : "color"; document.getElementById("chat-photo")?.click(); return; }
    if (o.value === "skin:quiz") { flow.current = { kind: "skin", step: 0, ans: [] }; askSkin(0); return; }
    if (o.value === "tone:quiz") { flow.current = { kind: "tone", ans: [] }; askTone(0); return; }
    if (f?.kind === "skin" && o.value.startsWith("skin:")) {
      const [, step, idx] = o.value.split(":").map(Number);
      const ans = [...f.ans, QS[step].a[idx][1]];
      if (step + 1 < QS.length) { flow.current = { kind: "skin", step: step + 1, ans }; askSkin(step + 1); return; }
      const { type, concern } = scoreSkin(ans);
      setProfile({ skinType: type });
      flow.current = null;
      const routine = routineFor(type, concern).slice(0, 4);
      push({ from: "bot", tag: "진단", text: `**${INFO[type].title}** 피부예요. ${INFO[type].desc} 주요 고민은 #${CONCERN_KO[concern]}이라 그에 맞춰 루틴을 골랐어요.`, card: { kind: "skin", type, concern }, products: routine, reasons: Object.fromEntries(routine.map((p) => [p.id, reasonFor(p, { skin: type, concern })])), follow: FOLLOW.진단, r: zero("진단 채점 + 상품 필터 (규칙 기반, 모델 호출 없음)", "진단", 0.0021) });
      return;
    }
    if (f?.kind === "tone" && o.value.startsWith("tone:")) {
      const ans = [...f.ans, o.value.split(":")[1] as Tone];
      if (ans.length < 3) { flow.current = { kind: "tone", ans }; askTone(ans.length); return; }
      flow.current = null;
      const w = ans.filter((x) => x === "warm").length, c = ans.filter((x) => x === "cool").length;
      const rgb = w > c ? [228, 186, 145] : c > w ? [236, 200, 196] : [232, 192, 170];
      toneResult(analyze(new Uint8ClampedArray(400).map((_, i) => (i % 4 === 3 ? 255 : rgb[i % 4]))));
      return;
    }
    send(o.label);
  }

  // 사진 → 서버 → Dify 비전 모델. 긴 변 1024px JPEG로 줄여 보내서 이미지 토큰(=비용)을 줄인다
  async function photoToApi(im: HTMLImageElement) {
    const kind = photoKind.current; photoKind.current = "color";
    const k = Math.min(1, 1024 / Math.max(im.width, im.height));
    const cv = document.createElement("canvas"); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
    cv.getContext("2d")!.drawImage(im, 0, 0, cv.width, cv.height);
    const message = kind === "skin" ? "피부 사진 분석해 주세요" : "퍼스널 컬러 진단해 주세요";
    setBusy(true); setPending({ real: true });
    const t0 = performance.now();
    let r: ChatReply & { card?: PhotoCard };
    try {
      const j = await fetch(API!, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message, image: cv.toDataURL("image/jpeg", 0.85), memberId: member?.id, conversationId: conv.current }) }).then((x) => x.json());
      if (j.conversationId) conv.current = j.conversationId;
      r = j;
    } catch { r = { ...zero("API 연결 실패", "진단"), text: "사진 분석 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요." }; }
    const ms = Math.round(performance.now() - t0);
    setPending(null);
    if (r.card?.kind === "colorPhoto" && r.card.season) setProfile({ tone: r.card.undertone as Tone, season: r.card.season as Season });
    push({ from: "bot", tag: "진단", text: r.text, r, ms, card: r.card, follow: kind === "skin" ? ["이 피부에 맞는 세럼 추천해줘", "퍼스널 컬러도 찾아줘"] : ["웜톤 립 틴트 추천해줘", "피부 사진도 분석해줘"] });
    setBusy(false);
  }

  function upload(file: File, mode: "photo" | "barcode") {
    const url = URL.createObjectURL(file);
    push({ from: "me", text: mode === "photo" ? "사진을 보냈어요" : "바코드를 찍었어요", image: url });
    const im = new Image();
    im.onload = async () => {
      const cv = document.createElement("canvas"), w = 320, h = Math.round((im.height / im.width) * w);
      cv.width = w; cv.height = h;
      const g = cv.getContext("2d")!; g.drawImage(im, 0, 0, w, h);
      if (mode === "photo" && API) { flow.current = null; await photoToApi(im); return; }
      if (mode === "photo") { flow.current = null; await wait(600); toneResult(analyze(g.getImageData(w / 2 - 30, h * 0.55 - 30, 60, 60).data)); return; }
      // 바코드: 브라우저 BarcodeDetector가 있으면 실제 인식, 없으면 데모용으로 상품 매칭
      let code = "";
      try {
        const BD = (window as unknown as { BarcodeDetector?: new (o: object) => { detect: (s: CanvasImageSource) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
        if (BD) code = (await new BD({ formats: ["ean_13", "ean_8", "code_128", "qr_code"] }).detect(cv))[0]?.rawValue ?? "";
      } catch {}
      const seed = code ? [...code].reduce((a, ch) => a + ch.charCodeAt(0), 0) : file.size;
      const p = products.filter((x) => x.stock > 0)[seed % products.filter((x) => x.stock > 0).length];
      await wait(500);
      push({ from: "bot", tag: "상품", text: `${code ? `바코드 ${code}로` : "사진 속 바코드로"} 찾은 제품이에요. 비슷한 제품과 비교해 드릴까요?`, products: [p], reasons: { [p.id]: reasonFor(p, ctx()) }, follow: [`${p.name.split(" #")[0]} 비슷한 제품 추천해줘`, "이거 내 피부에 맞아?"], r: zero(code ? "바코드 인식 → 상품 DB 조회 (코드)" : "데모: 바코드 대신 상품 매칭 (코드)", "상품", 0.0012) });
    };
    im.src = url;
  }

  return <C.Provider value={{ msgs, busy, pending, ops, setOps, send, choose, upload, reset: () => { setMsgs([]); flow.current = null; conv.current = undefined; } }}>{children}</C.Provider>;
}

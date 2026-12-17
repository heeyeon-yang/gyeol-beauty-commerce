// AI_MODE=dify: 상담 흐름을 Dify 챗플로우(dify/*.yml)에 맡기고, 여기선 키 보관 + 결과를 사이트 형식으로 바꾸기만 한다.
// 브라우저가 Dify를 직접 부르면 앱 키가 노출되니까 꼭 이 중계 서버를 거친다.
import { config, priceOf } from "./config.js";
import type { ChatReply, ChatRequest, Route, Step } from "./pipeline.js";

// 노드 id → 경로. 같은 id를 쓰는 yml이면 모델을 바꿔도 그대로 맞는다.
const HIGH = new Set(["llm_color", "llm_skin_photo"]); // 고급 자리 (사진 판단)
const CARD_NODES = new Set(["code_color", "code_skin_photo"]); // 사진 결과 → 화면 카드 JSON
const INTENT: Record<string, string> = {
  skin: "진단", color: "진단", product: "상품 검색", info: "FAQ", order: "주문 조회", agent: "클레임", general: "기타",
};

type Ev = { event: string; conversation_id?: string; answer?: string; message?: string; data?: Record<string, any> };

export type DifyRequest = ChatRequest & { conversationId?: string; image?: string };
export type DifyReply = ChatReply & { conversationId?: string; card?: unknown };

// 사진(dataURL)을 Dify에 올리고 파일 ID를 받는다. 사진은 Dify 안에서만 쓰고 우리 쪽엔 저장하지 않음
async function uploadImage(dataUrl: string, user: string) {
  const m = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (!m) throw new Error("bad_image");
  const bin = Buffer.from(m[2], "base64");
  if (bin.length > 3_000_000) throw new Error("image_too_large");
  const fd = new FormData();
  fd.append("file", new Blob([bin], { type: m[1] }), `photo.${m[1].split("/")[1]}`);
  fd.append("user", user);
  const r = await fetch(`${config.dify.url}/files/upload`, { method: "POST", headers: { authorization: `Bearer ${config.dify.key}` }, body: fd });
  if (!r.ok) throw new Error(`dify upload ${r.status}`);
  return ((await r.json()) as { id: string }).id;
}

export async function difyChat(req: DifyRequest): Promise<DifyReply> {
  const user = req.memberId ?? "guest";
  const files = req.image ? [{ type: "image", transfer_method: "local_file", upload_file_id: await uploadImage(req.image, user) }] : [];
  const res = await fetch(`${config.dify.url}/chat-messages`, {
    method: "POST",
    headers: { authorization: `Bearer ${config.dify.key}`, "content-type": "application/json" },
    body: JSON.stringify({
      query: req.message,
      inputs: { member_id: req.memberId ?? "" },
      response_mode: "streaming", // 노드별 실행 정보를 받으려고 스트리밍 사용
      conversation_id: req.conversationId ?? "",
      user,
      files,
    }),
  });
  if (!res.ok || !res.body) throw new Error(`dify ${res.status}: ${await res.text().catch(() => "")}`);

  const steps: Step[] = [];
  let text = "", conv = req.conversationId, cls = "", products = "", card: unknown;
  const handle = (e: Ev) => {
    if (e.conversation_id) conv = e.conversation_id;
    if (e.event === "message") text += e.answer ?? "";
    if (e.event === "error") throw new Error(`dify: ${e.message}`);
    if (e.event !== "node_finished" || !e.data) return;
    const d = e.data, out = d.outputs ?? {};
    if (d.node_id === "classifier") cls = out.class_id ?? out.class_name ?? "";
    if (d.node_id === "code_products") products = String(out.result ?? "");
    if (CARD_NODES.has(d.node_id) && out.card) { try { card = JSON.parse(out.card); } catch { /* 카드 없이 글만 */ } }
    const u = out.usage ?? d.process_data?.usage;
    if (u) {
      const tin = Number(u.prompt_tokens ?? 0), tout = Number(u.completion_tokens ?? 0);
      steps.push({ stage: d.title, model: d.process_data?.model_name ?? d.node_type, note: d.node_id, tokensIn: tin, tokensOut: tout, cost: Number(u.total_price ?? 0) });
    }
  };

  // SSE 읽기: "data: {...}" 줄 단위
  const reader = res.body.getReader(), dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n\n")) >= 0) {
      const chunk = buf.slice(0, i); buf = buf.slice(i + 2);
      const line = chunk.split("\n").find((l) => l.startsWith("data:"));
      if (line) { try { handle(JSON.parse(line.slice(5))); } catch (err) { if (String(err).includes("dify:")) throw err; } }
    }
  }

  const llm = steps.filter((s) => s.tokensIn || s.tokensOut);
  const route: Route = llm.some((s) => HIGH.has(s.note)) ? "large" : llm.length ? "small" : "cache"; // LLM 없이 끝나면 고정 답변·코드
  const tin = llm.reduce((a, s) => a + s.tokensIn, 0), tout = llm.reduce((a, s) => a + s.tokensOut, 0);
  const cost = llm.reduce((a, s) => a + s.cost, 0);
  // 상품 추천 갈래면 조건 필터 결과의 상품 ID를 카드로 보여준다
  const productIds = [...new Set(products.match(/P\d{4}/g) ?? [])].slice(0, 3);
  return {
    route, intent: INTENT[cls] ?? (req.image ? "진단" : "기타"),
    reason: `Dify: ${steps.map((s) => s.stage).join(" → ") || "고정 답변"}`,
    text, productIds, tokensIn: tin, tokensOut: tout, cost,
    baseline: priceOf("high", Math.max(tin, 400), Math.max(tout, 90)), // 전부 고급 모델이었다면
    model: llm.at(-1)?.model ?? "none", steps, mode: "dify", conversationId: conv, card,
  };
}

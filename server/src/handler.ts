// AWS Lambda (API Gateway HTTP API) 진입점
import { chat } from "./pipeline.js";
import { config } from "./config.js";
import { difyChat } from "./dify.js";
import { checkLimits, mask, record } from "./limits.js";

const cors = { "access-control-allow-origin": process.env.ALLOW_ORIGIN ?? "*", "access-control-allow-headers": "content-type", "access-control-allow-methods": "POST,OPTIONS" };

export const handler = async (event: { requestContext?: { http?: { method?: string; sourceIp?: string } }; body?: string | null }) => {
  if (event.requestContext?.http?.method === "OPTIONS") return { statusCode: 204, headers: cors };
  try {
    const body = JSON.parse(event.body ?? "{}");
    const t0 = Date.now();
    const req = { message: mask(String(body.message ?? "")).slice(0, 500), memberId: body.memberId, sessionSpent: Number(body.sessionSpent ?? 0) };
    let reply;
    if (config.mode === "dify") {
      const image = typeof body.image === "string" ? body.image : undefined;
      const stop = checkLimits(event.requestContext?.http?.sourceIp ?? "local", !!image);
      if (stop) return { statusCode: 200, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify({ route: "cache", intent: "blocked", reason: "비용·속도 한도", text: stop, productIds: [], tokensIn: 0, tokensOut: 0, cost: 0, baseline: 0, model: "none", steps: [], mode: "dify" }) };
      reply = await difyChat({ ...req, conversationId: body.conversationId, image });
      record(reply.cost, !!image);
    } else reply = await chat(req);
    const latencyMs = Date.now() - t0; // 분류 + 모델 호출까지 서버 처리 시간
    // CloudWatch 경로별 지표 (EMF): 모델 단위 기본 지표만으론 경로 비교가 안 돼서 직접 남김
    console.log(JSON.stringify({ _aws: { Timestamp: Date.now(), CloudWatchMetrics: [{ Namespace: "Gyeol/Chat", Dimensions: [["Route"], ["Intent"]], Metrics: [{ Name: "Cost", Unit: "None" }, { Name: "Baseline", Unit: "None" }, { Name: "Requests", Unit: "Count" }, { Name: "LatencyMs", Unit: "Milliseconds" }] }] }, Route: reply.route, Intent: reply.intent, Cost: reply.cost, Baseline: reply.baseline, Requests: 1, LatencyMs: latencyMs }));
    return { statusCode: 200, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify({ ...reply, latencyMs }) };
  } catch (e) {
    console.error(e);
    return { statusCode: 500, headers: cors, body: JSON.stringify({ error: "chat_failed" }) };
  }
};

// Bedrock Converse 호출. AI_MODE=mock 이면 모델 대신 mock 함수 결과를 쓴다 (비용 0).
import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import { config, priceOf, type Tier } from "./config.js";

export type LlmOut = { text: string; tokensIn: number; tokensOut: number; cost: number; model: string };
let client: BedrockRuntimeClient | null = null;
const est = (s: string) => Math.ceil(s.length / 4); // 목업용 토큰 추정

export async function callModel(tier: Tier, system: string, user: string, mock: () => unknown, maxTokens = 500): Promise<LlmOut> {
  const m = config[tier];
  if (config.mode === "mock") {
    const text = JSON.stringify(mock());
    const tin = est(system + user), tout = est(text);
    return { text, tokensIn: tin, tokensOut: tout, cost: priceOf(tier, tin, tout), model: `${m.name} (mock)` };
  }
  if (!m.id) throw new Error(`${tier.toUpperCase()}_MODEL_ID is not set`);
  client ??= new BedrockRuntimeClient({ region: config.region });
  const res = await client.send(new ConverseCommand({
    modelId: m.id,
    system: [{ text: system }],
    messages: [{ role: "user", content: [{ text: user }] }],
    inferenceConfig: { maxTokens, temperature: tier === "low" ? 0 : 0.3 },
  }));
  const text = res.output?.message?.content?.map((c) => c.text ?? "").join("") ?? "";
  const tin = res.usage?.inputTokens ?? 0, tout = res.usage?.outputTokens ?? 0;
  return { text, tokensIn: tin, tokensOut: tout, cost: priceOf(tier, tin, tout), model: m.name };
}

// 모델이 ```json ... ``` 으로 감싸거나 앞뒤에 말을 붙여도 JSON만 뽑기
export function parseJson<T>(text: string): T | null {
  const s = text.indexOf("{"), e = text.lastIndexOf("}");
  if (s < 0 || e < s) return null;
  try { return JSON.parse(text.slice(s, e + 1)) as T; } catch { return null; }
}

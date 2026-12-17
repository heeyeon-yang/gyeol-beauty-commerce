const env = (k: string, d = "") => process.env[k] ?? d;
const num = (k: string, d: number) => Number(process.env[k] ?? d);

export const config = {
  mode: env("AI_MODE", "mock") as "mock" | "bedrock" | "dify",
  region: env("AWS_REGION", "ap-northeast-2"),
  low: { id: env("LOW_MODEL_ID"), name: "Claude Haiku 5.5", in: num("LOW_PRICE_IN", 1), out: num("LOW_PRICE_OUT", 5) },
  high: { id: env("HIGH_MODEL_ID"), name: "Claude Sonnet 5", in: num("HIGH_PRICE_IN", 3), out: num("HIGH_PRICE_OUT", 15) },
  sessionBudget: num("SESSION_BUDGET_USD", 0.05),
  port: num("PORT", 8787),
  // AI_MODE=dify일 때: Dify 앱 API 키(앱 > API 접근)와 주소. 키는 이 서버에만 둔다
  // 시연 비용 안전장치 (Dify 모드). 하루 한도는 Bedrock 실제 청구가 아니라 응답의 토큰 비용 합계 기준
  limits: { dailyUsd: num("DAILY_BUDGET_USD", 1), dailyPhotos: num("DAILY_PHOTO_LIMIT", 50), perMinute: num("RATE_PER_MINUTE", 15) },
  dify: { url: env("DIFY_API_URL", "http://localhost/v1"), key: env("DIFY_API_KEY") },
};
export type Tier = "low" | "high";
export const priceOf = (t: Tier, tin: number, tout: number) => (tin * config[t].in + tout * config[t].out) / 1e6;

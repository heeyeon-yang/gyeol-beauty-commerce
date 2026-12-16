const env = (k: string, d = "") => process.env[k] ?? d;
const num = (k: string, d: number) => Number(process.env[k] ?? d);

export const config = {
  mode: env("AI_MODE", "mock") as "mock" | "bedrock",
  region: env("AWS_REGION", "ap-northeast-2"),
  low: { id: env("LOW_MODEL_ID"), name: "Claude Haiku 5.5", in: num("LOW_PRICE_IN", 1), out: num("LOW_PRICE_OUT", 5) },
  high: { id: env("HIGH_MODEL_ID"), name: "Claude Sonnet 5", in: num("HIGH_PRICE_IN", 3), out: num("HIGH_PRICE_OUT", 15) },
  sessionBudget: num("SESSION_BUDGET_USD", 0.05),
  port: num("PORT", 8787),
};
export type Tier = "low" | "high";
export const priceOf = (t: Tier, tin: number, tout: number) => (tin * config[t].in + tout * config[t].out) / 1e6;

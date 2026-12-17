// 시연 비용 안전장치 + 개인정보 가림. 메모리 카운터라 로컬·Lambda 한 인스턴스 기준
// (실서비스면 DynamoDB 카운터 + API Gateway/WAF 속도 제한으로 옮김)
import { config } from "./config.js";

const day = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); // KST 날짜
let spent = { day: day(), usd: 0, photos: 0 };
const hits = new Map<string, number[]>();

export function checkLimits(ip: string, hasImage: boolean): string | null {
  if (spent.day !== day()) spent = { day: day(), usd: 0, photos: 0 };
  const now = Date.now(), list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (list.length >= config.limits.perMinute) return "질문이 너무 빠르게 들어오고 있어요. 잠시 후 다시 물어봐 주세요.";
  list.push(now); hits.set(ip, list);
  if (spent.usd >= config.limits.dailyUsd) return "오늘 준비된 AI 상담량을 다 썼어요. 내일 다시 이용해 주세요. 급한 문의는 상담원(평일 09:00~18:00)에게 남겨 주세요.";
  if (hasImage && spent.photos >= config.limits.dailyPhotos) return "오늘 사진 분석 가능 횟수를 다 썼어요. 질문으로 하는 진단은 계속 이용하실 수 있어요.";
  return null;
}
export function record(usd: number, hasImage: boolean) {
  spent.usd += usd;
  if (hasImage) spent.photos += 1;
}
export const usage = () => ({ ...spent, limitUsd: config.limits.dailyUsd });

// 전화번호·이메일·카드번호·주민번호는 모델에 보내기 전에 코드로 가린다 (LLM에 맡기지 않음)
export const mask = (t: string) => t
  .replace(/\b\d{6}-?[1-4]\d{6}\b/g, "******-*******")
  .replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, "****-****-****-****")
  .replace(/\b01[016789][- ]?\d{3,4}[- ]?\d{4}\b/g, "010-****-****")
  .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "***@***");

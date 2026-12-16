// 피부 진단 문항·채점 (페이지와 챗봇이 같이 씀). 규칙 기반이라 AI 비용 0
import { products } from "@/lib/data";

// 점수 규칙 기반 진단: 모델 호출 없음 (비용 0)
export type S = { dry?: number; oily?: number; sens?: number; c?: string };
export const QS: { q: string; a: [string, S][] }[] = [
  { q: "세안하고 한 시간쯤 지나면 피부가…", a: [["당기고 건조해요", { dry: 2 }], ["편안해요", {}], ["이마랑 코만 번들거려요", { oily: 1, dry: 0.5 }], ["전체적으로 번들거려요", { oily: 2 }]] },
  { q: "오후가 되면 T존은…", a: [["보송하거나 각질이 일어요", { dry: 1.5 }], ["아침이랑 비슷해요", {}], ["살짝 번들거려요", { oily: 1 }], ["유분이 많이 올라와요", { oily: 2 }]] },
  { q: "모공은 어떤 편인가요?", a: [["거의 안 보여요", { dry: 1 }], ["작은 편이에요", {}], ["코 주변만 보여요", { oily: 1 }], ["전체적으로 넓어요", { oily: 2, c: "pores" }]] },
  { q: "새 제품을 쓰면 피부가…", a: [["별 반응 없어요", {}], ["가끔 가려워요", { sens: 1 }], ["붉어지거나 따가워요", { sens: 2, c: "redness" }]] },
  { q: "트러블은 얼마나 자주 나요?", a: [["거의 없어요", {}], ["생리 전이나 스트레스 받을 때", { oily: 0.5, c: "acne" }], ["자주 나요", { oily: 1, c: "acne" }]] },
  { q: "가장 신경 쓰이는 건?", a: [["칙칙함", { c: "brightening" }], ["건조함", { dry: 1, c: "hydration" }], ["잔주름·탄력", { c: "anti-aging" }], ["붉은기", { sens: 1, c: "redness" }]] },
  { q: "주로 지내는 환경은?", a: [["건조한 실내·에어컨", { dry: 1 }], ["무난해요", {}], ["덥고 습해요", { oily: 1 }]] },
];
export const INFO: Record<string, { title: string; en: string; desc: string; hue: string }> = {
  dry: { title: "건성", en: "Dry", desc: "유분이 적어서 수분이 빨리 날아가요. 세라마이드, 리치한 크림이 잘 맞고 거품 많은 클렌저는 피하는 게 좋아요.", hue: "#f2c9a8" },
  oily: { title: "지성", en: "Oily", desc: "유분이 많은 편이에요. 가벼운 젤 제형, 나이아신아마이드, 순한 BHA로 번들거림과 모공을 관리해요.", hue: "#9fd4c4" },
  combination: { title: "복합성", en: "Combination", desc: "T존은 번들, 볼은 건조해요. 전체는 가볍게 바르고 건조한 부위만 보습을 한 겹 더해요.", hue: "#b7bdf0" },
  sensitive: { title: "민감성", en: "Sensitive", desc: "피부 장벽이 쉽게 예민해져요. 단계는 짧게, 무향 제품 위주로, 시카·오트 성분을 추천해요.", hue: "#f0b3c2" },
  normal: { title: "중성", en: "Normal", desc: "균형이 잘 잡힌 피부예요. 선크림을 꼭 챙기고, 가장 신경 쓰이는 고민 하나에 집중해요.", hue: "#9fd4e6" },
};


export function scoreSkin(ans: S[]) {
  const t = ans.reduce<{ dry: number; oily: number; sens: number }>((a, s) => ({ dry: a.dry + (s.dry ?? 0), oily: a.oily + (s.oily ?? 0), sens: a.sens + (s.sens ?? 0) }), { dry: 0, oily: 0, sens: 0 });
  const type = t.sens >= 3 ? "sensitive" : t.oily >= 4 && t.dry >= 1.5 ? "combination" : t.oily >= 4 ? "oily" : t.dry >= 3 ? "dry" : t.oily >= 2 && t.dry >= 1 ? "combination" : "normal";
  const concern = ans.map((s) => s.c).filter(Boolean).at(-1) ?? "hydration";
  return { type, concern: concern as string };
}

export function routineFor(type: string, concern: string) {
  return ["cleanser", "toner", "serum", "moisturizer", "sunscreen"].map((c) =>
    products.filter((p) => p.category === c && p.stock > 0 && p.skinTypes.includes(type)).sort((a, b) => (b.concerns.includes(concern) ? 1 : 0) - (a.concerns.includes(concern) ? 1 : 0) || b.rating - a.rating)[0]
  ).filter(Boolean) as typeof products;
}

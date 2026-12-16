"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/components/Store";
import { products, CONCERN_KO } from "@/lib/data";
import { GlassOrb, Orbit } from "@/components/Decor";

// 점수 규칙 기반 진단: 모델 호출 없음 (비용 0)
type S = { dry?: number; oily?: number; sens?: number; c?: string };
const QS: { q: string; a: [string, S][] }[] = [
  { q: "세안하고 한 시간쯤 지나면 피부가…", a: [["당기고 건조해요", { dry: 2 }], ["편안해요", {}], ["이마랑 코만 번들거려요", { oily: 1, dry: 0.5 }], ["전체적으로 번들거려요", { oily: 2 }]] },
  { q: "오후가 되면 T존은…", a: [["보송하거나 각질이 일어요", { dry: 1.5 }], ["아침이랑 비슷해요", {}], ["살짝 번들거려요", { oily: 1 }], ["유분이 많이 올라와요", { oily: 2 }]] },
  { q: "모공은 어떤 편인가요?", a: [["거의 안 보여요", { dry: 1 }], ["작은 편이에요", {}], ["코 주변만 보여요", { oily: 1 }], ["전체적으로 넓어요", { oily: 2, c: "pores" }]] },
  { q: "새 제품을 쓰면 피부가…", a: [["별 반응 없어요", {}], ["가끔 가려워요", { sens: 1 }], ["붉어지거나 따가워요", { sens: 2, c: "redness" }]] },
  { q: "트러블은 얼마나 자주 나요?", a: [["거의 없어요", {}], ["생리 전이나 스트레스 받을 때", { oily: 0.5, c: "acne" }], ["자주 나요", { oily: 1, c: "acne" }]] },
  { q: "가장 신경 쓰이는 건?", a: [["칙칙함", { c: "brightening" }], ["건조함", { dry: 1, c: "hydration" }], ["잔주름·탄력", { c: "anti-aging" }], ["붉은기", { sens: 1, c: "redness" }]] },
  { q: "주로 지내는 환경은?", a: [["건조한 실내·에어컨", { dry: 1 }], ["무난해요", {}], ["덥고 습해요", { oily: 1 }]] },
];
const INFO: Record<string, { title: string; en: string; desc: string; hue: string }> = {
  dry: { title: "건성", en: "Dry", desc: "유분이 적어서 수분이 빨리 날아가요. 세라마이드, 리치한 크림이 잘 맞고 거품 많은 클렌저는 피하는 게 좋아요.", hue: "#f2c9a8" },
  oily: { title: "지성", en: "Oily", desc: "유분이 많은 편이에요. 가벼운 젤 제형, 나이아신아마이드, 순한 BHA로 번들거림과 모공을 관리해요.", hue: "#9fd4c4" },
  combination: { title: "복합성", en: "Combination", desc: "T존은 번들, 볼은 건조해요. 전체는 가볍게 바르고 건조한 부위만 보습을 한 겹 더해요.", hue: "#b7bdf0" },
  sensitive: { title: "민감성", en: "Sensitive", desc: "피부 장벽이 쉽게 예민해져요. 단계는 짧게, 무향 제품 위주로, 시카·오트 성분을 추천해요.", hue: "#f0b3c2" },
  normal: { title: "중성", en: "Normal", desc: "균형이 잘 잡힌 피부예요. 선크림을 꼭 챙기고, 가장 신경 쓰이는 고민 하나에 집중해요.", hue: "#9fd4e6" },
};

export default function SkinTest() {
  const { setProfile, ask } = useStore();
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState<S[]>([]);
  const done = step >= QS.length;

  let type = "normal", concern = "hydration";
  if (done) {
    const t = ans.reduce<{ dry: number; oily: number; sens: number }>((a, s) => ({ dry: a.dry + (s.dry ?? 0), oily: a.oily + (s.oily ?? 0), sens: a.sens + (s.sens ?? 0) }), { dry: 0, oily: 0, sens: 0 });
    type = t.sens >= 3 ? "sensitive" : t.oily >= 4 && t.dry >= 1.5 ? "combination" : t.oily >= 4 ? "oily" : t.dry >= 3 ? "dry" : t.oily >= 2 && t.dry >= 1 ? "combination" : "normal";
    concern = ans.map((s) => s.c).filter(Boolean).at(-1) ?? "hydration";
  }
  const routine = ["cleanser", "toner", "serum", "moisturizer", "sunscreen"].map((c) =>
    products.filter((p) => p.category === c && p.stock > 0 && p.skinTypes.includes(type)).sort((a, b) => (b.concerns.includes(concern) ? 1 : 0) - (a.concerns.includes(concern) ? 1 : 0) || b.rating - a.rating)[0]
  ).filter(Boolean);

  const choose = (s: S) => {
    const n = [...ans.slice(0, step), s]; setAns(n); setStep(step + 1);
    if (step + 1 === QS.length) setTimeout(() => window.scrollTo({ top: 0 }), 0);
  };
  const info = INFO[type];

  return (
    <div className="mx-auto max-w-[1280px] px-4 md:px-8 pt-12">
      {!done ? (
        <div className="max-w-2xl mx-auto">
          <p className="label text-cobalt">Skin Test · {String(step + 1).padStart(2, "0")} / {String(QS.length).padStart(2, "0")}</p>
          <div className="mt-4 h-1 rounded-full bg-ice overflow-hidden"><div className="h-full bg-cobalt transition-all" style={{ width: `${(step / QS.length) * 100}%` }} /></div>
          <h1 className="mt-12 font-serif text-[32px] md:text-[42px] leading-tight">{QS[step].q}</h1>
          <div className="mt-8 grid gap-3">
            {QS[step].a.map(([label, s]) => (
              <button key={label} onClick={() => choose(s)} className="h-16 rounded-2xl border border-line text-left px-6 text-[17px] hover:border-cobalt hover:bg-ice transition">{label}</button>
            ))}
          </div>
          {step > 0 && <button onClick={() => setStep(step - 1)} className="mt-6 text-sm text-sub flex items-center gap-1"><ArrowLeft size={16} />이전</button>}
        </div>
      ) : (
        <>
          <section className="relative overflow-hidden rounded-[32px] p-8 md:p-14 grid md:grid-cols-[1.3fr_1fr] gap-8 items-center bg-gradient-to-br from-white via-ice to-mist">
            <Orbit className="absolute -right-40 -top-20 w-[900px] text-cobalt/25" />
            <GlassOrb className="absolute right-[6%] bottom-[8%] w-40 h-40 float" hue={info.hue} />
            <div>
              <p className="eyebrow text-cobalt text-[22px]">Your skin is {info.en}.</p>
              <h1 className="mt-2 font-serif text-[56px] md:text-[80px] leading-none">{info.title}</h1>
              <p className="mt-5 text-[17px] leading-relaxed max-w-lg">{info.desc}</p>
              <p className="mt-4 text-sm">주요 고민 <b>#{CONCERN_KO[concern]}</b></p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button onClick={() => { setProfile({ skinType: type }); ask(`${info.title} 피부고 ${CONCERN_KO[concern]} 고민이 있어. 루틴 추천해줘`); }} className="h-12 px-6 rounded-full bg-cobalt text-white font-semibold hover:bg-cobalt-dark">AI에게 루틴 상담받기</button>
                <button onClick={() => { setStep(0); setAns([]); }} className="h-12 px-5 rounded-full glass font-semibold flex items-center gap-2"><RefreshCw size={16} />다시 하기</button>
              </div>
            </div>
            <div className="relative grid grid-cols-3 gap-3 text-center">
              {[["유분", type === "oily" ? 85 : type === "combination" ? 60 : type === "dry" ? 20 : 45], ["수분", type === "dry" ? 25 : type === "sensitive" ? 40 : 65], ["민감도", type === "sensitive" ? 85 : 30]].map(([k, v]) => (
                <div key={k} className="glass rounded-2xl p-4">
                  <div className="mx-auto h-24 w-6 rounded-full bg-white overflow-hidden flex items-end"><div className="w-full bg-gradient-to-t from-cobalt to-aqua rounded-full" style={{ height: `${v}%` }} /></div>
                  <p className="mt-2 text-sm font-semibold">{k}</p><p className="text-xs text-sub">{v}%</p>
                </div>
              ))}
            </div>
          </section>
          <section className="mt-14">
            <p className="eyebrow text-cobalt text-[20px]">Your routine</p>
            <h2 className="mt-1 font-serif text-[32px] md:text-[40px]">{routine.length}단계 맞춤 루틴</h2>
            <p className="text-sub mt-2">{info.title} 피부 기준으로 고르고, #{CONCERN_KO[concern]} 고민에 맞는 제품을 앞에 뒀어요.</p>
            <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
              {routine.map((p, i) => <div key={p!.id}><p className="label text-cobalt mb-2">Step {String(i + 1).padStart(2, "0")}</p><ProductCard p={p!} /></div>)}
            </div>
            <p className="mt-6 text-xs text-sub">규칙 기반 결과라 AI 비용이 들지 않아요. 의학적 진단은 아니에요.</p>
          </section>
        </>
      )}
      <p className="mt-16 text-center text-sm"><Link href="/color-match/" className="underline">메이크업 컬러도 궁금하다면 퍼스널 컬러 찾기</Link></p>
    </div>
  );
}

"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/components/Store";
import { CONCERN_KO } from "@/lib/data";
import { GlassOrb, Orbit } from "@/components/Decor";

import { QS, INFO, scoreSkin, routineFor, type S } from "@/lib/skin";

export default function SkinTest() {
  const { setProfile, ask } = useStore();
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState<S[]>([]);
  const done = step >= QS.length;

  const { type, concern } = done ? scoreSkin(ans) : { type: "normal", concern: "hydration" };
  const routine = routineFor(type, concern);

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
          <h1 className="mt-12 font-bold tracking-[-0.03em] text-[32px] md:text-[42px] leading-tight">{QS[step].q}</h1>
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
              <p className="eyebrow text-cobalt text-[15px]">Your skin is {info.en}.</p>
              <h1 className="mt-2 font-bold tracking-[-0.03em] text-[56px] md:text-[80px] leading-none">{info.title}</h1>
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
            <p className="eyebrow text-cobalt text-[15px]">Your routine</p>
            <h2 className="mt-1 font-bold tracking-[-0.03em] text-[32px] md:text-[40px]">{routine.length}단계 맞춤 루틴</h2>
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

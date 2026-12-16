"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/components/Store";
import { products } from "@/lib/data";

// 점수 규칙 기반 진단: 모델 호출 없음 (비용 0)
type S = { dry?: number; oily?: number; sens?: number; c?: string };
const QS: { q: string; a: [string, S][] }[] = [
  { q: "An hour after washing your face, your skin feels…", a: [["Tight and dry", { dry: 2 }], ["Comfortable", {}], ["Oily on the forehead and nose", { oily: 1, dry: 0.5 }], ["Shiny all over", { oily: 2 }]] },
  { q: "By the afternoon, your T-zone is…", a: [["Matte, maybe flaky", { dry: 1.5 }], ["About the same", {}], ["A little shiny", { oily: 1 }], ["Very greasy", { oily: 2 }]] },
  { q: "How do your pores look?", a: [["Barely visible", { dry: 1 }], ["Small", {}], ["Visible on the nose", { oily: 1 }], ["Large, all over", { oily: 2, c: "pores" }]] },
  { q: "New products make your skin…", a: [["Fine, nothing happens", {}], ["Sometimes itchy", { sens: 1 }], ["Red or stinging", { sens: 2, c: "redness" }]] },
  { q: "How often do you get breakouts?", a: [["Almost never", {}], ["Around my period or stress", { oily: 0.5, c: "acne" }], ["Often", { oily: 1, c: "acne" }]] },
  { q: "What bothers you most?", a: [["Dullness", { c: "brightening" }], ["Dryness", { dry: 1, c: "hydration" }], ["Fine lines", { c: "anti-aging" }], ["Redness", { sens: 1, c: "redness" }]] },
  { q: "Where do you spend most days?", a: [["Dry, cold air or AC", { dry: 1 }], ["Mild climate", {}], ["Hot and humid", { oily: 1 }]] },
];
const INFO: Record<string, { title: string; desc: string; bg: string }> = {
  dry: { title: "Dry", desc: "Your skin makes less oil, so it loses water fast. Look for ceramides and rich creams, and skip foaming cleansers.", bg: "#fde7d8" },
  oily: { title: "Oily", desc: "Your skin makes plenty of oil. Light gels, niacinamide and a gentle BHA keep shine and pores in check.", bg: "#e3efe6" },
  combination: { title: "Combination", desc: "Oily T-zone, drier cheeks. Use a light base layer everywhere and add moisture only where you need it.", bg: "#eee7f7" },
  sensitive: { title: "Sensitive", desc: "Your barrier reacts easily. Keep the routine short, fragrance-free, and lean on cica, oat and panthenol.", bg: "#fbe1e6" },
  normal: { title: "Normal", desc: "Balanced and low-maintenance. Focus on sunscreen and one active for your main concern.", bg: "#f3ede2" },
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
    <div className="mx-auto max-w-[1240px] px-4 md:px-6 pt-10">
      {!done ? (
        <div className="max-w-2xl mx-auto">
          <p className="text-sm font-semibold text-rose">Skin Test · {step + 1} of {QS.length}</p>
          <div className="mt-3 h-1.5 rounded-full bg-cream overflow-hidden"><div className="h-full bg-rose transition-all" style={{ width: `${(step / QS.length) * 100}%` }} /></div>
          <h1 className="mt-10 text-[30px] md:text-[38px] font-extrabold leading-tight tracking-tight">{QS[step].q}</h1>
          <div className="mt-8 grid gap-3">
            {QS[step].a.map(([label, s]) => (
              <button key={label} onClick={() => choose(s)} className="h-16 rounded-2xl border border-line text-left px-6 text-[17px] font-semibold hover:border-ink hover:bg-cream transition">{label}</button>
            ))}
          </div>
          {step > 0 && <button onClick={() => setStep(step - 1)} className="mt-6 text-sm text-sub flex items-center gap-1"><ArrowLeft size={16} />Back</button>}
        </div>
      ) : (
        <>
          <section className="rounded-[32px] p-8 md:p-14 grid md:grid-cols-[1.3fr_1fr] gap-8 items-center" style={{ background: info.bg }}>
            <div>
              <p className="font-semibold text-sub">Your skin type</p>
              <h1 className="mt-2 text-[52px] md:text-[72px] font-extrabold leading-none tracking-[-0.04em]">{info.title}</h1>
              <p className="mt-5 text-[17px] leading-relaxed max-w-lg">{info.desc}</p>
              <p className="mt-4 text-sm">Main concern: <b className="capitalize">{concern}</b></p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button onClick={() => { setProfile({ skinType: type }); ask(`Recommend a routine for ${type} skin, my main concern is ${concern}`); }} className="h-12 px-6 rounded-full bg-ink text-white font-semibold hover:bg-rose">Ask AI about my routine</button>
                <button onClick={() => { setStep(0); setAns([]); }} className="h-12 px-5 rounded-full bg-white/70 font-semibold flex items-center gap-2"><RefreshCw size={16} />Retake</button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              {[["Oil", type === "oily" ? 85 : type === "combination" ? 60 : type === "dry" ? 20 : 45], ["Hydration", type === "dry" ? 25 : type === "sensitive" ? 40 : 65], ["Sensitivity", type === "sensitive" ? 85 : 30]].map(([k, v]) => (
                <div key={k} className="bg-white/70 rounded-2xl p-4">
                  <div className="mx-auto h-24 w-6 rounded-full bg-white overflow-hidden flex items-end"><div className="w-full bg-ink rounded-full" style={{ height: `${v}%` }} /></div>
                  <p className="mt-2 text-sm font-semibold">{k}</p><p className="text-xs text-sub">{v}%</p>
                </div>
              ))}
            </div>
          </section>
          <section className="mt-14">
            <h2 className="text-[30px] font-extrabold tracking-tight">Your {routine.length}-step routine</h2>
            <p className="text-sub mt-1">Picked for {info.title.toLowerCase()} skin, prioritising {concern}.</p>
            <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
              {routine.map((p, i) => <div key={p!.id}><p className="text-xs font-bold text-rose mb-2">STEP {i + 1}</p><ProductCard p={p!} /></div>)}
            </div>
            <p className="mt-6 text-xs text-sub">Rule-based result, no AI call needed. Not a medical diagnosis.</p>
          </section>
        </>
      )}
      <p className="mt-16 text-center text-sm"><Link href="/color-match/" className="underline">Want makeup shades too? Try Color Match</Link></p>
    </div>
  );
}

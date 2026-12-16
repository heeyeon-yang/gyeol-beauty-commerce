"use client";
import { useRef, useState } from "react";
import { Upload, MousePointerClick } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/components/Store";
import { analyze, SEASON_INFO, type ToneResult } from "@/lib/color";
import { products, TONE_KO, type Tone } from "@/lib/data";
import { Orbit, GlassOrb } from "@/components/Decor";

const SAMPLES = [
  { label: "밝은 웜", rgb: [236, 196, 160] }, { label: "밝은 쿨", rgb: [238, 204, 196] },
  { label: "중간 웜", rgb: [205, 150, 105] }, { label: "깊은 쿨", rgb: [140, 96, 88] },
];
const QUIZ: { q: string; a: [string, Tone][] }[] = [
  { q: "손목 혈관 색은?", a: [["초록빛", "warm"], ["파란빛·보랏빛", "cool"], ["잘 모르겠어요", "neutral"]] },
  { q: "더 잘 어울리는 액세서리는?", a: [["골드", "warm"], ["실버", "cool"], ["둘 다", "neutral"]] },
  { q: "햇볕에 오래 있으면?", a: [["금방 까매져요", "warm"], ["빨개졌다 돌아와요", "cool"], ["반반이에요", "neutral"]] },
];

export default function ColorMatch() {
  const { setProfile, ask } = useStore();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [img, setImg] = useState<string | null>(null);
  const [res, setRes] = useState<ToneResult | null>(null);
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  const [quiz, setQuiz] = useState<Tone[]>([]);

  const finish = (r: ToneResult) => { setRes(r); setProfile({ tone: r.tone, season: r.season }); setTimeout(() => document.getElementById("result")?.scrollIntoView({ behavior: "smooth" }), 50); };
  const onFile = (f?: File) => {
    if (!f) return;
    const url = URL.createObjectURL(f); setImg(url); setRes(null); setPoint(null);
    const im = new Image();
    im.onload = () => {
      const c = canvas.current!, w = 480, h = Math.round((im.height / im.width) * w);
      c.width = w; c.height = h; c.getContext("2d")!.drawImage(im, 0, 0, w, h);
      sample(w / 2, h * 0.55); // 기본값: 얼굴 중앙 아래쪽 (볼 높이)
    };
    im.src = url;
  };
  const sample = (x: number, y: number) => {
    const c = canvas.current!, s = 30;
    setPoint({ x: x / c.width, y: y / c.height });
    finish(analyze(c.getContext("2d")!.getImageData(Math.max(0, x - s), Math.max(0, y - s), s * 2, s * 2).data));
  };
  const fromRgb = (rgb: number[]) => { setImg(null); const px = new Uint8ClampedArray(400).map((_, i) => (i % 4 === 3 ? 255 : rgb[i % 4])); finish(analyze(px)); };
  const answerQuiz = (t: Tone) => {
    const n = [...quiz, t]; setQuiz(n);
    if (n.length === QUIZ.length) {
      const w = n.filter((x) => x === "warm").length, c = n.filter((x) => x === "cool").length;
      fromRgb(w > c ? [228, 186, 145] : c > w ? [236, 200, 196] : [232, 192, 170]); setQuiz([]);
    }
  };

  const info = res && SEASON_INFO[res.season];
  const pick = (cat: string) => products.filter((p) => p.category === cat && p.stock > 0 && (p.season === res?.season || p.tone === res?.tone)).sort((a, b) => b.rating - a.rating)[0];
  const recs = res ? ["lip", "cheek", "base", "eye"].map(pick).filter(Boolean) : [];

  return (
    <div className="mx-auto max-w-[1280px] px-4 md:px-8 pt-12">
      <div className="grid md:grid-cols-2 gap-10 items-start">
        <div>
          <p className="eyebrow text-cobalt text-[15px]">Find your color.</p>
          <h1 className="mt-2 font-bold tracking-[-0.03em] text-[38px] md:text-[52px] leading-[1.15]">내 피부에 맞는<br />컬러 찾기</h1>
          <p className="mt-5 text-sub text-[17px] leading-relaxed max-w-md">자연광에서 필터 없이 찍은 셀카를 올려주세요. 피부 톤은 브라우저 안에서 바로 계산하고, 사진은 기기 밖으로 나가지 않아요.</p>
          <label className="mt-9 flex flex-col items-center justify-center gap-2 h-44 rounded-[24px] border border-dashed border-cobalt/40 hover:border-cobalt cursor-pointer bg-ice transition">
            <Upload className="text-cobalt" /><span className="font-semibold">셀카 올리기</span><span className="text-xs text-sub">JPG, PNG</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          <p className="mt-7 text-sm font-semibold">사진이 없다면 샘플 톤으로 해보기</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {SAMPLES.map((s) => (
              <button key={s.label} onClick={() => fromRgb(s.rgb)} className="h-10 pl-1.5 pr-4 rounded-full border border-line flex items-center gap-2 text-sm hover:border-cobalt">
                <span className="h-7 w-7 rounded-full" style={{ background: `rgb(${s.rgb})` }} />{s.label}
              </button>
            ))}
          </div>
          <div className="mt-8 rounded-[24px] bg-ice p-6">
            <p className="text-sm text-sub">질문 3개로 알아보기 ({quiz.length}/{QUIZ.length})</p>
            <p className="mt-2 font-bold tracking-[-0.03em] text-[22px]">{QUIZ[quiz.length].q}</p>
            <div className="mt-3 flex flex-wrap gap-2">{QUIZ[quiz.length].a.map(([l, t]) => <button key={l} onClick={() => answerQuiz(t)} className="h-10 px-4 rounded-full bg-white text-sm hover:bg-cobalt hover:text-white transition">{l}</button>)}</div>
          </div>
        </div>
        <div className={`rounded-[32px] overflow-hidden bg-gradient-to-br from-white via-ice to-mist relative ${img ? "" : "aspect-[4/5] grid place-items-center"}`}>
          {!img && <Orbit className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] text-cobalt/25" />}
          <canvas ref={canvas} className={img ? "w-full cursor-crosshair" : "hidden"}
            onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); sample(((e.clientX - r.left) / r.width) * e.currentTarget.width, ((e.clientY - r.top) / r.height) * e.currentTarget.height); }} />
          {img && point && <span className="absolute h-10 w-10 -ml-5 -mt-5 rounded-full border-2 border-white shadow pointer-events-none" style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }} />}
          {img && <p className="absolute bottom-3 left-3 right-3 bg-white/90 rounded-xl px-3 py-2 text-xs flex gap-2 items-center"><MousePointerClick size={14} />원이 피부 위에 없으면 볼을 눌러주세요</p>}
          {!img && (
            <div className="text-center px-8">
              {res ? <span className="block mx-auto h-44 w-44 rounded-full shadow-2xl" style={{ background: `radial-gradient(circle at 30% 25%, #fff8, transparent 40%), ${res.hex}` }} /> : <GlassOrb className="mx-auto w-44 h-44 float" />}
              <p className="relative mt-6 text-sub">{res ? "샘플 피부 톤" : "사진이 여기에 보여요"}</p>
            </div>
          )}
        </div>
      </div>

      {res && info && (
        <section id="result" className="mt-16 scroll-mt-28">
          <div className="relative overflow-hidden rounded-[32px] bg-night text-white p-8 md:p-14 grid md:grid-cols-[1fr_1.2fr] gap-10 items-center">
            <Orbit className="absolute -left-40 top-0 w-[1000px] text-white/15" />
            <div className="relative">
              <p className="eyebrow text-aqua text-[15px]">You are {info.en}.</p>
              <h2 className="mt-2 font-bold tracking-[-0.03em] text-[48px] md:text-[64px] leading-none">{info.title}</h2>
              <p className="mt-4 text-white/80 text-[17px] leading-relaxed">{info.desc}</p>
              <p className="mt-4 text-sm text-white/60">언더톤 <b className="text-white">{TONE_KO[res.tone]}</b> · 밝기 <b className="text-white">{{ light: "밝음", medium: "중간", deep: "깊음" }[res.depth]}</b> · 피부색 <span className="inline-block align-middle h-4 w-4 rounded-full" style={{ background: res.hex }} /></p>
              <button onClick={() => ask(`나 ${info.title}인데 립 틴트랑 블러셔 추천해줘`)} className="mt-8 h-12 px-6 rounded-full bg-cobalt font-semibold hover:bg-cobalt-dark">AI 스타일리스트에게 묻기</button>
            </div>
            <div className="relative flex gap-2 md:gap-3">{info.palette.map((c) => <span key={c} className="flex-1 aspect-[1/2.2] rounded-full" style={{ background: c }} />)}</div>
          </div>
          <p className="mt-16 eyebrow text-cobalt text-[15px]">Picked for you</p>
          <h3 className="mt-1 font-bold tracking-[-0.03em] text-[32px]">나에게 어울리는 컬러</h3>
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">{recs.map((p) => <ProductCard key={p!.id} p={p!} />)}</div>
          <p className="mt-6 text-xs text-sub">브라우저에서 색 값으로 추정한 결과라 AI 비용이 들지 않아요. 조명에 따라 달라질 수 있으니 참고용으로 봐주세요.</p>
        </section>
      )}
    </div>
  );
}

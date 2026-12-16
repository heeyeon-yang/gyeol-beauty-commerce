"use client";
import { useRef, useState } from "react";
import { Upload, Camera, MousePointerClick } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { useStore } from "@/components/Store";
import { analyze, SEASON_INFO, type ToneResult } from "@/lib/color";
import { products, type Tone } from "@/lib/data";

const SAMPLES = [
  { label: "Light warm", rgb: [236, 196, 160] }, { label: "Light cool", rgb: [238, 204, 196] },
  { label: "Medium warm", rgb: [205, 150, 105] }, { label: "Deep cool", rgb: [140, 96, 88] },
];
const QUIZ: { q: string; a: [string, Tone][] }[] = [
  { q: "Veins on your wrist look…", a: [["Greenish", "warm"], ["Blue or purple", "cool"], ["Hard to tell", "neutral"]] },
  { q: "Which jewelry looks better on you?", a: [["Gold", "warm"], ["Silver", "cool"], ["Both", "neutral"]] },
  { q: "In the sun you…", a: [["Tan easily", "warm"], ["Burn, then turn pink", "cool"], ["A bit of both", "neutral"]] },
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
    <div className="mx-auto max-w-[1240px] px-4 md:px-6 pt-10">
      <div className="grid md:grid-cols-2 gap-10 items-start">
        <div>
          <p className="text-sm font-semibold text-rose">Color Match</p>
          <h1 className="mt-2 text-[38px] md:text-[48px] font-extrabold leading-[1.05] tracking-tight">Find the shades<br />made for your skin.</h1>
          <p className="mt-4 text-sub text-[17px] leading-relaxed max-w-md">Upload a selfie in natural light, no filter. We read your skin&apos;s undertone right in your browser. Your photo never leaves your device.</p>
          <label className="mt-8 flex flex-col items-center justify-center gap-2 h-44 rounded-3xl border-2 border-dashed border-line hover:border-rose cursor-pointer bg-cream">
            <Upload /><span className="font-semibold">Upload a selfie</span><span className="text-xs text-sub">JPG or PNG</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          <p className="mt-6 text-sm font-semibold">No photo handy? Try a sample tone</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {SAMPLES.map((s) => (
              <button key={s.label} onClick={() => fromRgb(s.rgb)} className="h-10 pl-1.5 pr-4 rounded-full border border-line flex items-center gap-2 text-sm hover:border-ink">
                <span className="h-7 w-7 rounded-full" style={{ background: `rgb(${s.rgb})` }} />{s.label}
              </button>
            ))}
          </div>
          <div className="mt-8 rounded-3xl bg-cream p-6">
            <p className="text-sm font-semibold">Or answer 3 questions ({quiz.length}/{QUIZ.length})</p>
            <p className="mt-2 text-lg font-bold">{QUIZ[quiz.length].q}</p>
            <div className="mt-3 flex flex-wrap gap-2">{QUIZ[quiz.length].a.map(([l, t]) => <button key={l} onClick={() => answerQuiz(t)} className="h-10 px-4 rounded-full bg-white text-sm font-semibold hover:bg-ink hover:text-white">{l}</button>)}</div>
          </div>
        </div>
        <div className={`rounded-3xl overflow-hidden bg-[#f8e3d6] relative ${img ? "" : "aspect-[4/5] grid place-items-center"}`}>
          <canvas ref={canvas} className={img ? "w-full cursor-crosshair" : "hidden"}
            onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); sample(((e.clientX - r.left) / r.width) * e.currentTarget.width, ((e.clientY - r.top) / r.height) * e.currentTarget.height); }} />
          {img && point && <span className="absolute h-10 w-10 -ml-5 -mt-5 rounded-full border-2 border-white shadow pointer-events-none" style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }} />}
          {img && <p className="absolute bottom-3 left-3 right-3 bg-white/90 rounded-xl px-3 py-2 text-xs flex gap-2 items-center"><MousePointerClick size={14} />Tap your cheek if the circle isn&apos;t on skin</p>}
          {!img && (
            <div className="text-center px-8">
              {res ? <span className="block mx-auto h-40 w-40 rounded-full shadow-inner" style={{ background: res.hex }} /> : <Camera size={48} className="mx-auto text-[#b5553a]" />}
              <p className="mt-4 text-sub">{res ? "Sample skin tone" : "Your photo shows up here"}</p>
            </div>
          )}
        </div>
      </div>

      {res && info && (
        <section id="result" className="mt-16 scroll-mt-28">
          <div className="rounded-[32px] bg-ink text-white p-8 md:p-12 grid md:grid-cols-[1fr_1.2fr] gap-8 items-center">
            <div>
              <p className="text-white/60 font-semibold">Your color season</p>
              <h2 className="mt-2 text-[48px] md:text-[64px] font-extrabold leading-none tracking-tight">{info.title}</h2>
              <p className="mt-4 text-white/80 text-[17px] leading-relaxed">{info.desc}</p>
              <p className="mt-4 text-sm text-white/60">Undertone <b className="text-white capitalize">{res.tone}</b> · depth <b className="text-white">{res.depth}</b> · skin <span className="inline-block align-middle h-4 w-4 rounded-full" style={{ background: res.hex }} /></p>
              <button onClick={() => ask(`I'm ${info.title} with a ${res.tone} undertone. Which lip tint and blush should I get?`)} className="mt-7 h-12 px-6 rounded-full bg-rose font-semibold">Ask AI stylist</button>
            </div>
            <div className="flex gap-2 md:gap-3">{info.palette.map((c) => <span key={c} className="flex-1 aspect-[1/2.2] rounded-full" style={{ background: c }} />)}</div>
          </div>
          <h3 className="mt-14 text-[28px] font-extrabold tracking-tight">Shades picked for you</h3>
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">{recs.map((p) => <ProductCard key={p!.id} p={p!} />)}</div>
          <p className="mt-6 text-xs text-sub">Estimated from color values in your browser (no AI cost). Lighting changes results, so treat it as a starting point.</p>
        </section>
      )}
    </div>
  );
}

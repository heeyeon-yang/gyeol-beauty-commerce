"use client";
// 질문 → 처리 경로를 아크로 보여주는 인터랙티브 그래픽 (메인 AI 섹션)
import { useEffect, useState } from "react";

export const ROUTES = [
  { id: "cache", label: "코드·캐시", sub: "0원", x: 250 },
  { id: "small", label: "Haiku", sub: "저가 모델", x: 600 },
  { id: "large", label: "Sonnet", sub: "고급 모델", x: 950 },
] as const;
export const QS = [
  { q: "배송비 얼마야?", r: "cache", x: 90 }, { q: "내 주문 어디쯤이야?", r: "cache", x: 170 }, { q: "반품하고 싶어", r: "cache", x: 330 },
  { q: "피부 진단 해볼래", r: "cache", x: 410 }, { q: "시카 토너 재고 있어?", r: "small", x: 500 }, { q: "선크림 보여줘", r: "small", x: 690 },
  { q: "이거 얼마야?", r: "small", x: 770 }, { q: "건성 피부 루틴 추천해줘", r: "large", x: 860 }, { q: "웜톤 립 틴트 추천해줘", r: "large", x: 1040 },
  { q: "택배가 파손돼서 왔어요", r: "large", x: 1120 },
] as const;

export default function RouteArcs({ onAsk }: { onAsk: (q: string) => void }) {
  const [on, setOn] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => { if (hold) return; const t = setInterval(() => setOn((i) => (i + 1) % QS.length), 2200); return () => clearInterval(t); }, [hold]);
  const cur = QS[on];
  const hub = ROUTES.find((r) => r.id === cur.r)!;
  const Y = 300;
  const arc = (x1: number, x2: number) => { const m = (x1 + x2) / 2, h = Math.max(40, Math.abs(x2 - x1) * 0.55); return `M${x1} ${Y} Q ${m} ${Y - h * 2} ${x2} ${Y}`; };

  return (
    <div onMouseLeave={() => setHold(false)}>
      <svg viewBox="0 0 1200 420" className="w-full h-auto" aria-hidden>
        <defs>
          <radialGradient id="glow" cx="50%" cy="60%" r="50%"><stop offset="0" stopColor="#b8b4c8" stopOpacity=".55" /><stop offset="1" stopColor="#b8b4c8" stopOpacity="0" /></radialGradient>
        </defs>
        <ellipse cx={hub.x} cy={Y - 40} rx="260" ry="200" fill="url(#glow)" style={{ transition: "cx .8s cubic-bezier(.2,.7,.2,1)" }} />
        {QS.map((q, i) => {
          const h = ROUTES.find((r) => r.id === q.r)!; const act = i === on;
          return <path key={i} d={arc(q.x, h.x)} fill="none" stroke={act ? "#111111" : "#b8b4c8"} strokeOpacity={act ? 1 : 0.28} strokeWidth={act ? 1.6 : 0.8}
            strokeDasharray={act ? 900 : undefined} strokeDashoffset={act ? 900 : undefined} style={act ? { animation: "dash 1.1s cubic-bezier(.2,.7,.2,1) forwards" } : undefined} />;
        })}
        {QS.map((q, i) => (
          <g key={q.q} className="cursor-pointer" onMouseEnter={() => { setHold(true); setOn(i); }} onClick={() => onAsk(q.q)}>
            <rect x={q.x - 2} y={Y - 14} width="4" height="22" fill={i === on ? "#111111" : "#b8b4c8"} opacity={i === on ? 1 : 0.55} rx="1" />
            <text x={q.x} y={Y + 26} transform={`rotate(90 ${q.x} ${Y + 26})`} fontSize="13" fill={i === on ? "#1d1c1a" : "#77726b"}>{q.q}</text>
            <rect x={q.x - 16} y={Y - 30} width="32" height="200" fill="transparent" />
          </g>
        ))}
        {ROUTES.map((r) => (
          <g key={r.id}>
            <rect x={r.x - 3} y={Y - 22} width="6" height="34" fill={r.id === hub.id ? "#1d1c1a" : "#111111"} rx="1" />
            <circle cx={r.x} cy={Y - 22} r={r.id === hub.id ? 5 : 0} fill="#fff" stroke="#1d1c1a" style={{ transition: "r .3s" }} />
            <text x={r.x} y={Y - 44} textAnchor="middle" fontSize="15" fontWeight="600" fill="#1d1c1a">{r.label}</text>
            <text x={r.x} y={Y - 64} textAnchor="middle" fontSize="11" letterSpacing="1.5" fill="#77726b">{r.sub}</text>
          </g>
        ))}
      </svg>
      <p className="mt-2 text-center text-[14px] text-sub">
        <b className="text-ink font-semibold">“{cur.q}”</b> → {hub.label}{cur.r === "cache" ? "에서 바로 답해요. AI 비용 0원." : cur.r === "small" ? "가 짧게 답해요." : "가 꼼꼼히 판단해요."}
        <button onClick={() => onAsk(cur.q)} className="ml-3 underline underline-offset-4 text-ink hover:text-cobalt">직접 물어보기</button>
      </p>
    </div>
  );
}

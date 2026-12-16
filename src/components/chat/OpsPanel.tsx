"use client";
// 시연용 운영 패널: 누적 비용, 경로 분포, 마지막 처리 단계
import { useChat } from "./useChat";
import { ROUTE, fmt } from "./ChatCore";
import type { Route } from "@/lib/router";

export default function OpsPanel() {
  const { msgs } = useChat();
  const rs = msgs.filter((m) => m.r).map((m) => m.r!);
  const spent = rs.reduce((a, r) => a + r.cost, 0), base = rs.reduce((a, r) => a + r.baseline, 0);
  const save = base > 0 ? Math.round((1 - spent / base) * 100) : 0;
  const cnt = (k: Route) => rs.filter((r) => r.route === k).length;
  const last = rs.at(-1);
  return (
    <aside className="bg-night text-white flex flex-col min-h-0">
      <div className="px-7 pt-7 pb-6 border-b border-white/10">
        <p className="label text-aqua">ROUTING OPS</p>
        <p className="mt-2 text-[13px] text-white/60 leading-[1.6]">질문마다 가장 싼 경로로 보내요.<br />코드 → Haiku → Sonnet</p>
      </div>
      <div className="px-7 py-6 grid grid-cols-2 gap-6 border-b border-white/10">
        <Stat k="이번 대화 AI 비용" v={fmt(spent)} />
        <Stat k="전부 Sonnet이면" v={fmt(base)} dim />
        <Stat k="절감률" v={`${save}%`} accent />
        <Stat k="처리한 질문" v={`${rs.length}건`} />
      </div>
      <div className="px-7 py-6 border-b border-white/10">
        <p className="text-[12px] text-white/50 mb-4">경로 분포</p>
        <div className="flex items-end gap-3 h-28">
          {(["cache", "small", "large"] as Route[]).map((k) => {
            const n = cnt(k), h = rs.length ? (n / rs.length) * 100 : 0;
            return (
              <div key={k} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[13px] font-semibold">{n}</span>
                <div className={`w-full rounded-sm transition-all duration-500 ${k === "cache" ? "bg-emerald-400" : k === "small" ? "bg-aqua" : "bg-cobalt"}`} style={{ height: `${Math.max(h, 3)}%` }} />
                <span className="text-[11px] text-white/60 whitespace-nowrap">{ROUTE[k].label}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="px-7 py-6 flex-1 overflow-y-auto">
        <p className="text-[12px] text-white/50 mb-3">처리 로그</p>
        {rs.length === 0 && <p className="text-[13px] text-white/40">왼쪽에서 질문해 보세요.</p>}
        <ol className="space-y-3">
          {rs.slice().reverse().map((r, i) => (
            <li key={i} className="text-[12px] leading-[1.6] border-l-2 pl-3" style={{ borderColor: r.route === "cache" ? "#34d399" : r.route === "small" ? "#9fd4e6" : "#1e56ff" }}>
              <p className="flex justify-between gap-2"><b className="font-semibold">{r.intent}</b><span className="text-white/60">{fmt(r.cost)}</span></p>
              <p className="text-white/50">{r.reason}</p>
            </li>
          ))}
        </ol>
        {last?.steps && <p className="mt-4 text-[12px] text-white/60">마지막 단계: {last.steps.map((s) => s.stage).join(" → ")}</p>}
      </div>
    </aside>
  );
}

function Stat({ k, v, dim, accent }: { k: string; v: string; dim?: boolean; accent?: boolean }) {
  return (
    <div>
      <p className="text-[12px] text-white/50">{k}</p>
      <p className={`mt-1 text-[24px] font-bold tracking-[-0.03em] ${dim ? "text-white/50 line-through decoration-1" : accent ? "text-aqua" : ""}`}>{v}</p>
    </div>
  );
}

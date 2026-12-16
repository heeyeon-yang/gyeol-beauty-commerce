// 히어로·섹션용 장식: 실크 리본, 궤도선, 유리 구슬 (사진 대신 쓰는 그래픽)
export function Ribbon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <linearGradient id="rb1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".95" />
          <stop offset=".35" stopColor="#bfe3f0" />
          <stop offset=".6" stopColor="#5fb4d6" />
          <stop offset="1" stopColor="#1e56ff" stopOpacity=".9" />
        </linearGradient>
        <linearGradient id="rb2" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9f5fa" stopOpacity=".9" />
          <stop offset=".5" stopColor="#8fcde3" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffffff" stopOpacity=".2" />
        </linearGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="1.2" /></filter>
      </defs>
      <g className="drift" style={{ transformOrigin: "60% 40%" }}>
        <path d="M-50 520 C 220 420, 360 120, 620 160 S 1000 420, 1260 80 L 1260 180 C 1010 500, 760 300, 620 270 S 260 560, -50 640 Z" fill="url(#rb1)" opacity=".9" />
        <path d="M-50 560 C 240 470, 400 200, 640 230 S 1020 470, 1260 160 L 1260 200 C 1030 500, 780 330, 640 300 S 280 580, -50 610 Z" fill="url(#rb2)" filter="url(#soft)" />
        {Array.from({ length: 14 }).map((_, i) => (
          <path key={i} d={`M-50 ${540 + i * 6} C 230 ${440 + i * 5}, 380 ${150 + i * 7}, 630 ${190 + i * 6} S 1010 ${440 + i * 4}, 1260 ${110 + i * 6}`} fill="none" stroke="#fff" strokeOpacity={0.35 - i * 0.02} strokeWidth="1" />
        ))}
      </g>
    </svg>
  );
}

export function Orbit({ className = "", stroke = "currentColor" }: { className?: string; stroke?: string }) {
  return (
    <svg viewBox="0 0 800 400" className={className} aria-hidden fill="none" stroke={stroke}>
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx="400" cy="200" rx={380 - i * 40} ry={110 + i * 14} transform={`rotate(${-12 + i * 5} 400 200)`} strokeOpacity={0.5 - i * 0.08} strokeWidth=".8" />)}
      <circle cx="40" cy="236" r="4" fill={stroke} stroke="none" />
      <circle cx="712" cy="98" r="2.5" fill={stroke} stroke="none" />
    </svg>
  );
}

export function GlassOrb({ className = "", hue = "#7fc4de" }: { className?: string; hue?: string }) {
  return (
    <div className={`rounded-full ${className}`} aria-hidden
      style={{ background: `radial-gradient(circle at 32% 28%, #fff 0 8%, rgba(255,255,255,.6) 14%, transparent 34%), radial-gradient(circle at 70% 78%, ${hue}cc, transparent 55%), radial-gradient(circle at 50% 50%, ${hue}55, ${hue}22 60%, rgba(255,255,255,.08) 70%)`, boxShadow: `inset -12px -18px 40px ${hue}66, inset 8px 10px 30px rgba(255,255,255,.8), 0 30px 60px -20px ${hue}88` }} />
  );
}

export function Sparkle({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} aria-hidden><path d="M12 0 C12.6 7 17 11.4 24 12 C17 12.6 12.6 17 12 24 C11.4 17 7 12.6 0 12 C7 11.4 11.4 7 12 0Z" fill="currentColor" /></svg>;
}

// 데이터 시각화 느낌의 세로 막대 패턴 (에보플 레퍼런스)
export function Bars({ className = "", count = 90, color = "#1e56ff" }: { className?: string; count?: number; color?: string }) {
  return (
    <svg viewBox={`0 0 ${count * 8} 120`} preserveAspectRatio="none" className={className} aria-hidden>
      {Array.from({ length: count }).map((_, i) => {
        const h = 30 + Math.abs(Math.sin(i * 0.37) * 50 + Math.sin(i * 0.11) * 30);
        return <rect key={i} x={i * 8} y={120 - h} width="1.6" height={h} fill={color} opacity={0.25 + (i / count) * 0.6} />;
      })}
    </svg>
  );
}

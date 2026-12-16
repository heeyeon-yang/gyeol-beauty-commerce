// 상품 사진 대신 쓰는 SVG 일러스트. 용기 모양 + 대표 색으로 그린다.
import type { Product } from "@/lib/data";

const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + (amt > 0 ? (255 - c) * amt : c * amt))));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f).map((c) => c.toString(16).padStart(2, "0")).join("")}`;
};

export default function ProductArt({ p, className = "", fill }: { p: Product; className?: string; fill?: boolean }) {
  const c = p.color;
  const bg = shade(c, p.group === "makeup" ? 0.86 : 0.8);
  const body = p.group === "makeup" ? "#1b2030" : c;
  const label = p.brand;
  const gid = `g${p.id}`;
  return (
    <svg viewBox="0 0 200 200" preserveAspectRatio={fill ? "xMidYMid slice" : undefined} className={className} role="img" aria-label={p.name}>
      <defs>
        <linearGradient id={gid} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" />
          <stop offset=".35" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".08" />
        </linearGradient>
        <radialGradient id={`bg${gid}`} cx=".3" cy=".2" r="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".55" stopColor={bg} />
          <stop offset="1" stopColor={shade(bg, -0.06)} />
        </radialGradient>
      </defs>
      <rect width="200" height="200" fill={`url(#bg${gid})`} />
      <circle cx="160" cy="36" r="46" fill="#fff" opacity=".35" />
      <ellipse cx="100" cy="176" rx="52" ry="7" fill="#0f1420" opacity=".08" />
      {Shape(p.shape, c, body, gid, label)}
    </svg>
  );
}

function Txt({ y, label, fill = "#2a2523", w = 50 }: { y: number; label: string; fill?: string; w?: number }) {
  const size = Math.min(9, w / (label.length * 1.25));
  return <text x="100" y={y} textAnchor="middle" fontSize={size} letterSpacing="0.8" fontWeight="700" fill={fill} opacity=".75">{label}</text>;
}

function Shape(shape: string, c: string, body: string, gid: string, label: string) {
  switch (shape) {
    case "tube":
      return (<g>
        <path d="M70 40 h60 l-6 116 h-48 z" fill={body} />
        <path d="M70 40 h60 l-6 116 h-48 z" fill={`url(#${gid})`} />
        <rect x="76" y="156" width="48" height="18" rx="3" fill="#fff" />
        <rect x="68" y="36" width="64" height="6" rx="2" fill={shade(c, -0.25)} />
        <Txt y={100} label={label} fill="#fff" />
      </g>);
    case "bottle":
      return (<g>
        <rect x="86" y="30" width="28" height="26" rx="4" fill="#fff" />
        <rect x="64" y="54" width="72" height="118" rx="14" fill={body} opacity=".9" />
        <rect x="64" y="54" width="72" height="118" rx="14" fill={`url(#${gid})`} />
        <rect x="74" y="100" width="52" height="34" rx="3" fill="#fff" opacity=".85" />
        <Txt y={120} label={label} />
      </g>);
    case "dropper":
      return (<g>
        <rect x="90" y="22" width="20" height="26" rx="10" fill="#2a2523" />
        <rect x="84" y="46" width="32" height="14" rx="3" fill="#cdb79e" />
        <rect x="66" y="60" width="68" height="112" rx="10" fill={shade(c, -0.15)} opacity=".85" />
        <rect x="66" y="60" width="68" height="112" rx="10" fill={`url(#${gid})`} />
        <rect x="76" y="104" width="48" height="30" fill="#fff" opacity=".9" />
        <Txt y={122} label={label} />
      </g>);
    case "jar":
      return (<g>
        <rect x="52" y="78" width="96" height="26" rx="6" fill="#fff" />
        <rect x="56" y="102" width="88" height="70" rx="12" fill={body} />
        <rect x="56" y="102" width="88" height="70" rx="12" fill={`url(#${gid})`} />
        <Txt y={142} label={label} fill="#fff" w={76} />
      </g>);
    case "sachet":
      return (<g>
        <path d="M58 32 h84 l-4 6 4 6 v118 l-4 6 4 6 h-84 l4 -6 -4 -6 v-118 l4 -6 z" fill={body} />
        <path d="M58 32 h84 v142 h-84 z" fill={`url(#${gid})`} />
        <circle cx="100" cy="96" r="22" fill="#fff" opacity=".8" />
        <Txt y={140} label={label} fill="#fff" w={70} />
      </g>);
    case "lipstick":
      return (<g>
        <path d="M86 52 q14 -22 28 -6 v40 h-28 z" fill={c} />
        <rect x="82" y="84" width="36" height="20" rx="2" fill="#c9a96e" />
        <rect x="78" y="102" width="44" height="72" rx="4" fill={body} />
        <rect x="78" y="102" width="44" height="72" rx="4" fill={`url(#${gid})`} />
        <Txt y={142} label={label} fill="#fff" w={36} />
      </g>);
    case "compact":
      return (<g>
        <circle cx="100" cy="104" r="60" fill={body} />
        <circle cx="100" cy="104" r="48" fill={c} />
        <circle cx="100" cy="104" r="48" fill={`url(#${gid})`} />
        <path d="M70 90 q30 -20 60 0" stroke="#fff" strokeOpacity=".5" strokeWidth="3" fill="none" />
      </g>);
    case "cushion":
      return (<g>
        <ellipse cx="100" cy="132" rx="62" ry="22" fill={shade(body, 0.1)} />
        <rect x="38" y="100" width="124" height="32" fill={body} />
        <ellipse cx="100" cy="100" rx="62" ry="22" fill={c} />
        <ellipse cx="100" cy="100" rx="62" ry="22" fill={`url(#${gid})`} />
        <ellipse cx="100" cy="60" rx="62" ry="22" fill="#fff" opacity=".9" />
        <Txt y={64} label={label} w={100} />
      </g>);
    case "palette":
      return (<g>
        <rect x="40" y="56" width="120" height="96" rx="10" fill={body} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={52 + (i % 2) * 50} y={68 + Math.floor(i / 2) * 40} width="46" height="34" rx="4" fill={shade(c, [-0.2, 0.25, 0, 0.5][i])} />
        ))}
      </g>);
    default:
      return <rect x="60" y="50" width="80" height="120" rx="12" fill={body} />;
  }
}

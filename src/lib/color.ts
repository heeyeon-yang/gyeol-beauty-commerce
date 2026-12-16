// 셀카에서 볼 피부 픽셀을 뽑아 웜/쿨 톤을 추정 (브라우저에서 계산, AI 비용 0)
import type { Season, Tone } from "@/lib/data";

function toLab(r: number, g: number, b: number) {
  const f = (c: number) => { c /= 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
  const [R, G, B] = [f(r), f(g), f(b)];
  const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const h = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return { L: 116 * h(Y) - 16, a: 500 * (h(X) - h(Y)), b: 200 * (h(Y) - h(Z)) };
}

export type ToneResult = { tone: Tone; season: Season; depth: "light" | "medium" | "deep"; hex: string; L: number; a: number; b: number; hue: number };

export function analyze(pixels: Uint8ClampedArray): ToneResult {
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const [R, G, B] = [pixels[i], pixels[i + 1], pixels[i + 2]];
    if (R > 60 && R > G && G > B * 0.8 && R - B > 15) { r += R; g += G; b += B; n++; } // 피부색 범위만
  }
  if (!n) { for (let i = 0; i < pixels.length; i += 4) { r += pixels[i]; g += pixels[i + 1]; b += pixels[i + 2]; n++; } }
  r /= n; g /= n; b /= n;
  const lab = toLab(r, g, b);
  const hue = (Math.atan2(lab.b, lab.a) * 180) / Math.PI; // 클수록 노란기(웜)
  const tone: Tone = hue > 58 ? "warm" : hue < 50 ? "cool" : "neutral";
  const depth = lab.L > 70 ? "light" : lab.L > 55 ? "medium" : "deep";
  const bright = lab.L > 65;
  const season: Season = tone === "warm" ? (bright ? "spring" : "autumn") : tone === "cool" ? (bright ? "summer" : "winter") : bright ? "summer" : "autumn";
  const hex = "#" + [r, g, b].map((c) => Math.round(c).toString(16).padStart(2, "0")).join("");
  return { tone, season, depth, hex, ...lab, hue };
}

export const SEASON_INFO: Record<Season, { title: string; desc: string; palette: string[] }> = {
  spring: { title: "Warm Spring", desc: "Bright, clear and warm. Coral, peach and apricot make your skin glow.", palette: ["#f0645a", "#f4907a", "#f5a07a", "#ffd08a", "#9fd3a8"] },
  summer: { title: "Cool Summer", desc: "Soft and cool. Rose, lavender and powdery pink keep you looking fresh.", palette: ["#d9718b", "#f3a6b8", "#b27a8e", "#a9c1e8", "#c7b8e6"] },
  autumn: { title: "Warm Autumn", desc: "Deep and earthy. Brick, cinnamon and gold add richness.", palette: ["#a6453c", "#b8735e", "#c9694a", "#c9945a", "#7c8a4a"] },
  winter: { title: "Cool Winter", desc: "Vivid and high-contrast. Berry, fuchsia and true red suit you best.", palette: ["#9c2a4f", "#d1307a", "#c4162e", "#6e4a5c", "#2d3a8c"] },
};

// 더미 데이터 생성기: node scripts/gen-data.mjs
import { writeFileSync } from "node:fs";
let seed = 20261216;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pickN = (a, n) => [...a].sort(() => rnd() - 0.5).slice(0, n);

const BRANDS = ["Haneul", "Dalbit Lab", "Mulgyeol", "Soop & Co", "Bom Skin", "Gaeul Studio", "Yeoreum", "Pure Ri"];
const SKIN = ["dry", "oily", "combination", "sensitive", "normal"];
const CONCERNS = ["hydration", "acne", "redness", "brightening", "pores", "anti-aging", "dullness"];

const SKINCARE = [
  { cat: "cleanser", shape: "tube", names: ["Rice Water Foam Cleanser", "Low pH Gel Cleanser", "Mugwort Cleansing Balm", "Green Tea Cleansing Oil", "Amino Bubble Cleanser"], price: [12, 24] },
  { cat: "toner", shape: "bottle", names: ["Cica Calming Toner", "Birch Sap Essence Toner", "Heartleaf Clear Toner", "Rice Bran Milky Toner", "AHA BHA Daily Toner"], price: [16, 28] },
  { cat: "serum", shape: "dropper", names: ["Green Tea Hydro Serum", "Vitamin C Glow Serum", "Niacinamide 10 Serum", "Peptide Firming Ampoule", "Propolis Honey Ampoule", "Centella Repair Serum"], price: [22, 42] },
  { cat: "moisturizer", shape: "jar", names: ["Snail Repair Cream", "Ceramide Barrier Cream", "Water Bomb Gel Cream", "Ginseng Night Cream", "Oat Soothing Cream"], price: [20, 48] },
  { cat: "sunscreen", shape: "tube", names: ["Daily Mild Sun Cream SPF50+", "Aqua Sun Gel SPF50+", "Tone-up Sun Base SPF50+", "Mineral Sun Milk SPF50+"], price: [15, 26] },
  { cat: "mask", shape: "sachet", names: ["Tea Tree Sheet Mask", "Collagen Overnight Mask", "Clay Pore Mask", "Honey Glow Sleeping Mask"], price: [3, 28] },
];
// 이름 키워드로 용기 색을 정해서 같은 라인은 같은 색으로 보이게
const COLOR_BY = [[/green tea|cica|mugwort|heartleaf|tea tree|centella|oat/i, "#7fb48f"], [/rice|birch|mineral/i, "#d8c3a2"], [/vitamin c|aha|apricot/i, "#f0a45d"],
  [/snail|collagen|rose/i, "#e79aa6"], [/honey|propolis|ginseng/i, "#e9bb5a"], [/water|aqua|hydro|gel/i, "#7fb0e3"], [/peptide|ceramide|niacinamide/i, "#b49ddf"], [/clay|amino|daily|tone-up/i, "#a9b8c9"]];
const colorFor = (n) => (COLOR_BY.find(([re]) => re.test(n)) || [0, "#c9b8a8"])[1];

// 색조: 톤(웜/쿨/뉴트럴), 시즌
const SHADES = {
  lip: [
    ["Coral Crush", "#f0645a", "warm", "spring"], ["Peach Fizz", "#f4907a", "warm", "spring"], ["Brick Rose", "#a6453c", "warm", "autumn"],
    ["Cinnamon Nude", "#b8735e", "warm", "autumn"], ["Rose Petal", "#d9718b", "cool", "summer"], ["Berry Jam", "#9c2a4f", "cool", "winter"],
    ["Fuchsia Pop", "#d1307a", "cool", "winter"], ["Mauve Mist", "#b27a8e", "cool", "summer"], ["Classic Red", "#c4162e", "neutral", "winter"], ["Milk Tea", "#c48e7c", "neutral", "autumn"],
  ],
  cheek: [
    ["Apricot", "#f5a07a", "warm", "spring"], ["Terracotta", "#c9694a", "warm", "autumn"], ["Baby Pink", "#f3a6b8", "cool", "summer"],
    ["Plum Flush", "#b4587a", "cool", "winter"], ["Soft Peach", "#f2b195", "neutral", "spring"],
  ],
  base: [
    ["17 Porcelain", "#f3d9c6", "cool", "summer"], ["19 Light Ivory", "#efd2b8", "neutral", "summer"], ["21 Natural Beige", "#e8c4a2", "neutral", "spring"],
    ["21W Warm Ivory", "#ebc59c", "warm", "spring"], ["23 Sand", "#d9ae86", "warm", "autumn"], ["25 Honey", "#c89a70", "warm", "autumn"], ["13C Snow", "#f6e0d6", "cool", "winter"],
  ],
  eye: [
    ["Golden Hour", "#c9945a", "warm", "autumn"], ["Peach Sunset", "#e7a17a", "warm", "spring"], ["Rosy Taupe", "#a8838a", "cool", "summer"], ["Smoky Plum", "#6e4a5c", "cool", "winter"],
  ],
};
const MAKEUP = [
  { cat: "lip", shape: "lipstick", lines: ["Velvet Lip Tint", "Glass Glow Tint", "Matte Lip Crayon", "Water Lip Gloss"], price: [11, 22] },
  { cat: "cheek", shape: "compact", lines: ["Cloud Blush", "Cream Cheek Balm"], price: [13, 20] },
  { cat: "base", shape: "cushion", lines: ["Cover Cushion SPF50+", "Skin Fit Foundation"], price: [24, 38] },
  { cat: "eye", shape: "palette", lines: ["Mood Eye Palette"], price: [26, 34] },
];

const products = [];
let id = 1000;
for (const g of SKINCARE) {
  for (const n of g.names) {
    for (let v = 0; v < 2; v++) {
      const brand = pick(BRANDS);
      const size = g.cat === "mask" ? (v ? "5 sheets" : "1 sheet") : `${pick([30, 50, 100, 150, 200])}ml`;
      const skinTypes = pickN(SKIN, int(2, 4));
      const p = Math.round((g.price[0] + rnd() * (g.price[1] - g.price[0])) * (v ? 1.6 : 1)) - 0.01;
      products.push({
        id: `P${++id}`, name: v ? `${n} Jumbo` : n, brand, category: g.cat, group: "skincare", shape: g.shape,
        color: colorFor(n), price: +p.toFixed(2), salePercent: rnd() < 0.35 ? pick([10, 15, 20, 30]) : 0,
        rating: +(4 + rnd() * 0.95).toFixed(1), reviews: int(40, 9800), stock: rnd() < 0.08 ? 0 : int(3, 500), size,
        skinTypes, concerns: pickN(CONCERNS, int(1, 3)),
        isNew: rnd() < 0.15, tags: [],
      });
    }
  }
}
for (const g of MAKEUP) {
  for (const line of g.lines) {
    const brand = pick(BRANDS);
    for (const [shade, hex, tone, season] of SHADES[g.cat]) {
      if (rnd() < 0.25) continue;
      products.push({
        id: `P${++id}`, name: `${line} #${shade}`, line, shade, hex, tone, season, brand, category: g.cat, group: "makeup", shape: g.shape,
        color: hex, price: +(g.price[0] + rnd() * (g.price[1] - g.price[0])).toFixed(0) - 0.01,
        salePercent: rnd() < 0.3 ? pick([10, 20, 25]) : 0, rating: +(4 + rnd() * 0.95).toFixed(1), reviews: int(20, 12000),
        stock: rnd() < 0.08 ? 0 : int(3, 400), size: g.cat === "lip" ? "4g" : g.cat === "base" ? "15g" : "6g",
        skinTypes: SKIN, concerns: [], isNew: rnd() < 0.2, tags: [],
      });
    }
  }
}
// 랭킹 태그
[...products].sort((a, b) => b.reviews - a.reviews).slice(0, 12).forEach((p) => p.tags.push("best"));

const FIRST = ["Emma", "Olivia", "Ava", "Sophia", "Mia", "Chloe", "Grace", "Lily", "Hannah", "Zoe", "Ella", "Nora", "Ruby", "Jade", "Ivy", "Luna", "Aria", "Maya", "Leah", "Sarah", "Noah", "Liam", "Ethan", "Lucas", "Ryan", "Daniel", "Jin", "Min", "Yuna", "Sora"];
const LAST = ["Kim", "Park", "Lee", "Smith", "Johnson", "Garcia", "Brown", "Nguyen", "Chen", "Lopez", "Wilson", "Choi"];
const STATES = ["CA", "NY", "TX", "WA", "IL", "NJ", "GA", "FL"];
const STATUS = ["Delivered", "Delivered", "Delivered", "Shipped", "Preparing", "Return requested"];
const members = [];
const orders = [];
let oid = 1040;
for (let i = 0; i < 40; i++) {
  const m = {
    id: `M${String(i + 1).padStart(3, "0")}`, name: `${FIRST[i % FIRST.length]} ${pick(LAST)}`,
    state: pick(STATES), tier: pick(["Bronze", "Silver", "Silver", "Gold", "VIP"]),
    skinType: pick(SKIN), concerns: pickN(CONCERNS, 2), tone: pick(["warm", "cool", "neutral"]), points: int(0, 4200),
    joined: `202${int(4, 6)}-${String(int(1, 12)).padStart(2, "0")}-${String(int(1, 28)).padStart(2, "0")}`,
  };
  members.push(m);
  for (let k = 0; k < int(0, 4); k++) {
    const items = pickN(products, int(1, 3)).map((p) => ({ productId: p.id, qty: int(1, 2) }));
    const status = pick(STATUS);
    orders.push({
      id: `GK-${++oid}`, memberId: m.id, status, items,
      orderedAt: `2026-${pick(["10", "11", "12"])}-${String(int(1, 15)).padStart(2, "0")}`,
      carrier: status === "Preparing" ? null : pick(["UPS", "USPS", "FedEx"]),
      eta: status === "Delivered" ? null : `2026-12-${int(18, 24)}`,
    });
  }
}
const out = (f, d) => writeFileSync(new URL(`../src/data/${f}`, import.meta.url), JSON.stringify(d, null, 1));
out("products.json", products);
out("members.json", members);
out("orders.json", orders);
console.log(products.length, "products,", members.length, "members,", orders.length, "orders");

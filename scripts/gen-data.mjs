// 더미 데이터 생성기: node scripts/gen-data.mjs
import { writeFileSync } from "node:fs";
let seed = 20261216;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pickN = (a, n) => [...a].sort(() => rnd() - 0.5).slice(0, n);

const BRANDS = ["하늘결", "달빛랩", "물결", "숲앤코", "봄스킨", "가을스튜디오", "여름", "퓨어리"];
const SKIN = ["dry", "oily", "combination", "sensitive", "normal"];
const CONCERNS = ["hydration", "acne", "redness", "brightening", "pores", "anti-aging", "dullness"];

const SKINCARE = [
  { cat: "cleanser", shape: "tube", names: ["라이스 워터 폼 클렌저", "약산성 젤 클렌저", "쑥 클렌징 밤", "그린티 클렌징 오일", "아미노 버블 클렌저"], price: [12000, 24000] },
  { cat: "toner", shape: "bottle", names: ["시카 카밍 토너", "자작나무 수액 에센스 토너", "어성초 클리어 토너", "미강 밀키 토너", "AHA BHA 데일리 토너"], price: [16000, 28000] },
  { cat: "serum", shape: "dropper", names: ["그린티 하이드로 세럼", "비타민C 글로우 세럼", "나이아신아마이드 10 세럼", "펩타이드 탄력 앰플", "프로폴리스 허니 앰플", "센텔라 리페어 세럼"], price: [22000, 42000] },
  { cat: "moisturizer", shape: "jar", names: ["달팽이 리페어 크림", "세라마이드 장벽 크림", "워터밤 젤 크림", "인삼 나이트 크림", "오트 진정 크림"], price: [20000, 48000] },
  { cat: "sunscreen", shape: "tube", names: ["데일리 마일드 선크림 SPF50+", "아쿠아 선젤 SPF50+", "톤업 선베이스 SPF50+", "미네랄 선밀크 SPF50+"], price: [15000, 26000] },
  { cat: "mask", shape: "sachet", names: ["티트리 시트 마스크", "콜라겐 오버나이트 마스크", "클레이 모공 마스크", "허니 글로우 슬리핑 마스크"], price: [3000, 28000] },
];
// 이름 키워드로 용기 색을 정해서 같은 라인은 같은 색으로 보이게
const COLOR_BY = [[/그린티|시카|쑥|어성초|티트리|센텔라|오트/, "#8fc4a6"], [/라이스|미강|자작나무|미네랄/, "#d9cdb8"], [/비타민|AHA/, "#f2b27a"],
  [/달팽이|콜라겐/, "#e8a9b6"], [/허니|프로폴리스|인삼/, "#e6c27a"], [/워터|아쿠아|하이드로|젤/, "#86bfe6"], [/펩타이드|세라마이드|나이아신/, "#a9b4e8"], [/클레이|아미노|데일리|톤업/, "#b4c3d2"]];
const colorFor = (n) => (COLOR_BY.find(([re]) => re.test(n)) || [0, "#c9b8a8"])[1];

// 색조: 톤(웜/쿨/뉴트럴), 시즌
const SHADES = {
  lip: [
    ["코랄 크러시", "#f0645a", "warm", "spring"], ["피치 피즈", "#f4907a", "warm", "spring"], ["브릭 로즈", "#a6453c", "warm", "autumn"],
    ["시나몬 누드", "#b8735e", "warm", "autumn"], ["로즈 페탈", "#d9718b", "cool", "summer"], ["베리 잼", "#9c2a4f", "cool", "winter"],
    ["푸시아 팝", "#d1307a", "cool", "winter"], ["모브 미스트", "#b27a8e", "cool", "summer"], ["클래식 레드", "#c4162e", "neutral", "winter"], ["밀크티", "#c48e7c", "neutral", "autumn"],
  ],
  cheek: [
    ["애프리콧", "#f5a07a", "warm", "spring"], ["테라코타", "#c9694a", "warm", "autumn"], ["베이비 핑크", "#f3a6b8", "cool", "summer"],
    ["플럼 플러시", "#b4587a", "cool", "winter"], ["소프트 피치", "#f2b195", "neutral", "spring"],
  ],
  base: [
    ["17 포슬린", "#f3d9c6", "cool", "summer"], ["19 라이트 아이보리", "#efd2b8", "neutral", "summer"], ["21 내추럴 베이지", "#e8c4a2", "neutral", "spring"],
    ["21W 웜 아이보리", "#ebc59c", "warm", "spring"], ["23 샌드", "#d9ae86", "warm", "autumn"], ["25 허니", "#c89a70", "warm", "autumn"], ["13C 스노우", "#f6e0d6", "cool", "winter"],
  ],
  eye: [
    ["골든 아워", "#c9945a", "warm", "autumn"], ["피치 선셋", "#e7a17a", "warm", "spring"], ["로지 토프", "#a8838a", "cool", "summer"], ["스모키 플럼", "#6e4a5c", "cool", "winter"],
  ],
};
const MAKEUP = [
  { cat: "lip", shape: "lipstick", lines: ["벨벳 립 틴트", "글래스 글로우 틴트", "매트 립 크레용", "워터 립 글로스"], price: [11000, 22000] },
  { cat: "cheek", shape: "compact", lines: ["클라우드 블러셔", "크림 치크 밤"], price: [13000, 20000] },
  { cat: "base", shape: "cushion", lines: ["커버 쿠션 SPF50+", "스킨핏 파운데이션"], price: [24000, 38000] },
  { cat: "eye", shape: "palette", lines: ["무드 아이 팔레트"], price: [26000, 34000] },
];

const products = [];
let id = 1000;
for (const g of SKINCARE) {
  for (const n of g.names) {
    for (let v = 0; v < 2; v++) {
      const brand = pick(BRANDS);
      const size = g.cat === "mask" ? (v ? "5매" : "1매") : `${pick([30, 50, 100, 150, 200])}ml`;
      const skinTypes = pickN(SKIN, int(2, 4));
      const p = (g.price[0] + rnd() * (g.price[1] - g.price[0])) * (v ? 1.6 : 1);
      products.push({
        id: `P${++id}`, name: v ? `${n} 대용량` : n, brand, category: g.cat, group: "skincare", shape: g.shape,
        color: colorFor(n), price: Math.round(p / 100) * 100, salePercent: rnd() < 0.35 ? pick([10, 15, 20, 30]) : 0,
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
        color: hex, price: Math.round((g.price[0] + rnd() * (g.price[1] - g.price[0])) / 100) * 100,
        salePercent: rnd() < 0.3 ? pick([10, 20, 25]) : 0, rating: +(4 + rnd() * 0.95).toFixed(1), reviews: int(20, 12000),
        stock: rnd() < 0.08 ? 0 : int(3, 400), size: g.cat === "lip" ? "4g" : g.cat === "base" ? "15g" : "6g",
        skinTypes: SKIN, concerns: [], isNew: rnd() < 0.2, tags: [],
      });
    }
  }
}
// 랭킹 태그
[...products].sort((a, b) => b.reviews - a.reviews).slice(0, 12).forEach((p) => p.tags.push("best"));

const FIRST = ["서연", "지우", "하윤", "민서", "수아", "지민", "예린", "채원", "다은", "유나", "소율", "하은", "윤서", "가은", "지아", "나연", "서아", "예나", "수빈", "다인", "도윤", "민준", "서준", "지호", "현우", "준서", "태윤", "시우", "은호", "하람"];
const LAST = ["김", "이", "박", "최", "정", "강", "조", "윤", "장", "임", "한", "오"];
const STATES = ["서울", "경기", "인천", "부산", "대구", "광주", "대전", "제주"];
const STATUS = ["배송 완료", "배송 완료", "배송 완료", "배송 중", "상품 준비 중", "반품 접수"];
const members = [];
const orders = [];
let oid = 1040;
for (let i = 0; i < 40; i++) {
  const m = {
    id: `M${String(i + 1).padStart(3, "0")}`, name: `${pick(LAST)}${FIRST[i % FIRST.length]}`,
    state: pick(STATES), tier: pick(["웰컴", "그린", "그린", "골드", "VIP"]),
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
      carrier: status === "상품 준비 중" ? null : pick(["CJ대한통운", "롯데택배", "한진택배"]),
      eta: status === "배송 완료" ? null : `2026-12-${int(18, 24)}`,
    });
  }
}

// 사진이 있는 상품은 사진 속 제품에 맞춰 이름·브랜드·가격을 바꾼다
const OVERRIDES = {
  P1001: { brand: "OLO", name: "소프트 데일리 클렌저", price: 24000, size: "150mL" },
  P1002: { brand: "OLO", name: "소프트 데일리 클렌저 대용량", price: 32000, size: "300mL" },
  P1021: { brand: "VERDE", name: "보태니컬 마이크로 세럼", price: 52000, size: "30mL" },
  P1022: { brand: "VERDE", name: "보태니컬 마이크로 세럼 대용량", price: 68000, size: "50mL" },
  P1035: { brand: "SOMA", name: "딥 배리어 워터 크림", price: 42000, size: "50mL" },
  P1036: { brand: "SOMA", name: "딥 배리어 워터 크림 대용량", price: 56000, size: "80mL" },
  P1037: { brand: "ALBA", name: "하이드레이팅 젤 크림", price: 38000, size: "60mL" },
  P1038: { brand: "ALBA", name: "하이드레이팅 젤 크림 대용량", price: 52000, size: "100mL" },
  P1043: { brand: "SOMA", name: "마일드 데일리 선크림 SPF50+", price: 28000, size: "50mL" },
  P1044: { brand: "SOMA", name: "마일드 데일리 선크림 SPF50+ 대용량", price: 36000, size: "80mL" },
  P1079: { brand: "ELAN VITAL", name: "립 글로우 오일", price: 26000, size: "6mL", line: undefined, shade: undefined },
};
for (const p of products) {
  const o = OVERRIDES[p.id];
  if (o) for (const [k, v] of Object.entries(o)) { if (v === undefined) delete p[k]; else p[k] = v; }
  if (p.line === "커버 쿠션 SPF50+") { p.brand = "plan"; p.line = "글로우 쿠션"; p.name = p.name.replace("커버 쿠션 SPF50+", "글로우 쿠션"); p.price = 36000; p.size = "15g"; }
  if (p.line === "크림 치크 밤") { p.brand = "jade"; p.price = 22000; p.size = "5g"; }
  if (p.line === "스킨핏 파운데이션") { p.brand = "AURA"; p.line = "리퀴드 스킨 컨실러"; p.name = p.name.replace("스킨핏 파운데이션", "리퀴드 스킨 컨실러"); p.price = 29000; p.size = "10mL"; }
}
const out = (f, d) => writeFileSync(new URL(`../src/data/${f}`, import.meta.url), JSON.stringify(d, null, 1));
out("products.json", products);
out("members.json", members);
out("orders.json", orders);
console.log(products.length, "products,", members.length, "members,", orders.length, "orders");

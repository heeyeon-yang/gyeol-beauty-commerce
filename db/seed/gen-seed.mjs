// gyeol DB 시드 생성기: node db/seed/gen-seed.mjs  →  db/seed/out/*.csv
// 규모(기본): 브랜드 60 · 상품 약 3,000 · SKU 약 9,000 · 회원 20,000 · 주문 120,000 · 리뷰 80,000
// 숫자를 바꾸려면: SCALE=0.2 node db/seed/gen-seed.mjs  (노트북에서 가볍게)
// 실제 브랜드·실존 인물 데이터는 쓰지 않는다. 앞의 112개 상품(P1001~)은 사이트 상품과 같다.
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const OUT = join(here, "out");
mkdirSync(OUT, { recursive: true });
const SCALE = Number(process.env.SCALE ?? 1);

let seed = 20261217;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pickN = (a, n) => { const c = [...a]; const r = []; while (r.length < n && c.length) r.push(c.splice(Math.floor(rnd() * c.length), 1)[0]); return r; };
const weighted = (pairs) => { const t = pairs.reduce((s, [, w]) => s + w, 0); let x = rnd() * t; for (const [v, w] of pairs) if ((x -= w) < 0) return v; return pairs[0][0]; };
const pad = (n, w) => String(n).padStart(w, "0");
const round100 = (n) => Math.round(n / 100) * 100;

// ---- CSV ----
const cell = (v) => {
  if (v === null || v === undefined) return "";
  if (Array.isArray(v)) v = `{${v.map((x) => `"${String(x).replace(/"/g, '\\"')}"`).join(",")}}`;
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const files = {};
const out = (name, cols) => { files[name] = { cols, rows: [] }; return (row) => files[name].rows.push(cols.map((c) => cell(row[c])).join(",")); };

// ---- 기준 데이터 ----
const SKIN = ["dry", "oily", "combination", "sensitive", "normal"];
const CONCERNS = ["hydration", "acne", "redness", "brightening", "pores", "anti-aging", "dullness", "barrier"];
const site = JSON.parse(readFileSync(join(root, "src/data/products.json"), "utf8"));
const siteMembers = JSON.parse(readFileSync(join(root, "src/data/members.json"), "utf8"));
const imagesTs = readFileSync(join(root, "src/data/images.ts"), "utf8");
const imageOf = {};
for (const m of imagesTs.split("export const PRODUCT_HOVER")[0].matchAll(/ids\(\[([^\]]+)\],\s*"([^"]+)"\)/g)) for (const id of m[1].match(/P\d+/g)) imageOf[id] = m[2];

// 브랜드: 사이트 브랜드 + 가상 브랜드 (실존 브랜드 이름 사용 안 함)
const BRAND_NAMES = [...new Set([...site.map((p) => p.brand),
  "LUMEN", "NOVA", "MIRU", "HAZE", "ORA", "KAIA", "SELENE", "TERRA", "VELA", "AUBE", "NOOK", "PALE", "MOSS", "LINEN", "DEW", "RIVA", "SOLE", "BLOOM", "ECRU", "IRIS",
  "온결", "새벽", "은하수", "모래", "이슬", "바람결", "고요", "담", "해솔", "단비", "윤슬", "노을", "산들", "온새미", "늘봄", "다솜", "미리내", "아라", "가람", "보미", "하람", "결이", "온유", "로아"])].slice(0, 60);
const brands = out("brands", ["brand_id", "name", "origin", "launched_year", "is_own_brand"]);
const brandId = {};
BRAND_NAMES.forEach((n, i) => { brandId[n] = i + 1; brands({ brand_id: i + 1, name: n, origin: "KR", launched_year: int(2008, 2024), is_own_brand: i < 4 }); });

// 카테고리 (2단계)
const CATS = [
  ["skincare", null, "스킨케어", "skincare"], ["makeup", null, "메이크업", "makeup"],
  ["cleanser", "skincare", "클렌징"], ["toner", "skincare", "토너"], ["pad", "skincare", "패드"], ["essence", "skincare", "에센스"],
  ["serum", "skincare", "세럼·앰플"], ["lotion", "skincare", "로션"], ["moisturizer", "skincare", "크림"], ["eye_cream", "skincare", "아이크림"],
  ["sunscreen", "skincare", "선케어"], ["mask", "skincare", "마스크·팩"],
  ["lip", "makeup", "립"], ["cheek", "makeup", "치크"], ["base", "makeup", "베이스"], ["concealer", "makeup", "컨실러"], ["primer", "makeup", "프라이머"],
  ["eye", "makeup", "아이섀도"], ["eyeliner", "makeup", "아이라이너"], ["mascara", "makeup", "마스카라"], ["brow", "makeup", "브로우"],
];
const categories = out("categories", ["category_id", "parent_id", "code", "name", "grp"]);
const catId = {}; const catGrp = {};
CATS.forEach(([code, parent, name, grp], i) => { catId[code] = i + 1; catGrp[code] = grp ?? CATS.find((c) => c[0] === parent)[3]; categories({ category_id: i + 1, parent_id: parent ? catId[parent] : null, code, name, grp: catGrp[code] }); });

// 성분: 공통 베이스 + 기능 성분 (INCI 표기, 식약처 표준 한글명 기준)
const BASE_ING = [["Water", "정제수", "용제"], ["Glycerin", "글리세린", "보습"], ["Butylene Glycol", "부틸렌글라이콜", "보습"], ["Propanediol", "프로판다이올", "보습"],
  ["1,2-Hexanediol", "1,2-헥산다이올", "보존"], ["Pentylene Glycol", "펜틸렌글라이콜", "보습"], ["Dipropylene Glycol", "다이프로필렌글라이콜", "보습"],
  ["Carbomer", "카보머", "점도 조절"], ["Tromethamine", "트로메타민", "pH 조절"], ["Xanthan Gum", "잔탄검", "점도 조절"], ["Disodium EDTA", "다이소듐이디티에이", "안정화"],
  ["Ethylhexylglycerin", "에틸헥실글리세린", "보존"], ["Cetearyl Alcohol", "세테아릴알코올", "유화"], ["Caprylic/Capric Triglyceride", "카프릴릭/카프릭트라이글리세라이드", "유연"],
  ["Dimethicone", "다이메티콘", "유연"], ["Hydrogenated Lecithin", "하이드로제네이티드레시틴", "유화"], ["Allantoin", "알란토인", "진정"], ["Tocopherol", "토코페롤", "산화 방지"]];
const ACTIVE = {
  시카: [["Centella Asiatica Extract", "병풀추출물", "진정"], ["Madecassoside", "마데카소사이드", "진정"]],
  병풀: [["Centella Asiatica Extract", "병풀추출물", "진정"]],
  어성초: [["Houttuynia Cordata Extract", "약모밀추출물", "진정"]],
  티트리: [["Melaleuca Alternifolia (Tea Tree) Leaf Oil", "티트리잎오일", "피지 조절", true]],
  녹차: [["Camellia Sinensis Leaf Extract", "녹차추출물", "항산화"]],
  쌀: [["Oryza Sativa (Rice) Extract", "쌀추출물", "미백 보조"]],
  세라마이드: [["Ceramide NP", "세라마이드엔피", "장벽 강화"], ["Cholesterol", "콜레스테롤", "장벽 강화"]],
  히알루론: [["Sodium Hyaluronate", "소듐하이알루로네이트", "보습"], ["Hyaluronic Acid", "하이알루로닉애씨드", "보습"]],
  판테놀: [["Panthenol", "판테놀", "진정"]],
  나이아신아마이드: [["Niacinamide", "나이아신아마이드", "미백"]],
  비타민C: [["Ascorbic Acid", "아스코빅애씨드", "미백", true], ["Ascorbyl Glucoside", "아스코빌글루코사이드", "미백"]],
  레티놀: [["Retinol", "레티놀", "주름 개선", true], ["Bakuchiol", "바쿠치올", "탄력"]],
  펩타이드: [["Palmitoyl Tripeptide-1", "팔미토일트라이펩타이드-1", "탄력"], ["Acetyl Hexapeptide-8", "아세틸헥사펩타이드-8", "탄력"]],
  콜라겐: [["Hydrolyzed Collagen", "가수분해콜라겐", "보습"]],
  프로폴리스: [["Propolis Extract", "프로폴리스추출물", "영양"]],
  꿀: [["Honey Extract", "꿀추출물", "보습"]],
  약쑥: [["Artemisia Princeps Leaf Extract", "쑥잎추출물", "진정"]],
  오트: [["Avena Sativa (Oat) Kernel Extract", "귀리커넬추출물", "진정"]],
  알로에: [["Aloe Barbadensis Leaf Extract", "알로에베라잎추출물", "진정"]],
  캐모마일: [["Chamomilla Recutita (Matricaria) Flower Extract", "캐모마일꽃추출물", "진정"]],
  자작나무: [["Betula Platyphylla Japonica Juice", "자작나무수액", "보습"]],
  발효: [["Galactomyces Ferment Filtrate", "갈락토미세스발효여과물", "피부결 개선"], ["Lactobacillus Ferment", "락토바실러스발효물", "장벽 강화"]],
  AHA: [["Glycolic Acid", "글라이콜릭애씨드", "각질 제거", true], ["Lactic Acid", "락틱애씨드", "각질 제거", true]],
  BHA: [["Salicylic Acid", "살리실릭애씨드", "각질 제거", true]],
  PHA: [["Gluconolactone", "글루코노락톤", "각질 제거"]],
  스쿠알란: [["Squalane", "스쿠알란", "유연"]],
  아젤라익: [["Azelaic Acid", "아젤라익애씨드", "피지 조절", true]],
  글루타치온: [["Glutathione", "글루타치온", "미백"]],
  트라넥사믹: [["Tranexamic Acid", "트라넥사믹애씨드", "미백"]],
  아데노신: [["Adenosine", "아데노신", "주름 개선"]],
  징크: [["Zinc PCA", "징크피씨에이", "피지 조절"]],
  SPF: [["Ethylhexyl Methoxycinnamate", "에틸헥실메톡시신나메이트", "자외선 차단", true], ["Titanium Dioxide", "티타늄디옥사이드", "자외선 차단"], ["Zinc Oxide", "징크옥사이드", "자외선 차단"]],
  색조: [["CI 77491", "적색산화철", "색소"], ["CI 77492", "황색산화철", "색소"], ["CI 77499", "흑색산화철", "색소"], ["Mica", "마이카", "펄"], ["Fragrance", "향료", "향", true]],
};
const ingredients = out("ingredients", ["ingredient_id", "inci_name", "name_ko", "purpose", "caution"]);
const ingId = {};
const addIng = ([inci, ko, purpose, caution]) => { if (ingId[inci]) return ingId[inci]; const id = Object.keys(ingId).length + 1; ingId[inci] = id; ingredients({ ingredient_id: id, inci_name: inci, name_ko: ko, purpose, caution: !!caution }); return id; };
BASE_ING.forEach(addIng); Object.values(ACTIVE).flat().forEach(addIng);
const KEYS = Object.keys(ACTIVE).filter((k) => !["SPF", "색조"].includes(k));

// ---- 상품 ----
const products = out("products", ["product_id", "brand_id", "category_id", "name", "line_name", "description", "list_price", "sale_percent", "volume", "skin_types", "concerns", "tone", "season", "shade_hex", "status", "is_new", "tags", "rating_avg", "review_count", "image_key", "launched_at"]);
const skus = out("skus", ["sku", "product_id", "option_name", "price_delta", "barcode"]);
const pIng = out("product_ingredients", ["product_id", "ingredient_id", "seq"]);
const allSkus = []; const skuPrice = {}; const productInfo = [];
let barcode = 8801000000000;
const addSku = (pid, n, option, delta, base) => { const sku = `${pid}-${pad(n, 2)}`; skus({ sku, product_id: pid, option_name: option, price_delta: delta, barcode: String(barcode++) }); allSkus.push(sku); skuPrice[sku] = base + delta; return sku; };
const addIngs = (pid, name, cat) => {
  const list = [...BASE_ING.slice(0, int(6, 10)).map((x) => x[0])];
  for (const k of KEYS) if (name.includes(k)) list.splice(int(2, 4), 0, ...ACTIVE[k].map((x) => x[0]));
  if (cat === "sunscreen" || name.includes("SPF")) list.splice(1, 0, ...ACTIVE.SPF.map((x) => x[0]));
  if (catGrp[cat] === "makeup") list.push(...ACTIVE.색조.map((x) => x[0]));
  list.push(...pickN(BASE_ING.slice(10).map((x) => x[0]), int(3, 6)));
  [...new Set(list)].forEach((inci, i) => pIng({ product_id: pid, ingredient_id: ingId[inci], seq: i + 1 }));
};
const launched = () => `20${int(21, 26)}-${pad(int(1, 12), 2)}-${pad(int(1, 28), 2)}`;

// 1) 사이트 상품 112개 그대로 (ID·이름·가격 동일)
let maxId = 0;
for (const p of site) {
  const n = Number(p.id.slice(1)); maxId = Math.max(maxId, n);
  products({ product_id: p.id, brand_id: brandId[p.brand], category_id: catId[p.category], name: p.name, line_name: p.line ?? null, description: null,
    list_price: p.price, sale_percent: p.salePercent, volume: p.size, skin_types: p.skinTypes, concerns: p.concerns, tone: p.tone ?? null, season: p.season ?? null,
    shade_hex: p.hex ?? null, status: p.stock === 0 ? "sold_out" : "on_sale", is_new: p.isNew, tags: p.tags, rating_avg: p.rating, review_count: p.reviews,
    image_key: imageOf[p.id] ?? null, launched_at: launched() });
  addSku(p.id, 1, p.shade ?? "기본", 0, p.price);
  addIngs(p.id, p.name, p.category);
  productInfo.push({ id: p.id, cat: p.category, grp: p.group, skin: p.skinTypes, price: p.price, soldOut: p.stock === 0, weight: p.reviews });
}

// 2) 확장 상품
const TYPE = {
  cleanser: [["폼 클렌저", 150, [12000, 22000]], ["클렌징 오일", 200, [18000, 32000]], ["클렌징 밤", 100, [19000, 34000]], ["젤 클렌저", 150, [13000, 24000]], ["클렌징 워터", 300, [14000, 23000]]],
  toner: [["토너", 200, [15000, 29000]], ["스킨", 150, [14000, 26000]], ["에센스 토너", 150, [19000, 34000]], ["밀키 토너", 200, [17000, 30000]]],
  pad: [["토너 패드", "70매", [18000, 30000]], ["필링 패드", "60매", [19000, 32000]]],
  essence: [["에센스", 100, [24000, 45000]], ["퍼스트 에센스", 150, [29000, 52000]]],
  serum: [["세럼", 30, [22000, 44000]], ["앰플", 30, [24000, 48000]], ["부스팅 세럼", 50, [28000, 52000]]],
  lotion: [["로션", 150, [16000, 30000]], ["에멀전", 120, [19000, 34000]]],
  moisturizer: [["크림", 50, [22000, 48000]], ["젤 크림", 50, [19000, 38000]], ["수분 크림", 80, [20000, 42000]], ["나이트 크림", 50, [28000, 56000]]],
  eye_cream: [["아이크림", 30, [26000, 52000]]],
  sunscreen: [["선크림 SPF50+ PA++++", 50, [15000, 28000]], ["선세럼 SPF50+", 50, [18000, 30000]], ["선스틱 SPF50+", "19g", [16000, 26000]], ["톤업 선크림 SPF50+", 50, [17000, 29000]]],
  mask: [["시트 마스크", "1매", [2500, 5000]], ["워시오프 팩", 100, [16000, 28000]], ["슬리핑 마스크", 80, [18000, 32000]]],
};
const MOD = ["수분", "진정", "포어", "브라이트", "리페어", "카밍", "데일리", "인텐시브", "마일드", "퓨어", "모이스트", "클리어", "밸런싱", "글로우", ""];
const CONCERN_BY = { 시카: ["redness", "barrier"], 병풀: ["redness"], 어성초: ["acne"], 티트리: ["acne", "pores"], 녹차: ["pores"], 쌀: ["brightening"], 세라마이드: ["barrier", "hydration"],
  히알루론: ["hydration"], 판테놀: ["barrier"], 나이아신아마이드: ["brightening", "dullness"], 비타민C: ["brightening", "dullness"], 레티놀: ["anti-aging"], 펩타이드: ["anti-aging"],
  콜라겐: ["anti-aging"], AHA: ["dullness", "pores"], BHA: ["acne", "pores"], PHA: ["dullness"], 트라넥사믹: ["brightening"], 글루타치온: ["brightening"], 아데노신: ["anti-aging"], 징크: ["acne", "pores"] };
const SKIN_BY_CONCERN = { acne: ["oily", "combination"], pores: ["oily", "combination"], redness: ["sensitive"], barrier: ["sensitive", "dry"], hydration: ["dry", "normal"], "anti-aging": ["dry", "normal"] };

const SHADES = {
  lip: [["코랄 크러시", "#f0645a", "warm", "spring"], ["피치 피즈", "#f4907a", "warm", "spring"], ["브릭 로즈", "#a6453c", "warm", "autumn"], ["시나몬 누드", "#b8735e", "warm", "autumn"],
    ["로즈 페탈", "#d9718b", "cool", "summer"], ["베리 잼", "#9c2a4f", "cool", "winter"], ["푸시아 팝", "#d1307a", "cool", "winter"], ["모브 미스트", "#b27a8e", "cool", "summer"],
    ["클래식 레드", "#c4162e", "neutral", "winter"], ["밀크티", "#c48e7c", "neutral", "autumn"], ["체리 밤", "#a3203c", "cool", "winter"], ["누드 피치", "#d99a84", "warm", "spring"]],
  cheek: [["애프리콧", "#f5a07a", "warm", "spring"], ["테라코타", "#c9694a", "warm", "autumn"], ["베이비 핑크", "#f3a6b8", "cool", "summer"], ["플럼 플러시", "#b4587a", "cool", "winter"], ["소프트 피치", "#f2b195", "neutral", "spring"], ["라벤더 핑크", "#d9a3c6", "cool", "summer"]],
  base: [["13C 스노우", "#f6e0d6", "cool", "winter"], ["17 포슬린", "#f3d9c6", "cool", "summer"], ["19 라이트 아이보리", "#efd2b8", "neutral", "summer"], ["21 내추럴 베이지", "#e8c4a2", "neutral", "spring"],
    ["21W 웜 아이보리", "#ebc59c", "warm", "spring"], ["23 샌드", "#d9ae86", "warm", "autumn"], ["25 허니", "#c89a70", "warm", "autumn"]],
  eye: [["골든 아워", "#c9945a", "warm", "autumn"], ["피치 선셋", "#e7a17a", "warm", "spring"], ["로지 토프", "#a8838a", "cool", "summer"], ["스모키 플럼", "#6e4a5c", "cool", "winter"], ["샴페인 베이지", "#d8bfa0", "neutral", "spring"]],
};
SHADES.concealer = SHADES.base; SHADES.primer = [["톤업 라벤더", "#d8cfe8", "cool", "summer"], ["그린 컬러 코렉팅", "#cfe3cf", "neutral", "summer"], ["피치 글로우", "#f2d0bd", "warm", "spring"]];
SHADES.eyeliner = [["블랙", "#1a1a1a", "neutral", "winter"], ["다크 브라운", "#3b2a22", "warm", "autumn"], ["로즈 브라운", "#6b4440", "cool", "summer"]];
SHADES.mascara = [["블랙", "#111111", "neutral", "winter"], ["브라운", "#4a3426", "warm", "autumn"]];
SHADES.brow = [["그레이 브라운", "#6b5e55", "cool", "summer"], ["내추럴 브라운", "#7a5a40", "warm", "autumn"], ["다크 브라운", "#4a3426", "neutral", "winter"]];
const MAKEUP_LINE = {
  lip: [["벨벳 립 틴트", [11000, 19000]], ["글로우 립 틴트", [12000, 20000]], ["매트 립스틱", [16000, 32000]], ["립 글로스", [12000, 22000]], ["립 밤", [9000, 16000]], ["워터 틴트", [10000, 17000]]],
  cheek: [["파우더 블러셔", [12000, 22000]], ["크림 블러셔", [14000, 24000]], ["리퀴드 블러셔", [15000, 25000]]],
  base: [["커버 쿠션 SPF50+", [24000, 38000]], ["글로우 쿠션 SPF40", [26000, 40000]], ["스킨핏 파운데이션", [28000, 48000]], ["톤업 베이스", [18000, 30000]]],
  concealer: [["리퀴드 컨실러", [14000, 26000]], ["팟 컨실러", [15000, 25000]]],
  primer: [["모공 프라이머", [18000, 30000]], ["톤업 프라이머", [17000, 29000]]],
  eye: [["아이 팔레트", [24000, 39000]], ["싱글 섀도우", [8000, 14000]], ["리퀴드 글리터", [11000, 18000]]],
  eyeliner: [["펜슬 라이너", [9000, 16000]], ["붓펜 라이너", [11000, 18000]]],
  mascara: [["볼륨 마스카라", [14000, 24000]], ["컬링 마스카라", [13000, 23000]]],
  brow: [["브로우 펜슬", [8000, 14000]], ["브로우 카라", [10000, 16000]]],
};

let nextId = maxId + 1;
const TARGET = Math.round(3000 * SCALE);
const SKIN_W = [["cleanser", 10], ["toner", 9], ["pad", 4], ["essence", 5], ["serum", 12], ["lotion", 4], ["moisturizer", 11], ["eye_cream", 3], ["sunscreen", 8], ["mask", 6]];
const MK_W = [["lip", 12], ["cheek", 5], ["base", 7], ["concealer", 3], ["primer", 2], ["eye", 5], ["eyeliner", 3], ["mascara", 3], ["brow", 2]];
const used = new Set(site.map((p) => `${p.brand}|${p.name}`));
let guard = 0;
while (nextId - maxId - 1 < TARGET - site.length && guard++ < TARGET * 20) {
  const brand = weighted(BRAND_NAMES.map((b, i) => [b, i < 16 ? 3 : 1]));
  const isSkin = rnd() < 0.68;
  if (isSkin) {
    const cat = weighted(SKIN_W); const [type, vol, range] = pick(TYPE[cat]);
    const key = pick(KEYS); const mod = pick(MOD);
    const name = [key, mod, type].filter(Boolean).join(" ").replace(/\s+/g, " ");
    if (used.has(`${brand}|${name}`)) continue; used.add(`${brand}|${name}`);
    const pid = `P${nextId++}`;
    const concerns = [...new Set([...(CONCERN_BY[key] ?? []), ...(rnd() < 0.4 ? [pick(CONCERNS)] : [])])].slice(0, 3);
    const skin = [...new Set([...concerns.flatMap((c) => SKIN_BY_CONCERN[c] ?? []), ...pickN(SKIN, int(1, 2))])].slice(0, 4);
    const price = round100(range[0] + rnd() * (range[1] - range[0]));
    const sale = weighted([[0, 6], [10, 2], [15, 1], [20, 1], [30, 0.6], [40, 0.3]]);
    const volume = typeof vol === "number" ? `${vol}mL` : vol;
    const soldOut = rnd() < 0.03;
    products({ product_id: pid, brand_id: brandId[brand], category_id: catId[cat], name, line_name: `${brand} ${key}`, description: `${key} 성분을 담은 ${type}. ${concerns.map((c) => ({ hydration: "수분", acne: "트러블", redness: "붉은기", brightening: "톤", pores: "모공", "anti-aging": "탄력", dullness: "칙칙함", barrier: "장벽" })[c]).join("·")} 고민에 맞춰 만들었어요.`,
      list_price: price, sale_percent: sale, volume, skin_types: skin, concerns, tone: null, season: null, shade_hex: null, status: soldOut ? "sold_out" : rnd() < 0.02 ? "discontinued" : "on_sale",
      is_new: rnd() < 0.12, tags: [...(rnd() < 0.08 ? ["best"] : []), ...(rnd() < 0.15 ? ["vegan"] : []), ...(rnd() < 0.1 ? ["refill"] : [])], rating_avg: (3.6 + rnd() * 1.3).toFixed(1),
      review_count: Math.floor(Math.pow(rnd(), 2.2) * 18000), image_key: null, launched_at: launched() });
    addSku(pid, 1, "기본", 0, price);
    if (typeof vol === "number" && rnd() < 0.35) addSku(pid, 2, `대용량 ${Math.round(vol * 1.8)}mL`, round100(price * 0.55), price);
    if (rnd() < 0.15) addSku(pid, 3, "기획세트 (+미니)", round100(price * 0.25), price);
    addIngs(pid, name, cat);
    productInfo.push({ id: pid, cat, grp: "skincare", skin, price, soldOut, weight: 1 + rnd() * 5 });
  } else {
    const cat = weighted(MK_W); const [line, range] = pick(MAKEUP_LINE[cat]);
    const name = line; if (used.has(`${brand}|${name}`)) continue; used.add(`${brand}|${name}`);
    const pid = `P${nextId++}`;
    const shades = pickN(SHADES[cat], Math.min(SHADES[cat].length, int(2, cat === "lip" ? 10 : 6)));
    const tones = [...new Set(shades.map((s) => s[2]))];
    const price = round100(range[0] + rnd() * (range[1] - range[0]));
    const soldOut = rnd() < 0.03;
    products({ product_id: pid, brand_id: brandId[brand], category_id: catId[cat], name, line_name: `${brand} ${line}`, description: `${shades.length}가지 컬러로 나온 ${line}.`,
      list_price: price, sale_percent: weighted([[0, 6], [10, 2], [20, 1], [30, 0.5]]), volume: cat === "lip" ? pick(["3.5g", "4g", "4.5mL"]) : cat === "base" ? pick(["15g", "30mL"]) : null,
      skin_types: pickN(SKIN, int(2, 4)), concerns: [], tone: tones.length === 1 ? tones[0] : "neutral", season: null, shade_hex: shades[0][1], status: soldOut ? "sold_out" : "on_sale",
      is_new: rnd() < 0.15, tags: rnd() < 0.08 ? ["best"] : [], rating_avg: (3.7 + rnd() * 1.2).toFixed(1), review_count: Math.floor(Math.pow(rnd(), 2.2) * 15000), image_key: null, launched_at: launched() });
    shades.forEach((s, i) => addSku(pid, i + 1, s[0], 0, price));
    addIngs(pid, name, cat);
    productInfo.push({ id: pid, cat, grp: "makeup", skin: [], price, soldOut, weight: 1 + rnd() * 5 });
  }
}

// ---- 물류센터·재고 ----
const WH = [["ICN-01", "이천 메인센터", "경기"], ["GMP-01", "김포 당일센터", "서울"], ["BSN-01", "부산 남부센터", "부산"]];
const warehouses = out("warehouses", ["warehouse_id", "name", "region"]);
WH.forEach(([warehouse_id, name, region]) => warehouses({ warehouse_id, name, region }));
const inventory = out("inventory", ["sku", "warehouse_id", "on_hand", "reserved", "safety_stock", "updated_at"]);
const soldOutPid = new Set(productInfo.filter((p) => p.soldOut).map((p) => p.id));
for (const sku of allSkus) {
  const pid = sku.split("-")[0];
  for (const [w, , , ] of WH) {
    if (w === "BSN-01" && rnd() < 0.4) continue;
    const onHand = soldOutPid.has(pid) ? 0 : w === "ICN-01" ? int(80, 1200) : int(0, 300);
    inventory({ sku, warehouse_id: w, on_hand: onHand, reserved: onHand ? int(0, Math.min(30, onHand)) : 0, safety_stock: w === "ICN-01" ? 50 : 10, updated_at: "2026-12-17T03:00:00+09:00" });
  }
}

// ---- 회원 ----
const LAST = "김이박최정강조윤장임한오서신권황안송류전홍고문양손배백허유남심노하곽성차주우구민나진지엄채원천방공현함변염여추도소석선설마길연위표명기반왕금옥육인맹제모남궁".split("");
const FIRST = ["서연", "지우", "하은", "민서", "서윤", "지민", "수아", "예린", "채원", "다은", "유진", "소율", "가은", "나연", "하린", "윤서", "지아", "수빈", "예은", "다인",
  "민준", "도윤", "서준", "지호", "하준", "예준", "주원", "시우", "지훈", "현우", "은지", "혜빈", "나영", "경현", "승호", "진호", "민혁", "희연", "소희", "보람"];
const REGION = [["서울", 19], ["경기", 26], ["인천", 6], ["부산", 6], ["대구", 5], ["광주", 3], ["대전", 3], ["울산", 2], ["세종", 1], ["강원", 3], ["충북", 3], ["충남", 4], ["전북", 3], ["전남", 3], ["경북", 5], ["경남", 6], ["제주", 1]];
const members = out("members", ["member_id", "name", "email", "birth_year", "gender", "skin_type", "concerns", "tone", "grade", "region", "marketing_ok", "joined_at"]);
const memberIds = [];
const GRADE = { VIP: "VIP", GOLD: "GOLD", SILVER: "SILVER", BASIC: "BASIC" };
for (const m of siteMembers) {
  members({ member_id: m.id, name: m.name, email: `${m.id.toLowerCase()}@example.com`, birth_year: int(1975, 2004), gender: "F", skin_type: m.skinType, concerns: m.concerns, tone: m.tone,
    grade: GRADE[m.tier?.toUpperCase()] ?? "BASIC", region: m.state, marketing_ok: rnd() < 0.6, joined_at: `${m.joined}T10:00:00+09:00` });
  memberIds.push(m.id);
}
const N_MEM = Math.round(20000 * SCALE);
for (let i = 1; i <= N_MEM; i++) {
  const id = `M${pad(100000 + i, 6)}`; memberIds.push(id);
  const g = weighted([["F", 82], ["M", 15], ["N", 3]]);
  members({ member_id: id, name: pick(LAST) + pick(FIRST), email: `user${100000 + i}@example.com`, birth_year: weighted([[int(1970, 1984), 2], [int(1985, 1994), 4], [int(1995, 2006), 5]]),
    gender: g, skin_type: rnd() < 0.7 ? pick(SKIN) : null, concerns: rnd() < 0.6 ? pickN(CONCERNS, int(1, 3)) : [], tone: rnd() < 0.45 ? pick(["warm", "cool", "neutral"]) : null,
    grade: weighted([["BASIC", 60], ["SILVER", 25], ["GOLD", 11], ["VIP", 4]]), region: weighted(REGION), marketing_ok: rnd() < 0.55,
    joined_at: `20${int(19, 26)}-${pad(int(1, 12), 2)}-${pad(int(1, 28), 2)}T${pad(int(0, 23), 2)}:${pad(int(0, 59), 2)}:00+09:00` });
}

// ---- 주문 ----
// 인기 상품 쏠림을 주기 위해 누적 가중치 테이블로 SKU를 고른다
const onSale = productInfo.filter((p) => !p.soldOut);
const cum = []; let acc = 0; for (const p of onSale) { acc += Math.sqrt(p.weight + 1); cum.push(acc); }
const skuOf = {}; for (const s of allSkus) (skuOf[s.split("-")[0]] ??= []).push(s);
const pickProduct = () => { const x = rnd() * acc; let lo = 0, hi = cum.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < x) lo = mid + 1; else hi = mid; } return onSale[lo]; };
const orders = out("orders", ["order_id", "member_id", "ordered_at", "status", "channel", "item_amount", "discount", "shipping_fee", "courier", "tracking_no"]);
const items = out("order_items", ["order_id", "line_no", "sku", "qty", "unit_price"]);
const N_ORD = Math.round(120000 * SCALE);
const COURIER = ["CJ대한통운", "롯데택배", "한진택배", "우체국택배"];
const start = Date.parse("2025-01-01T00:00:00+09:00"), end = Date.parse("2026-12-17T00:00:00+09:00");
const orderRows = [];
for (let i = 0; i < N_ORD; i++) {
  // 세일 기간(3·6·9·12월 첫 주)에 주문이 몰리게
  let t = start + rnd() * (end - start);
  const d = new Date(t); if (rnd() < 0.18) { d.setUTCMonth(pick([2, 5, 8, 11])); d.setUTCDate(int(1, 7)); t = Math.min(d.getTime(), end - 3600e3); }
  orderRows.push(t);
}
orderRows.sort((a, b) => a - b);
const day = {};
orderRows.forEach((t) => {
  const d = new Date(t + 9 * 3600e3); const ymd = d.toISOString().slice(0, 10).replace(/-/g, "");
  day[ymd] = (day[ymd] ?? 0) + 1; const oid = `O${ymd}${pad(day[ymd], 5)}`;
  const n = weighted([[1, 50], [2, 28], [3, 13], [4, 6], [5, 3]]);
  let amount = 0; const seen = new Set();
  for (let ln = 1; ln <= n; ln++) {
    const p = pickProduct(); const sku = pick(skuOf[p.id]); if (seen.has(sku)) continue; seen.add(sku);
    const qty = weighted([[1, 80], [2, 15], [3, 5]]); const unit = skuPrice[sku];
    items({ order_id: oid, line_no: seen.size, sku, qty, unit_price: unit }); amount += unit * qty;
  }
  const age = (end - t) / 86400e3;
  const status = age < 1 ? pick(["paid", "preparing"]) : age < 3 ? pick(["preparing", "shipping", "shipping"]) : weighted([["delivered", 90], ["cancelled", 5], ["returned", 3]]);
  const discount = round100(amount * weighted([[0, 6], [0.05, 2], [0.1, 1.5], [0.15, 0.5]]));
  orders({ order_id: oid, member_id: pick(memberIds), ordered_at: new Date(t).toISOString(), status, channel: rnd() < 0.68 ? "app" : "web", item_amount: amount, discount,
    shipping_fee: amount - discount >= 30000 ? 0 : 3000, courier: ["shipping", "delivered", "returned"].includes(status) ? pick(COURIER) : null,
    tracking_no: ["shipping", "delivered", "returned"].includes(status) ? String(int(100000000, 999999999)) + pad(int(0, 999), 3) : null });
});

// ---- 리뷰 ----
const reviews = out("reviews", ["product_id", "member_id", "rating", "skin_type", "body", "created_at"]);
const R_OPEN = ["", "재구매예요. ", "선물 받고 계속 써요. ", "올리브 세일 때 샀는데 ", "", "한 달 써봤어요. "];
const R_GOOD = ["흡수가 빨라서 아침에 쓰기 좋아요.", "끈적임 없이 촉촉해요.", "자극 없이 순해요.", "속건조가 덜해졌어요.", "발색이 예쁘고 오래가요.", "향이 은은해서 좋아요.", "화장이 잘 먹어요.", "트러블이 많이 진정됐어요.", "가성비 좋아요.", "용기가 깔끔해서 마음에 들어요."];
const R_BAD = ["저한텐 조금 건조했어요.", "향이 조금 강해요.", "양이 생각보다 적어요.", "지성 피부엔 살짝 무거워요.", "색이 사진보다 진해요."];
const N_REV = Math.round(80000 * SCALE);
for (let i = 0; i < N_REV; i++) {
  const p = pickProduct(); const rating = weighted([[5, 55], [4, 27], [3, 10], [2, 5], [1, 3]]);
  const body = pick(R_OPEN).replace("올리브 세일", "gyeol 세일") + (rating >= 4 ? pick(R_GOOD) + (rnd() < 0.4 ? " " + pick(R_GOOD) : "") : pick(R_BAD) + (rnd() < 0.5 ? " " + pick(R_GOOD) : ""));
  reviews({ product_id: p.id, member_id: pick(memberIds), rating, skin_type: pick(SKIN), body, created_at: new Date(start + rnd() * (end - start)).toISOString() });
}

// ---- FAQ ----
const faqTs = readFileSync(join(root, "src/data/faq.ts"), "utf8");
const faq = out("faq", ["category", "question", "answer"]);
for (const m of faqTs.matchAll(/id: "([^"]+)"[^}]*?q: "([^"]+)", a: "([^"]+)"/g)) faq({ category: m[1].split("-")[0], question: m[2], answer: m[3] });

// ---- 쓰기 ----
const summary = [];
for (const [name, { cols, rows }] of Object.entries(files)) {
  writeFileSync(join(OUT, `${name}.csv`), cols.join(",") + "\n" + rows.join("\n") + "\n");
  summary.push(`${name.padEnd(20)} ${rows.length.toLocaleString()}`);
}
console.log(summary.join("\n"));

await import("./gen-sephora.mjs"); // Sephora 상품·리뷰

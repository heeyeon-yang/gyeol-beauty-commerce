// data/raw CSV + src/data JSON → data/gyeol.db (실행할 때마다 새로 만듦): npm run db:build
import { DatabaseSync } from "node:sqlite";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readCsv } from "./lib-csv.mjs";

const at = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const RAW = { products: at("data/raw/product_info_ko.csv"), reviews: at("data/raw/reviews_ko_full.csv") };
for (const p of Object.values(RAW)) if (!existsSync(p)) { console.error(`파일 없음: ${p}\ndata/README.md를 참고해 넣어 주세요.`); process.exit(1); }
const json = (f) => JSON.parse(readFileSync(at(`src/data/${f}`), "utf8"));

const TARGET_PRODUCTS = 200; // 리뷰를 나눠 붙일 상품 수
let seed = 20261222;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const text = (v) => (v?.trim() ? v : null);
const num = (v) => (v?.trim() ? Number(v) : null);
// 한글이 있으면 번역문, 없으면 원문으로 본다. 고유명사처럼 영어로 남은 값은 원문 쪽에 들어간다.
const split = (row, cols, conv = text) => Object.fromEntries(cols.flatMap((c) => {
  const v = text(row[c]), ko = v !== null && /[가-힣]/.test(v), out = v === null ? null : conv(v);
  return [[c, ko ? null : out], [`${c}_ko`, ko ? out : null]];
}));
// "['a', 'b']" → JSON 배열
const listJson = (v) => JSON.stringify([...v.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)].map((m) => (m[1] ?? m[2]).replace(/\\(.)/g, "$1")));

const src = readCsv(RAW.products), srcReviews = readCsv(RAW.reviews);
const shop = json("products.json"), members = json("members.json"), orders = json("orders.json");

rmSync(at("data/gyeol.db"), { force: true });
const db = new DatabaseSync(at("data/gyeol.db"));
db.exec(readFileSync(at("db/schema.sql"), "utf8"));
const cache = {};
const insert = (table, row) => {
  const k = Object.keys(row);
  (cache[table + k] ??= db.prepare(`INSERT INTO ${table} (${k.join(",")}) VALUES (${k.map(() => "?").join(",")})`)).run(...Object.values(row));
};

db.exec("BEGIN");
for (const [id, name] of new Map(src.map((p) => [p.brand_id, p.brand_name]))) insert("brands", { brand_id: id, brand_name: name });
const shopBrand = new Map([...new Set(shop.map((p) => p.brand))].sort().map((n, i) => [n, `S${String(i + 1).padStart(2, "0")}`]));
for (const [name, id] of shopBrand) insert("brands", { brand_id: id, brand_name: name });

for (const p of src) insert("products", {
  product_id: p.product_id, source: "sephora", brand_id: p.brand_id,
  ...split(p, ["product_name", "primary_category", "secondary_category", "tertiary_category", "size", "variation_type", "variation_value", "variation_desc"]),
  ...split(p, ["highlights"], listJson), ingredients: text(p.ingredients),
  price_usd: num(p.price_usd), value_price_usd: num(p.value_price_usd), sale_price_usd: num(p.sale_price_usd),
  child_count: num(p.child_count), child_min_price: num(p.child_min_price), child_max_price: num(p.child_max_price),
  loves_count: num(p.loves_count), source_rating: num(p.rating), source_review_count: num(p.reviews),
  limited_edition: num(p.limited_edition), is_new: num(p.new), online_only: num(p.online_only),
  out_of_stock: num(p.out_of_stock), sephora_exclusive: num(p.sephora_exclusive),
});
for (const p of shop) insert("products", {
  product_id: p.id, source: "shop", brand_id: shopBrand.get(p.brand), product_name: p.name,
  primary_category: p.group, secondary_category: p.category, size: p.size, price_usd: p.price,
  sale_price_usd: p.salePercent ? +(p.price * (1 - p.salePercent / 100)).toFixed(2) : null,
  source_rating: p.rating, source_review_count: p.reviews, is_new: +p.isNew, out_of_stock: +(p.stock === 0),
  shop_attributes: JSON.stringify({ shape: p.shape, color: p.color, stock: p.stock, skinTypes: p.skinTypes, concerns: p.concerns, tags: p.tags, line: p.line, shade: p.shade, hex: p.hex, tone: p.tone, season: p.season }),
});

// 리뷰 분산: 쇼핑몰 세럼·크림은 모두 포함하고, 나머지는 Sephora 세럼·크림에서 고른다.
// 원본이 레티놀 세럼 리뷰라서 레티놀을 언급한 리뷰는 레티놀 상품에 먼저 붙인다.
const isRetinol = (p) => /retin|레티/i.test(`${p.product_name} ${p.ingredients} ${p.highlights}`);
const face = src.filter((p) => ["페이스 세럼", "나이트 크림"].includes(p.tertiary_category) || p.tertiary_category === "크림/모이스처라이저");
const shopFace = shop.filter((p) => ["serum", "moisturizer"].includes(p.category)).map((p) => p.id);
const half = Math.floor(TARGET_PRODUCTS / 2);
const retinolIds = shuffle(face.filter(isRetinol)).slice(0, half).map((p) => p.product_id);
const otherIds = [...shopFace, ...shuffle(face.filter((p) => !isRetinol(p))).slice(0, TARGET_PRODUCTS - retinolIds.length - shopFace.length).map((p) => p.product_id)];
// 상품마다 최소 2건씩 주고, 나머지는 치우친 가중치로 뽑아 상품별 건수가 다르게 한다.
const dealer = (ids) => {
  const queue = shuffle([...ids, ...ids]), w = ids.map(() => 0.2 + rnd() ** 2), sum = w.reduce((a, x) => a + x, 0);
  return () => { if (queue.length) return queue.pop(); let x = rnd() * sum; for (let i = 0; i < ids.length; i++) if ((x -= w[i]) < 0) return ids[i]; return ids.at(-1); };
};
const deal = { retinol: dealer(retinolIds), other: dealer(otherIds) };
const reviewer = new Map();
for (const a of shuffle([...new Set(srcReviews.map((r) => r.author_id))])) reviewer.set(a, reviewer.size + 1);

for (const r of srcReviews) {
  const product_id = deal[/retin|레티/i.test(`${r.review_title} ${r.review_text}`) ? "retinol" : "other"]();
  const t = split(r, ["review_title", "review_text", "skin_tone", "eye_color", "skin_type", "hair_color"]);
  insert("reviews", {
    review_id: num(r["Unnamed: 0"]), product_id, source_product_id: r.product_id, is_reassigned: +(product_id !== r.product_id),
    reviewer_no: reviewer.get(r.author_id), rating: num(r.rating), is_recommended: num(r.is_recommended), helpfulness: num(r.helpfulness),
    feedback_total: num(r.total_feedback_count), feedback_neg: num(r.total_neg_feedback_count), feedback_pos: num(r.total_pos_feedback_count),
    submitted_on: r.submission_time, ...t, is_translated: +(t.review_text_ko !== null),
  });
}
for (const m of members) insert("members", { member_id: m.id, name: m.name, state: m.state, tier: m.tier, skin_type: m.skinType, concerns: JSON.stringify(m.concerns), tone: m.tone, points: m.points, joined_on: m.joined });
for (const o of orders) {
  insert("orders", { order_id: o.id, member_id: o.memberId, status: o.status, ordered_on: o.orderedAt, carrier: o.carrier, eta: o.eta });
  for (const i of o.items) insert("order_items", { order_id: o.id, product_id: i.productId, qty: i.qty });
}
db.exec("COMMIT");
db.close();
console.log("data/gyeol.db 생성 완료. 검사: npm run db:check");

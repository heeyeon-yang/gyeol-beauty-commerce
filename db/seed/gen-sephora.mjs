// data/raw 의 Sephora CSV → seed/out/sephora_*.csv, reviews_sephora.csv. gen-seed.mjs 끝에서 자동 실행된다.
// 난수를 따로 써서 기존 시드 결과는 바뀌지 않는다.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readCsv } from "./lib-csv.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, "out"), RAW = join(here, "../../data/raw");
let seed = 20261222;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

const cell = (v) => { if (v === null || v === undefined) return ""; const s = String(v); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const write = (name, rows) => {
  const cols = Object.keys(rows[0]);
  writeFileSync(join(OUT, `${name}.csv`), [cols, ...rows.map((r) => cols.map((c) => r[c]))].map((r) => r.map(cell).join(",")).join("\n") + "\n");
  console.log(`${name.padEnd(20)} ${rows.length.toLocaleString()}`);
};
const text = (v) => (v?.trim() ? v : null);
const num = (v) => (v?.trim() ? Number(v) : null);
// 한글이 있으면 번역문(_ko), 없으면 원문. 받은 CSV는 번역문이 원문을 덮어써서 둘 중 하나만 있다.
const split = (row, cols, conv = (v) => v) => Object.fromEntries(cols.flatMap((c) => {
  const v = text(row[c]), ko = v !== null && /[가-힣]/.test(v), o = v === null ? null : conv(v);
  return [[c, ko ? null : o], [`${c}_ko`, ko ? o : null]];
}));
const listJson = (v) => JSON.stringify([...v.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)].map((m) => (m[1] ?? m[2]).replace(/\\(.)/g, "$1")));

const src = readCsv(join(RAW, "product_info_ko.csv")), srcReviews = readCsv(join(RAW, "reviews_ko_full.csv"));
write("sephora_products", src.map((p) => ({
  product_id: p.product_id, brand_id: p.brand_id, brand_name: p.brand_name,
  ...split(p, ["product_name", "primary_category", "secondary_category", "tertiary_category", "size", "variation_type", "variation_value", "variation_desc"]),
  ...split(p, ["highlights"], listJson), ingredients: text(p.ingredients),
  price_usd: num(p.price_usd), value_price_usd: num(p.value_price_usd), sale_price_usd: num(p.sale_price_usd),
  child_count: num(p.child_count), child_min_price: num(p.child_min_price), child_max_price: num(p.child_max_price),
  loves_count: num(p.loves_count), rating: num(p.rating), review_count: num(p.reviews),
  limited_edition: num(p.limited_edition), is_new: num(p.new), online_only: num(p.online_only), out_of_stock: num(p.out_of_stock), sephora_exclusive: num(p.sephora_exclusive),
})));
const reviews = srcReviews.map((r) => ({
  review_no: num(r["Unnamed: 0"]), product_id: r.product_id, author_no: num(r.author_id), rating: num(r.rating), is_recommended: num(r.is_recommended),
  helpfulness: num(r.helpfulness), feedback_total: num(r.total_feedback_count), feedback_neg: num(r.total_neg_feedback_count), feedback_pos: num(r.total_pos_feedback_count),
  submitted_on: r.submission_time, ...split(r, ["review_title", "review_text", "skin_tone", "eye_color", "skin_type", "hair_color"]),
}));
write("sephora_reviews", reviews);

// ---- 쇼핑몰 상품에 분산 ----
// 원본이 레티놀 세럼 한 상품의 리뷰라서 세럼·크림에만 붙이고, 레티놀을 언급한 리뷰는 레티놀·안티에이징 상품에 붙인다.
const catId = new Set(readCsv(join(OUT, "categories.csv")).filter((c) => ["serum", "moisturizer"].includes(c.code)).map((c) => c.category_id));
const shop = readCsv(join(OUT, "products.csv")).filter((p) => catId.has(p.category_id) && p.launched_at < "2026-10-01");
const onSite = (p) => p.product_id <= "P1112"; // 화면에 나오는 상품
const isRetinol = (p) => /레티/.test(p.name);
const aging = shuffle(shop.filter((p) => isRetinol(p) || p.concerns.includes("anti-aging"))).sort((a, b) => (onSite(b) || isRetinol(b)) - (onSite(a) || isRetinol(a))).slice(0, 100);
const used = new Set(aging);
const other = shuffle(shop.filter((p) => !used.has(p) && !isRetinol(p))).sort((a, b) => onSite(b) - onSite(a)).slice(0, 200 - aging.length);
// 상품마다 최소 2건, 나머지는 가중치로 뽑아 상품별 건수를 다르게 한다
const dealer = (pool) => {
  const queue = shuffle([...pool, ...pool]), w = pool.map((p) => 0.2 + rnd() ** 2 + (isRetinol(p) ? 1 : 0)), sum = w.reduce((a, x) => a + x, 0);
  return () => { if (queue.length) return queue.pop(); let x = rnd() * sum; for (let i = 0; i < pool.length; i++) if ((x -= w[i]) < 0) return pool[i]; return pool.at(-1); };
};
const dealAging = dealer(aging), dealOther = dealer(other);

const START = Date.parse("2025-01-01T00:00:00+09:00"), END = Date.parse("2026-12-17T00:00:00+09:00");
const SKIN = { 건성: "dry", 지성: "oily", 복합성: "combination", 중성: "normal" };
const pool = shuffle(readCsv(join(OUT, "members.csv")).filter((m) => m.joined_at < "2026-10-01"));
const memberOf = new Map(); // 같은 작성자는 같은 회원
write("reviews_sephora", reviews.map((r) => {
  const p = (/retin|레티/i.test([r.review_title, r.review_title_ko, r.review_text, r.review_text_ko].join(" ")) ? dealAging : dealOther)();
  if (!memberOf.has(r.author_no)) memberOf.set(r.author_no, pool[memberOf.size % pool.length]);
  const m = memberOf.get(r.author_no);
  const from = Math.max(START, Date.parse(m.joined_at), Date.parse(p.launched_at));
  return { product_id: p.product_id, member_id: m.member_id, rating: r.rating, skin_type: r.skin_type_ko ? SKIN[r.skin_type_ko] : null,
    title: r.review_title, title_ko: r.review_title_ko, body: r.review_text, body_ko: r.review_text_ko,
    created_at: new Date(from + rnd() * (END - from)).toISOString(), source: "sephora", sephora_review_no: r.review_no };
}));

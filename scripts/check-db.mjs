// DB 정합성 검사: npm run db:check (실패가 있으면 종료 코드 1)
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readCsv } from "./lib-csv.mjs";
const at = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const db = new DatabaseSync(at("data/gyeol.db"), { readOnly: true });
const one = (sql) => Object.values(db.prepare(sql).get())[0];
const json = (f) => JSON.parse(readFileSync(at(`src/data/${f}`), "utf8"));
const rawP = readCsv(at("data/raw/product_info_ko.csv")), rawR = readCsv(at("data/raw/reviews_ko_full.csv"));
const orders = json("orders.json");
let failed = 0;
const check = (name, got, want) => { const ok = got === want; if (!ok) failed++; console.log(`${ok ? "OK  " : "FAIL"} ${name}: ${got}${ok ? "" : ` (기대값 ${want})`}`); };

check("SQLite 무결성", one("PRAGMA integrity_check"), "ok");
check("외래키 위반", db.prepare("PRAGMA foreign_key_check").all().length, 0);
check("Sephora 상품 수 = CSV", one("SELECT COUNT(*) FROM products WHERE source='sephora'"), rawP.length);
check("쇼핑몰 상품 수 = JSON", one("SELECT COUNT(*) FROM products WHERE source='shop'"), json("products.json").length);
check("리뷰 수 = CSV", one("SELECT COUNT(*) FROM reviews"), rawR.length);
check("회원 수 = JSON", one("SELECT COUNT(*) FROM members"), json("members.json").length);
check("주문 수 = JSON", one("SELECT COUNT(*) FROM orders"), orders.length);
check("주문 상품 수 = JSON", one("SELECT COUNT(*) FROM order_items"), orders.reduce((a, o) => a + o.items.length, 0));

// 값이 그대로 옮겨졌는지 CSV와 한 행씩 비교
const pRow = db.prepare("SELECT COALESCE(product_name_ko, product_name) n, price_usd p, source_rating r FROM products WHERE product_id=?");
check("상품명·가격·평점이 CSV와 다른 행", rawP.filter((p) => { const d = pRow.get(p.product_id); return !d || d.n !== p.product_name || d.p !== +p.price_usd || d.r !== (p.rating ? +p.rating : null); }).length, 0);
const rRow = db.prepare("SELECT COALESCE(review_text_ko, review_text) t, rating r, source_product_id s FROM reviews WHERE review_id=?");
check("리뷰 본문·별점·원래 상품이 CSV와 다른 행", rawR.filter((r) => { const d = rRow.get(+r["Unnamed: 0"]); return !d || d.t !== r.review_text || d.r !== +r.rating || d.s !== r.product_id; }).length, 0);

console.log("\n참고 수치");
const info = (n, sql) => console.log(`- ${n}: ${JSON.stringify(db.prepare(sql).get())}`);
info("리뷰 번역", "SELECT SUM(is_translated) 번역됨, SUM(1-is_translated) 미번역 FROM reviews");
info("원문이 있는 리뷰 본문", "SELECT COUNT(review_text) 건수 FROM reviews");
info("리뷰 분산", "SELECT COUNT(*) 상품수, MIN(review_count) 최소, ROUND(AVG(review_count),1) 평균, MAX(review_count) 최대 FROM v_product_review_stats");
info("리뷰가 붙은 상품", "SELECT COUNT(DISTINCT CASE WHEN source='shop' THEN product_id END) 쇼핑몰, COUNT(DISTINCT CASE WHEN source='sephora' THEN product_id END) sephora FROM reviews JOIN products USING(product_id)");
info("한글 없는 상품명(sephora)", "SELECT COUNT(*) 건수 FROM products WHERE source='sephora' AND product_name_ko IS NULL");
console.log(failed ? `\n실패 ${failed}건` : "\n모든 검사 통과");
process.exit(failed ? 1 : 0);

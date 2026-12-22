-- 정합성 검사. 틀린 행 수(bad)가 하나라도 0이 아니면 오류로 끝난다.
-- docker compose -f db/docker-compose.yml exec -w /db db psql -U gyeol -d gyeol -f check.sql
\set ON_ERROR_STOP on
\set QUIET on
SET client_min_messages = warning;
CREATE TEMP TABLE raw_p (product_id text, product_name text, brand_id text, brand_name text, loves_count text, rating text, reviews text, size text, variation_type text, variation_value text, variation_desc text, ingredients text, price_usd text, value_price_usd text, sale_price_usd text, limited_edition text, is_new text, online_only text, out_of_stock text, sephora_exclusive text, highlights text, primary_category text, secondary_category text, tertiary_category text, child_count text, child_max_price text, child_min_price text);
CREATE TEMP TABLE raw_r (review_no text, author_id text, rating text, is_recommended text, helpfulness text, feedback_total text, feedback_neg text, feedback_pos text, submitted_on text, review_text text, review_title text, skin_tone text, eye_color text, skin_type text, hair_color text, product_id text, product_name text, brand_name text, price_usd text);
\copy raw_p FROM '/raw/product_info_ko.csv' CSV HEADER
\copy raw_r FROM '/raw/reviews_ko_full.csv' CSV HEADER

CREATE TEMP TABLE result AS
SELECT 1 AS no, 'Sephora 상품: 원본 CSV와 다르거나 빠진 행' AS item, count(*) AS bad
  FROM raw_p r FULL JOIN sephora.products p USING (product_id)
  WHERE (COALESCE(p.product_name_ko, p.product_name), p.price_usd, p.rating, p.brand_name) IS DISTINCT FROM (r.product_name, r.price_usd::numeric, r.rating::numeric, r.brand_name)
UNION ALL SELECT 2, 'Sephora 리뷰: 원본 CSV와 다르거나 빠진 행', count(*)
  FROM raw_r r FULL JOIN sephora.reviews s ON s.review_no = r.review_no::int
  WHERE (COALESCE(s.review_text_ko, s.review_text), s.rating, s.product_id, s.submitted_on) IS DISTINCT FROM (r.review_text, r.rating::int, r.product_id, r.submitted_on::date)
UNION ALL SELECT 3, '분산된 리뷰: Sephora 원본과 내용이 다르거나 빠진 행', count(*)
  FROM sephora.reviews s FULL JOIN (SELECT * FROM reviews WHERE source = 'sephora') r ON r.sephora_review_no = s.review_no
  WHERE (r.title, r.title_ko, r.body, r.body_ko, r.rating) IS DISTINCT FROM (s.review_title, s.review_title_ko, s.review_text, s.review_text_ko, s.rating)
UNION ALL SELECT 4, '분산된 리뷰: 세럼·크림이 아닌 상품에 붙은 행', count(*)
  FROM reviews r JOIN products p USING (product_id) JOIN categories c USING (category_id) WHERE r.source = 'sephora' AND c.code NOT IN ('serum', 'moisturizer')
UNION ALL SELECT 5, '분산된 리뷰: 회원 가입일이나 상품 출시일보다 빠른 행', count(*)
  FROM reviews r JOIN products p USING (product_id) JOIN members m USING (member_id) WHERE r.source = 'sephora' AND (r.created_at < m.joined_at OR r.created_at < p.launched_at)
UNION ALL SELECT 6, '주문 금액이 주문 상품 합계와 다른 주문', count(*)
  FROM orders o LEFT JOIN (SELECT order_id, sum(qty * unit_price) AS amt FROM order_items GROUP BY 1) i USING (order_id) WHERE o.item_amount IS DISTINCT FROM i.amt
UNION ALL SELECT 7, '예약 수량이 재고보다 많은 재고', count(*) FROM inventory WHERE reserved > on_hand
UNION ALL SELECT 8, 'SKU가 없는 상품', count(*) FROM products p WHERE NOT EXISTS (SELECT 1 FROM skus s WHERE s.product_id = p.product_id);
SELECT no, item, bad, CASE bad WHEN 0 THEN 'OK' ELSE 'FAIL' END AS status FROM result ORDER BY no;

SELECT source, count(*) AS reviews, count(DISTINCT product_id) AS products, count(body) AS 원문, count(body_ko) AS 번역문 FROM reviews GROUP BY 1 ORDER BY 1;
SELECT min(n) AS 상품별_최소, round(avg(n), 1) AS 평균, max(n) AS 최대 FROM (SELECT count(*) n FROM reviews WHERE source = 'sephora' GROUP BY product_id) t;
DO $$ BEGIN IF EXISTS (SELECT 1 FROM result WHERE bad > 0) THEN RAISE EXCEPTION '정합성 검사 실패'; END IF; END $$;
\echo '모든 검사 통과'

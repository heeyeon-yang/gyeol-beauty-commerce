-- 원문은 <컬럼>, 한국어 번역은 <컬럼>_ko. 원문이 없으면 NULL로 두고 번역문으로 채우지 않는다.
PRAGMA foreign_keys = ON;

CREATE TABLE brands (
  brand_id   TEXT PRIMARY KEY,
  brand_name TEXT NOT NULL
) STRICT;

CREATE TABLE products (
  product_id            TEXT PRIMARY KEY,
  source                TEXT NOT NULL CHECK (source IN ('sephora', 'shop')), -- shop = src/data/products.json 더미
  brand_id              TEXT NOT NULL REFERENCES brands(brand_id),
  product_name          TEXT,
  product_name_ko       TEXT,
  primary_category      TEXT,
  primary_category_ko   TEXT,
  secondary_category    TEXT,
  secondary_category_ko TEXT,
  tertiary_category     TEXT,
  tertiary_category_ko  TEXT,
  size                  TEXT,
  size_ko               TEXT,
  variation_type        TEXT,
  variation_type_ko     TEXT,
  variation_value       TEXT,
  variation_value_ko    TEXT,
  variation_desc        TEXT,
  variation_desc_ko     TEXT,
  highlights            TEXT CHECK (highlights IS NULL OR json_valid(highlights)),
  highlights_ko         TEXT CHECK (highlights_ko IS NULL OR json_valid(highlights_ko)),
  ingredients           TEXT,
  price_usd             REAL NOT NULL CHECK (price_usd >= 0),
  value_price_usd       REAL CHECK (value_price_usd >= 0),
  sale_price_usd        REAL CHECK (sale_price_usd >= 0 AND sale_price_usd <= price_usd),
  child_count           INTEGER,
  child_min_price       REAL,
  child_max_price       REAL,
  loves_count           INTEGER CHECK (loves_count >= 0),
  -- 원본 사이트의 집계값. reviews 테이블을 집계한 값과는 다르다.
  source_rating         REAL CHECK (source_rating BETWEEN 0 AND 5),
  source_review_count   INTEGER CHECK (source_review_count >= 0),
  limited_edition       INTEGER CHECK (limited_edition IN (0, 1)),
  is_new                INTEGER CHECK (is_new IN (0, 1)),
  online_only           INTEGER CHECK (online_only IN (0, 1)),
  out_of_stock          INTEGER CHECK (out_of_stock IN (0, 1)),
  sephora_exclusive     INTEGER CHECK (sephora_exclusive IN (0, 1)),
  shop_attributes       TEXT CHECK (shop_attributes IS NULL OR json_valid(shop_attributes)), -- 화면용 값(색상, 톤, 피부 타입 등)
  CHECK (product_name IS NOT NULL OR product_name_ko IS NOT NULL)
) STRICT;

CREATE TABLE reviews (
  review_id          INTEGER PRIMARY KEY,           -- 원본 CSV의 행 번호
  product_id         TEXT NOT NULL REFERENCES products(product_id), -- 임의로 분산한 상품
  source_product_id  TEXT NOT NULL REFERENCES products(product_id), -- 실제로 리뷰가 달렸던 상품
  is_reassigned      INTEGER NOT NULL CHECK (is_reassigned = (product_id <> source_product_id)),
  reviewer_no        INTEGER NOT NULL,              -- author_id 대신 쓰는 임의 번호
  rating             INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  is_recommended     INTEGER CHECK (is_recommended IN (0, 1)),
  helpfulness        REAL CHECK (helpfulness BETWEEN 0 AND 1),
  feedback_total     INTEGER NOT NULL,
  feedback_neg       INTEGER NOT NULL,
  feedback_pos       INTEGER NOT NULL,
  submitted_on       TEXT NOT NULL CHECK (submitted_on IS date(submitted_on)),
  review_title       TEXT,
  review_title_ko    TEXT,
  review_text        TEXT,
  review_text_ko     TEXT,
  is_translated      INTEGER NOT NULL CHECK (is_translated = (review_text_ko IS NOT NULL)),
  skin_tone          TEXT,
  skin_tone_ko       TEXT,
  eye_color          TEXT,
  eye_color_ko       TEXT,
  skin_type          TEXT,
  skin_type_ko       TEXT,
  hair_color         TEXT,
  hair_color_ko      TEXT,
  CHECK (review_text IS NOT NULL OR review_text_ko IS NOT NULL),
  CHECK (feedback_total = feedback_neg + feedback_pos)
) STRICT;
CREATE INDEX idx_reviews_product ON reviews(product_id);

CREATE TABLE members (
  member_id  TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  state      TEXT NOT NULL,
  tier       TEXT NOT NULL,
  skin_type  TEXT NOT NULL,
  concerns   TEXT NOT NULL CHECK (json_valid(concerns)),
  tone       TEXT NOT NULL,
  points     INTEGER NOT NULL CHECK (points >= 0),
  joined_on  TEXT NOT NULL
) STRICT;

CREATE TABLE orders (
  order_id    TEXT PRIMARY KEY,
  member_id   TEXT NOT NULL REFERENCES members(member_id),
  status      TEXT NOT NULL,
  ordered_on  TEXT NOT NULL,
  carrier     TEXT,
  eta         TEXT
) STRICT;

CREATE TABLE order_items (
  order_id    TEXT NOT NULL REFERENCES orders(order_id),
  product_id  TEXT NOT NULL REFERENCES products(product_id),
  qty         INTEGER NOT NULL CHECK (qty > 0),
  PRIMARY KEY (order_id, product_id)
) STRICT;

-- 분석용: 번역이 있으면 번역문, 없으면 원문
CREATE VIEW v_reviews AS
SELECT r.review_id, r.product_id, COALESCE(p.product_name_ko, p.product_name) AS product_name, b.brand_name,
       r.rating, r.is_recommended, r.submitted_on,
       COALESCE(r.review_title_ko, r.review_title) AS title, COALESCE(r.review_text_ko, r.review_text) AS body,
       r.is_translated, r.is_reassigned
FROM reviews r JOIN products p USING (product_id) JOIN brands b USING (brand_id);

CREATE VIEW v_product_review_stats AS
SELECT product_id, COUNT(*) AS review_count, ROUND(AVG(rating), 2) AS avg_rating
FROM reviews GROUP BY product_id;

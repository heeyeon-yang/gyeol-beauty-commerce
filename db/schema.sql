-- gyeol 커머스 DB (PostgreSQL 16)
-- 온프렘 PostgreSQL → AWS Aurora PostgreSQL 이관을 전제로, 표준 타입만 쓴다.
-- 상품 ID(P1001~)는 프론트 사진 매핑(src/data/images.ts)과 맞춘다.

CREATE TABLE brands (
  brand_id      serial PRIMARY KEY,
  name          text NOT NULL UNIQUE,          -- 화면 표기 (영문 또는 한글만)
  origin        text NOT NULL DEFAULT 'KR',
  launched_year int,
  is_own_brand  boolean NOT NULL DEFAULT false -- 자사 브랜드 여부
);

CREATE TABLE categories (
  category_id serial PRIMARY KEY,
  parent_id   int REFERENCES categories(category_id),
  code        text NOT NULL UNIQUE,            -- cleanser, toner, lip ...
  name        text NOT NULL,
  grp         text NOT NULL CHECK (grp IN ('skincare','makeup'))
);

CREATE TABLE products (
  product_id    text PRIMARY KEY,              -- P1001
  brand_id      int  NOT NULL REFERENCES brands(brand_id),
  category_id   int  NOT NULL REFERENCES categories(category_id),
  name          text NOT NULL,
  line_name     text,                          -- 같은 라인 묶음 (색조 호수 등)
  description   text,
  list_price    int  NOT NULL CHECK (list_price > 0),  -- 원
  sale_percent  int  NOT NULL DEFAULT 0 CHECK (sale_percent BETWEEN 0 AND 90),
  volume        text,                          -- 50mL, 5매 ...
  skin_types    text[] NOT NULL DEFAULT '{}',  -- dry, oily, combination, sensitive, normal
  concerns      text[] NOT NULL DEFAULT '{}',  -- hydration, acne, redness ...
  tone          text CHECK (tone IN ('warm','cool','neutral')),
  season        text CHECK (season IN ('spring','summer','autumn','winter')),
  shade_hex     text,
  status        text NOT NULL DEFAULT 'on_sale' CHECK (status IN ('on_sale','sold_out','discontinued')),
  is_new        boolean NOT NULL DEFAULT false,
  tags          text[] NOT NULL DEFAULT '{}',  -- best, vegan ...
  rating_avg    numeric(2,1),
  review_count  int NOT NULL DEFAULT 0,
  image_key     text,                          -- public/products/ 파일명 (없으면 일러스트)
  launched_at   date,
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_cat_idx   ON products (category_id);
CREATE INDEX products_brand_idx ON products (brand_id);
CREATE INDEX products_skin_idx  ON products USING gin (skin_types);
CREATE INDEX products_name_idx  ON products USING gin (to_tsvector('simple', name));

-- 판매 단위(SKU). 재고·주문은 SKU 기준
CREATE TABLE skus (
  sku         text PRIMARY KEY,                -- P1001-01
  product_id  text NOT NULL REFERENCES products(product_id),
  option_name text NOT NULL,                   -- 기본 / 대용량 / 21호 ...
  price_delta int  NOT NULL DEFAULT 0,
  barcode     text UNIQUE
);
CREATE INDEX skus_product_idx ON skus (product_id);

CREATE TABLE ingredients (
  ingredient_id serial PRIMARY KEY,
  inci_name     text NOT NULL UNIQUE,
  name_ko       text NOT NULL,
  purpose       text,                          -- 보습, 진정, 자외선 차단 ...
  caution       boolean NOT NULL DEFAULT false -- 민감 피부 주의 성분
);
CREATE TABLE product_ingredients (
  product_id    text REFERENCES products(product_id),
  ingredient_id int  REFERENCES ingredients(ingredient_id),
  seq           int  NOT NULL,                 -- 전성분 표기 순서
  PRIMARY KEY (product_id, ingredient_id)
);

-- 물류센터. 재고 정합성(온프렘 원본 ↔ AWS 복제본) 확인 대상
CREATE TABLE warehouses (
  warehouse_id text PRIMARY KEY,               -- ICN-01
  name         text NOT NULL,
  region       text NOT NULL
);
CREATE TABLE inventory (
  sku          text REFERENCES skus(sku),
  warehouse_id text REFERENCES warehouses(warehouse_id),
  on_hand      int NOT NULL CHECK (on_hand >= 0),
  reserved     int NOT NULL DEFAULT 0 CHECK (reserved >= 0),
  safety_stock int NOT NULL DEFAULT 10,
  updated_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (sku, warehouse_id)
);

CREATE TABLE members (
  member_id    text PRIMARY KEY,               -- M000001
  name         text NOT NULL,
  email        text NOT NULL UNIQUE,           -- 전부 example.com (가짜)
  birth_year   int,
  gender       text CHECK (gender IN ('F','M','N')),
  skin_type    text,
  concerns     text[] NOT NULL DEFAULT '{}',
  tone         text,
  grade        text NOT NULL DEFAULT 'BASIC' CHECK (grade IN ('BASIC','SILVER','GOLD','VIP')),
  region       text,
  marketing_ok boolean NOT NULL DEFAULT false,
  joined_at    timestamptz NOT NULL
);

CREATE TABLE orders (
  order_id     text PRIMARY KEY,               -- O2026120100001
  member_id    text NOT NULL REFERENCES members(member_id),
  ordered_at   timestamptz NOT NULL,
  status       text NOT NULL CHECK (status IN ('paid','preparing','shipping','delivered','cancelled','returned')),
  channel      text NOT NULL CHECK (channel IN ('web','app')),
  item_amount  int NOT NULL,
  discount     int NOT NULL DEFAULT 0,
  shipping_fee int NOT NULL DEFAULT 0,
  courier      text,
  tracking_no  text
);
CREATE INDEX orders_member_idx ON orders (member_id, ordered_at DESC);
CREATE TABLE order_items (
  order_id   text REFERENCES orders(order_id),
  line_no    int,
  sku        text NOT NULL REFERENCES skus(sku),
  qty        int NOT NULL CHECK (qty > 0),
  unit_price int NOT NULL,
  PRIMARY KEY (order_id, line_no)
);

CREATE TABLE reviews (
  review_id  bigserial PRIMARY KEY,
  product_id text NOT NULL REFERENCES products(product_id),
  member_id  text NOT NULL REFERENCES members(member_id),
  rating     int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  skin_type  text,
  title      text,                             -- 원문
  title_ko   text,                             -- 번역문
  body       text,                             -- 원문. 받은 데이터에 원문이 없으면 NULL
  body_ko    text,                             -- 번역문. 번역이 필요 없거나 안 됐으면 NULL
  created_at timestamptz NOT NULL,
  source     text NOT NULL DEFAULT 'seed' CHECK (source IN ('seed','sephora')),
  sephora_review_no int UNIQUE REFERENCES sephora.reviews(review_no),  -- 실제 상품·작성일은 이 행에 있다
  CHECK (body IS NOT NULL OR body_ko IS NOT NULL),
  CHECK ((source = 'sephora') = (sephora_review_no IS NOT NULL))
);
CREATE INDEX reviews_product_idx ON reviews (product_id);
-- 화면·챗봇용: 번역문이 있으면 번역문, 없으면 원문
CREATE VIEW review_view AS
SELECT review_id, product_id, member_id, rating, skin_type, COALESCE(title_ko, title) AS title, COALESCE(body_ko, body) AS body,
       body_ko IS NOT NULL AS is_translated, source, created_at
FROM reviews;

CREATE TABLE faq (
  faq_id   serial PRIMARY KEY,
  category text NOT NULL,                      -- 배송, 교환/반품, 회원 ...
  question text NOT NULL,
  answer   text NOT NULL
);

-- 챗봇 비용·응답시간 측정용. 라우팅 전후 비교는 이 표를 집계한다
CREATE TABLE chat_logs (
  log_id        bigserial PRIMARY KEY,
  session_id    text NOT NULL,
  member_id     text REFERENCES members(member_id),
  asked_at      timestamptz NOT NULL DEFAULT now(),
  question      text NOT NULL,
  intent        text,                          -- order, product, diagnosis ...
  route         text NOT NULL CHECK (route IN ('code','cache','small','large')),
  model_id      text,                          -- NULL = 모델 호출 없음
  input_tokens  int NOT NULL DEFAULT 0,
  output_tokens int NOT NULL DEFAULT 0,
  retried       boolean NOT NULL DEFAULT false,
  latency_ms    int NOT NULL,
  cost_usd      numeric(10,6) NOT NULL DEFAULT 0
);
CREATE INDEX chat_logs_time_idx ON chat_logs (asked_at);

-- 화면·챗봇에서 쓰는 판매가/재고 합계 뷰
CREATE VIEW product_view AS
SELECT p.*, b.name AS brand, c.code AS category, c.grp,
       round(p.list_price * (100 - p.sale_percent) / 100.0 / 100) * 100 AS sale_price,
       COALESCE((SELECT sum(i.on_hand - i.reserved) FROM skus s JOIN inventory i USING (sku) WHERE s.product_id = p.product_id), 0) AS stock
FROM products p JOIN brands b USING (brand_id) JOIN categories c USING (category_id);

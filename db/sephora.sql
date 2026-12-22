-- Sephora 상품·리뷰 (분석용). 쇼핑몰 상품과 섞이지 않게 별도 스키마에 둔다.
-- 원문은 <컬럼>, 한국어 번역은 <컬럼>_ko. 원문이 없으면 NULL로 두고 번역문으로 채우지 않는다.
CREATE SCHEMA sephora;

CREATE TABLE sephora.products (
  product_id            text PRIMARY KEY,
  brand_id              int  NOT NULL,
  brand_name            text NOT NULL,
  product_name          text,
  product_name_ko       text,
  primary_category      text,
  primary_category_ko   text,
  secondary_category    text,
  secondary_category_ko text,
  tertiary_category     text,
  tertiary_category_ko  text,
  size                  text,
  size_ko               text,
  variation_type        text,
  variation_type_ko     text,
  variation_value       text,
  variation_value_ko    text,
  variation_desc        text,
  variation_desc_ko     text,
  highlights            jsonb,
  highlights_ko         jsonb,
  ingredients           text,
  price_usd             numeric(10,2) NOT NULL CHECK (price_usd >= 0),
  value_price_usd       numeric(10,2),
  sale_price_usd        numeric(10,2) CHECK (sale_price_usd <= price_usd),
  child_count           int,
  child_min_price       numeric(10,2),
  child_max_price       numeric(10,2),
  loves_count           int,
  rating                numeric(5,4) CHECK (rating BETWEEN 0 AND 5),  -- 원본 사이트 집계값
  review_count          int,                                          -- 원본 사이트 집계값
  limited_edition       boolean,
  is_new                boolean,
  online_only           boolean,
  out_of_stock          boolean,
  sephora_exclusive     boolean,
  CHECK (product_name IS NOT NULL OR product_name_ko IS NOT NULL)
);

CREATE TABLE sephora.reviews (
  review_no       int  PRIMARY KEY,             -- CSV 행 번호
  product_id      text NOT NULL REFERENCES sephora.products(product_id),  -- 실제로 리뷰가 달린 상품
  author_no       int  NOT NULL,                -- 임의 번호 (원래 작성자 ID 아님)
  rating          int  NOT NULL CHECK (rating BETWEEN 1 AND 5),
  is_recommended  boolean,
  helpfulness     double precision CHECK (helpfulness BETWEEN 0 AND 1),
  feedback_total  int  NOT NULL,
  feedback_neg    int  NOT NULL,
  feedback_pos    int  NOT NULL,
  submitted_on    date NOT NULL,                -- 실제 작성일
  review_title    text,
  review_title_ko text,
  review_text     text,
  review_text_ko  text,
  skin_tone       text,
  skin_tone_ko    text,
  eye_color       text,
  eye_color_ko    text,
  skin_type       text,
  skin_type_ko    text,
  hair_color      text,
  hair_color_ko   text,
  CHECK (review_text IS NOT NULL OR review_text_ko IS NOT NULL),
  CHECK (feedback_total = feedback_neg + feedback_pos)
);

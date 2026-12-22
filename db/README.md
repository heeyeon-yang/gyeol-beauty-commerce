# 상품 DB (PostgreSQL 16)

챗봇 비용·응답 시간을 실제 쇼핑몰 규모에서 재기 위한 DB. 사이트 화면은 지금처럼 112개 상품만 쓰고, 챗봇 검색은 이 DB를 본다.

## 띄우기
```bash
node db/seed/gen-seed.mjs                  # db/seed/out/*.csv 생성 (1~2초)
docker compose -f db/docker-compose.yml up -d
# 접속: postgresql://gyeol:gyeol-local@localhost:5432/gyeol
```
노트북이 버거우면 `SCALE=0.2 node db/seed/gen-seed.mjs` 로 1/5 규모. 다시 만들 땐 `docker compose -f db/docker-compose.yml down -v` 후 재기동.

## 규모 (SCALE=1)
| 표 | 행 |
|---|---|
| brands / categories / ingredients | 60 / 21 / 64 |
| products / skus | 3,000 / 약 6,200 |
| inventory (물류센터 3곳) | 약 16,000 |
| members | 20,040 |
| orders / order_items | 120,000 / 약 220,000 |
| reviews | 81,000 (생성 80,000 + Sephora 1,000) |
| sephora.products / sephora.reviews | 8,494 / 1,000 |

## 표 구성
- `brands`, `categories`(2단계), `products`: 상품 기본 정보. 피부 타입·고민은 배열, 색조는 tone·shade_hex.
- `skus`: 옵션(호수·용량). 재고와 주문은 SKU 단위.
- `inventory`: SKU × 물류센터. 가용 재고 = on_hand − reserved.
- `ingredients`, `product_ingredients`: 전성분(INCI) 순서. caution=주의 성분.
- `members`, `orders`, `order_items`, `reviews`: 회원·주문·리뷰. 이메일은 전부 @example.com.
- `faq`: 캐시 경로 답변.
- `chat_logs`: 챗봇 질문별 경로(code/cache/small/large), 모델, 토큰, 지연, 비용. 측정할 때 채운다.
- `product_view`: 할인가·가용 재고를 계산한 조회용 뷰.

## 데이터 출처
- P1001~P1112는 사이트 상품(`src/data/products.json`)과 같다. 사진도 이 ID로 매핑.
- 나머지는 생성기가 만든 가상 데이터. 실제 브랜드명·이미지·실존 인물 정보는 쓰지 않는다. (예외: 아래 Sephora 데이터)
- 성분명은 INCI·식약처 표준명 표기를 따랐지만 상품별 배합은 데모 값이다.

## Sephora 리뷰·상품
`data/raw`의 CSV를 `gen-seed.mjs`가 함께 변환한다.
- `sephora.products`, `sephora.reviews`: 받은 데이터. 쇼핑몰 상품과 섞이지 않게 별도 스키마에 둔 분석용.
- `reviews`의 `source = 'sephora'`: 위 리뷰 1,000건을 쇼핑몰 세럼·크림 200개에 나눠 붙인 것.
- 원문은 `body`, 번역문은 `body_ko`처럼 컬럼을 나눴다. 받은 CSV는 번역문이 원문을 덮어쓴 상태라 번역된 600건은 원문이 NULL이고, 나머지 400건은 영어 원문만 있다. 화면·챗봇에서는 둘을 합친 `review_view`를 쓴다.

주의: **리뷰와 쇼핑몰 상품의 연결은 임의 배정이다.** 원래는 모두 레티놀 세럼 한 상품(`P443842`)의 리뷰라 상품별 만족도 분석에 쓰면 안 된다. 본문에 원래 브랜드명이 나오기도 한다. 회원과 `created_at`도 임의 값이며, 실제 작성일은 `sephora.reviews.submitted_on`에 있다.

## 정합성 검사
```bash
docker compose -f db/docker-compose.yml exec -w /db db psql -U gyeol -d gyeol -f check.sql
```
원본 CSV와 DB 비교, 주문 금액, 재고, 상품 연결을 확인한다. 하나라도 틀리면 오류로 끝난다.

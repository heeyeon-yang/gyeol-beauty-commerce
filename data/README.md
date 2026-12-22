# 데이터

원본 CSV와 DB 파일은 저장소에 올리지 않습니다(리뷰 작성자 정보, 재배포 조건 미확인). 팀 내부에서 받아 아래 위치에 넣어 주세요.

```
data/raw/product_info_ko.csv   상품 8,494개
data/raw/reviews_ko_full.csv   리뷰 1,000건
```

```bash
npm run db:build   # data/gyeol.db 생성 (Node.js 24 이상 권장, 추가 설치 없음)
npm run db:check   # 정합성 검사
```

스키마: `db/schema.sql`

## 분석할 때 주의할 점
- **리뷰와 상품의 연결은 임의 배정입니다.** 원본 리뷰는 모두 `P443842`(레티놀 세럼) 한 상품의 것입니다. 정합성 확인과 화면 데모를 위해 세럼·크림 상품에 나눠 붙였으므로 상품별 평점이나 만족도 분석에는 쓰지 마세요. 실제 상품은 `source_product_id`에 있습니다.
- 본문에 원래 브랜드명이 나오는 리뷰가 있어 배정된 상품과 내용이 어긋날 수 있습니다.
- `<컬럼>`은 원문, `<컬럼>_ko`는 번역문입니다. 받은 CSV는 번역문이 원문을 덮어쓴 상태라, 번역된 값의 원문은 NULL입니다.
- 한글이 있으면 번역문, 없으면 원문으로 분류합니다. 리뷰 번역 여부는 `is_translated`로 구분합니다.
- `source_rating`, `source_review_count`는 원본 사이트의 집계값이라 `reviews`를 집계한 값과 다릅니다.
- `author_id`는 DB에 넣지 않고 임의 번호 `reviewer_no`로 바꿨습니다.
- `source = 'shop'`인 상품과 회원, 주문은 `src/data`의 더미 데이터입니다.

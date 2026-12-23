# Dify 챗봇

| 파일 | 내용 |
| --- | --- |
| `chatbot-team-claude.yml` | 팀 확정 모델. 고급 Sonnet 5, 저가 Haiku 5.5 |
| `chatbot-test-nova.yml` | 저가 테스트용. 모든 노드 Nova 2 Lite |
| `knowledge/` | 지식베이스 문서 (상품 설명과 성분, 정책 FAQ). 가격과 재고는 API로 조회하므로 넣지 않음 |
| `annotation.csv` | 반복 질문의 고정 답변 |

두 워크플로는 흐름이 같고 모델만 다릅니다.

## 가져오기

1. 모델 공급자에서 Amazon Bedrock을 연결하고 임베딩 모델을 `amazon.titan-embed-text-v2:0`으로 설정
2. `knowledge/` 문서 2개로 지식베이스 생성 (고품질 인덱싱)
3. 스튜디오에서 DSL 파일 가져오기, **지식 검색** 노드에 지식베이스 연결
4. Annotations에서 `annotation.csv` 가져오기

사이트와는 `server/`가 중계합니다. Dify API 키는 `server/.env`에만 둡니다.

## 상담 흐름
- 사진 있음 → 질문에 "피부"가 있으면 피부 사진 분석, 아니면 퍼컬 (분기는 코드, 0원)
  - 둘 다 고급 모델(Sonnet 비전)이 JSON으로 답 → 코드가 검증해서 사이트 카드(점수 막대, 색 팔레트)로
- 없으면 질문 분류(Haiku) →
  - 피부 진단(Haiku 문진) / 사진 요청(고정 답, 0원)
  - 상품 추천: 조건 추출(Haiku) → 상품 API → 코드 필터(가격·재고는 코드가 계산) → 추천(Haiku, 코드가 거른 5개 중 고르기)
  - 성분·정책: 지식 검색 → 답변(Haiku, 문서 밖은 상담원 안내)
  - 주문: 로그인 확인 → 주문 API → 코드가 본인 건만 정리 (LLM 0원)
  - 상담원 연결: 대화 요약(Haiku)
  - 기타(Haiku)
- 고가 모델은 "사진을 보고 판단"하는 자리에만. 글로 된 질문은 전부 저가.

# gyeol chat API

상담 질문을 **코드 → 저가(Haiku 5.5) → 고급(Sonnet 5)** 순서로 처리하는 백엔드. 로컬 서버와 AWS Lambda 둘 다 같은 코드.

```
질문 → 입력 가드 → 코드(FAQ·주문번호, 비용 0)
     → 저가: 의도 분류 JSON  ── 형식 깨지면 1회 재시도 → 그래도 실패면 규칙 분류
     → 단순(재고·검색)      → 저가가 검색 결과로 답변
     → 판단(추천·비교·클레임) → 고급이 JSON으로 판단
                              └ need_info 반환 시 코드가 그 항목만 조회 → 고급 재판단 (1회)
     → 세션 비용 상한 초과 시 고급 대신 저가 + 상담원 연결 안내
```

| 파일 | 역할 |
|---|---|
| `src/rules.ts` | 입력 가드, 코드 단계(FAQ·주문 조회) |
| `src/prompts.ts` | 분류·저가·고급 프롬프트 (출력 JSON 고정) |
| `src/pipeline.ts` | 전체 흐름, 재시도, need_info 루프, 목업 응답 |
| `src/llm.ts` | Bedrock Converse 호출 (mock 모드면 호출 안 함) |
| `src/data.ts` | 더미 데이터 + 조회 툴 (나중에 DynamoDB·벡터 검색으로 교체) |
| `src/dify.ts` | `AI_MODE=dify`면 상담 흐름을 노트북 Dify 챗플로우에 맡기고 결과만 변환 (`../dify/README.md`) |
| `src/handler.ts` | Lambda 진입점, CloudWatch 경로별 지표(EMF) 기록 |
| `src/local.ts` | 로컬 서버 `localhost:8787/chat` |
| `src/selftest.ts` | 대표 질문 10개로 경로·비용 점검 |

## 실행 (Windows PowerShell은 npm 대신 npm.cmd)
```bash
cd server
npm install
copy .env.example .env   # 맥/리눅스는 cp
npm run dev              # localhost:8787/chat (기본 AI_MODE=mock, 비용 0)
npm test                 # 경로·비용 요약 출력
```
프론트에서 쓰려면 루트에 `.env.local` 만들고 `NEXT_PUBLIC_CHAT_API=http://localhost:8787/chat` 넣은 뒤 `npm run dev` 재시작.

## 실제 Bedrock 켜기
1. 팀 AWS 계정 Bedrock 콘솔에서 Haiku 5.5, Sonnet 5 모델 액세스 신청
2. `.env`에 `AI_MODE=bedrock`, `LOW_MODEL_ID`, `HIGH_MODEL_ID` (Haiku는 global 교차 리전 추론 프로파일 ID) 입력
3. 로컬에선 `aws configure`로 자격 증명. 단가(`*_PRICE_*`)도 가격 페이지 보고 교체
4. AWS Budgets 일 예산 알람 먼저 걸기

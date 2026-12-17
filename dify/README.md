# Dify 챗봇 (결 AI 상담)

| 파일 | 내용 |
| --- | --- |
| `chatbot-test-nova.yml` | 저가 테스트용. 모든 노드 Nova 2 Lite (Claude 막힌 개인 계정용) |
| `chatbot-team-claude.yml` | 팀 확정 모델. 고급 자리 Sonnet 5, 저가 자리 Haiku 5.5 |
| `knowledge/` | 지식베이스 문서 (상품 설명·성분, 정책 FAQ). 가격·재고는 일부러 뺌 |
| `annotation.csv` | 반복 질문 고정 답변 (Annotation Reply) |

두 yml은 흐름·노드 id가 같고 모델만 달라요. 저가 버전으로 흐름을 다 맞춘 뒤 팀 계정에서 Claude 버전으로 바꾸면 돼요.

## 사이트에 붙이기 (로컬)
브라우저에 Dify 키를 넣으면 노출돼서 `server/`가 중계해요. 키는 `server/.env`에만 둬요(깃에 안 올라감).

1. Dify 앱 왼쪽 **API 접근** → API 키 만들기
2. `server/.env`
   ```
   AI_MODE=dify
   DIFY_API_URL=http://localhost/v1
   DIFY_API_KEY=app-...
   ```
3. `cd server && npm install && npm run dev` (localhost:8787/chat)
4. 루트 `.env.local`에 `NEXT_PUBLIC_CHAT_API=http://localhost:8787/chat` → 루트에서 `npm run dev`
5. localhost:3000에서 챗 사용. 헤더의 데모 회원이 그대로 `member_id`로 넘어가서 주문 조회가 됨(로그인 기능 불필요)
6. 시연 정보 토글을 켜면 Dify가 실제로 지난 노드, 토큰, 비용, 응답 시간이 보임

GitHub Pages 사이트는 노트북 Dify에 닿지 않아서 기존 데모 라우터로 돌아가요. 공개 시연은 Dify를 EC2에 올리고 `server/`를 Lambda로 배포한 뒤 `NEXT_PUBLIC_CHAT_API`만 바꾸면 돼요.

---

## 노트북에 Dify 띄우기

비용: Dify는 노트북이라 0원. 돈이 드는 건 Bedrock 호출뿐 (Nova 2 Lite는 질문 한 번에 1원 안팎, 사진 진단도 몇 원 수준).

## 1. Dify 띄우기 (VS Code 터미널, bash)
```bash
cd /c/Dev/Projects
git clone --depth 1 https://github.com/langgenius/dify.git
cd dify/docker
cp .env.example .env
sed -i "s/^DIFY_AGENT_LOCAL_SANDBOX_AUTH_TOKEN=.*/DIFY_AGENT_LOCAL_SANDBOX_AUTH_TOKEN=$(openssl rand -hex 32)/" .env
docker compose up -d
```
- 처음엔 이미지 받느라 10~20분. 다음부턴 1분.
- http://localhost/install → 관리자 계정 만들기 (노트북 안에서만 씀)
- 끌 때: `docker compose down` (데이터 남음), 다시 켤 때: `docker compose up -d`

## 2. AWS 예산 알람 먼저 (무료)
AWS 콘솔 → Billing → Budgets → 예산 생성 → 월 비용 예산 1만 원(약 $7) → 80% 도달 시 이메일

## 3. Bedrock 키 만들기
1. IAM → 사용자 생성(예: dify-test) → 권한 없이 생성 → 그 사용자 → 권한 추가 → 인라인 정책 → JSON에 아래 붙여넣기
```json
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Action":["bedrock:InvokeModel","bedrock:InvokeModelWithResponseStream"],"Resource":"*"}]}
```
2. 그 사용자 → 보안 자격 증명 → 액세스 키 만들기 → 키 두 개 복사 (깃·노션에 절대 올리지 않기)
3. Bedrock 콘솔 → Playground에서 Claude 한 번 열기 → Anthropic 사용 목적 양식 제출 (처음 한 번만)

## 4. Dify에 Bedrock 연결
1. 오른쪽 위 프로필 → 설정 → 모델 공급자 (또는 Plugins → Marketplace) → **Amazon Bedrock** 설치
2. Bedrock 설정: 인증 방식 **Access Key**, 키 두 개, 리전 `us-east-1` (Nova 버전 기준. 팀 Claude 버전은 팀이 정한 리전)
3. 설정 → 모델 공급자 → 시스템 모델 설정 → 임베딩 모델: **amazon.titan-embed-text-v2:0**

## 5. 지식베이스 만들기
상단 **지식(Knowledge)** → 지식 만들기 → 파일 2개 업로드
- `knowledge/상품-설명-성분.md`, `knowledge/정책-FAQ.md`
- 인덱싱: 고품질, 임베딩 Titan V2 → 저장 (가격·재고는 일부러 안 넣음)

## 6. 챗봇 가져오기
1. 스튜디오 → DSL 파일 가져오기 → **`chatbot-test-nova.yml`** (지금 계정은 Claude가 막혀 있어서 Nova 2 Lite 버전)
   - Claude가 열리면 `chatbot-team-claude.yml`(Haiku 5.5 / Sonnet 5)로 바꾸면 됨. 흐름은 똑같고 모델만 다름
2. 모델은 미리 채워 둠. 빨간 표시가 남으면 그 노드에서 모델만 다시 고르기 (Nova는 cross-region을 geographic + 리전 us-east-1로 써야 함. global이면 플러그인이 "unknown model prefix amazon" 에러)
3. **지식 검색** 노드 클릭 → 지식 추가 → 5번에서 만든 지식베이스 선택

## 7. 고정 답변 (Annotation Reply)
앱 왼쪽 메뉴 **Annotations** → 오른쪽 위 설정에서 고정 답변 켜기 (임베딩 Titan V2, 유사도 0.9) → 대량 가져오기 → `annotation.csv`
→ "배송비 얼마예요?" 같은 질문은 워크플로를 타지 않고 바로 답함 (LLM 0원)

## 8. 테스트 (오른쪽 위 Preview)
대화 시작 전 `데모 로그인 회원 ID`에 `M002` 입력 (비우면 비로그인)

| 질문 | 확인할 것 |
| --- | --- |
| 얼굴 사진 올리기 | 퍼컬 진단 (Sonnet 비전) |
| 사진 + "피부 분석해 주세요" | 피부 점수 6개 (Sonnet 비전) |
| 피부 타입 진단해 주세요 | 질문 4개 → 진단 |
| 민감성 피부 3만 원 이하 선크림 추천해 주세요 | 조건 추출 → 상품 조회 → 추천, 가격·재고 기준 시각 |
| 봄 웜톤 립 추천해 주세요 | 계절·톤으로 색조 추천, 품절 표시 |
| 시카 카밍 토너 성분 알려 주세요 | 지식베이스 근거로 답 |
| 내 주문 어디까지 왔어요? | M002 주문만 (ID 비우면 로그인 안내) |
| 받은 크림 쓰고 얼굴이 따가워요 | 상담원 연결 + 전달 요약 |
| 배송비 얼마예요? | 고정 답변 (워크플로 안 탐) |

각 답변 아래 실행 기록(⏱)을 누르면 어떤 갈래로 갔는지, 노드별 토큰·시간이 보임 → 라우팅 비교 캡처용.

## 흐름 요약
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

## 비용 안전장치 (server/)
- 하루 AI 비용 한도 `DAILY_BUDGET_USD`(기본 $1), 하루 사진 분석 `DAILY_PHOTO_LIMIT`(50), IP당 분당 질문 `RATE_PER_MINUTE`(15). 넘으면 모델을 안 부르고 안내 문구
- 사진은 긴 변 1024px로 줄여서 보냄 (이미지 토큰 = 비용)
- 전화번호·이메일·카드·주민번호는 모델에 보내기 전에 코드로 가림
- 데모 API = GitHub에 있는 결 사이트의 products.json / orders.json. 실서비스면 글로벌몰 상품·주문 API로 주소만 바꿈.

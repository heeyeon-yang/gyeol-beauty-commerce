# gyeol — 글로벌 K-뷰티몰 + 비용 효율 AI 상담

팀 프로젝트 "B. 서비스) 비용 효율 AI 상담 챗봇" 데모. 모든 상품·회원·주문은 더미 데이터.

## 화면
- `/` 메인: 랭킹, 카테고리, 피부 타입별 쇼핑, AI Beauty Lab 진입
- `/products` 목록 (카테고리·피부 타입 필터, 정렬) / `/products/[id]` 상세 (색조 쉐이드 선택, 내 피부·톤 적합도)
- `/skin-test` 피부 타입 진단 7문항 → 타입·고민 → 5단계 루틴 추천 (규칙 기반, AI 비용 0)
- `/color-match` 셀카 업로드 → 브라우저에서 피부색 Lab 값으로 웜/쿨·시즌 추정 → 립·치크·베이스·아이 추천 (AI 비용 0, 사진 서버 전송 없음)
- 우측 하단 Beauty Chat: 질문 분류 → FAQ 캐시 / 소형 모델 / 대형 모델 라우팅. `Ops` 토글로 경로·근거·예상 비용·절감률 표시

## AI 비용 구조
| 기능 | 처리 | 비용 |
|---|---|---|
| FAQ (배송비, 반품 등) | 캐시 답변 | 0 |
| 주문·재고 조회 | DB 조회 + 소형 모델이 문장만 생성 | 매우 낮음 |
| 추천·불만·애매한 질문 | 대형 모델 | 높음 |
| 피부 진단, 퍼스널 컬러 | 규칙/브라우저 계산 | 0 |

단가는 `src/lib/router.ts`의 `RATES` (가정치). 지금은 브라우저에서 같은 라우터로 목업 응답을 만들고, `NEXT_PUBLIC_CHAT_API`에 Lambda URL을 넣으면 실제 백엔드를 호출.

## 로컬에서 보기 (VS Code)
```bash
git clone https://github.com/heeyeon-yang/gyeol-beauty-commerce.git
cd gyeol-beauty-commerce
npm install
npm run dev          # http://localhost:3000 , 저장하면 화면 바로 반영
```
Node.js 20 이상 필요.

## 챗봇 백엔드까지 같이 보기
터미널 2개:
```bash
# 1) 챗봇 API (server/README.md 참고, 기본 목업 모드라 비용 0)
cd server && npm install && npm run dev
# 2) 프론트: 루트에 .env.local 만들고 NEXT_PUBLIC_CHAT_API=http://localhost:8787/chat
npm run dev
```
챗봇 Ops 토글을 켜면 단계별로 어떤 모델이 처리했는지(classify → judge 등) 보여요.
API 주소가 없으면(GitHub Pages) 브라우저 안 데모 라우터로 동작.

## 배포
- GitHub Pages: main에 푸시하면 `.github/workflows/pages.yml`이 자동 배포 (https://heeyeon-yang.github.io/gyeol-beauty-commerce/)
- AWS: `npm run build` → `out/`을 S3 + CloudFront에 업로드 (basePath 없이)

## 기타 명령
```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # out/ 에 정적 파일 생성 → S3 + CloudFront 배포
node scripts/gen-data.mjs   # 더미 데이터 재생성
```

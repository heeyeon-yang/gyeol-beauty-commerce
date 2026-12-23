<div align="center">

# gyeol

AI 상담 챗봇을 포함한 뷰티 커머스 웹 애플리케이션

[데모 보기](https://heeyeon-yang.github.io/gyeol-beauty-commerce/)

![Next.js 15](https://img.shields.io/badge/Next.js_15-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL_16-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Dify](https://img.shields.io/badge/Dify-155EEF?style=flat-square)
![Amazon Bedrock](https://img.shields.io/badge/Amazon_Bedrock-01A88D?style=flat-square)

<img src="docs/main.jpg" alt="gyeol 메인 화면" width="860">

</div>

## 주요 기능

| 기능 | 설명 |
|---|---|
| AI 상담 | 상품 추천, 성분과 정책 문의, 주문 조회를 채팅으로 처리 |
| 피부 타입 진단 | 문항 7개로 피부 타입과 고민을 파악하고 루틴 추천 |
| 퍼스널 컬러 | 사진의 피부색을 분석해 어울리는 색조 추천 |
| 쇼핑몰 | 피부 타입별 상품 랭킹, 목록과 상세 |

## AI 상담 구조

모든 질문을 비싼 모델로 보내지 않고, 질문 유형에 따라 처리 방법을 나눠 비용을 줄입니다.

```mermaid
flowchart LR
    Q[고객 질문] --> C{질문 분류}
    C -->|배송비, 주문 조회| A[코드로 처리]
    C -->|재고, 상품 검색| B[저가 모델]
    C -->|판단이 필요한 질문| D[고급 모델]
    A --> R[답변]
    B --> R
    D --> R
```

## 폴더 구조

| 폴더 | 내용 |
|---|---|
| `src`, `public` | 쇼핑몰 화면 |
| [`server`](server) | AI 상담 API |
| [`dify`](dify) | Dify 챗봇 워크플로와 지식베이스 |
| [`db`](db) | PostgreSQL 스키마와 초기 데이터 생성 |
| [`data`](data) | 상품과 리뷰 원본 CSV |

회원과 주문은 모두 가상 데이터입니다.

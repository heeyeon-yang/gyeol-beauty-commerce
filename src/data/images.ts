// 상품 사진 등록: public/products/ 에 파일을 넣고 상품 ID 또는 상품명 → 파일명을 적는다.
// 사진이 없는 상품은 일러스트로 나온다.
const ids = (list: string[], file: string) => Object.fromEntries(list.map((k) => [k, file]));
export const PRODUCT_IMAGES: Record<string, string> = {
  "세라마이드 장벽 크림": "soma-barrier-cream.jpg",
  "세라마이드 장벽 크림 대용량": "soma-barrier-cream.jpg",
  "워터밤 젤 크림": "alba-gel-cream.jpg",
  "워터밤 젤 크림 대용량": "alba-gel-cream.jpg",
  "그린티 하이드로 세럼": "verde-serum.jpg",
  "그린티 하이드로 세럼 대용량": "verde-serum.jpg",
  ...ids(["P1102", "P1103", "P1104", "P1105", "P1106", "P1107", "P1108"], "aura-foundation.jpg"),
  ...ids(["P1065", "P1085"], "../hero/swatch-red.jpg"),
  ...ids(["P1095"], "../hero/swatch-peach.jpg"),
};

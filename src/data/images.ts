// 상품 사진 등록: public/products/ 에 파일을 넣고 상품 ID → 파일명을 적는다.
// 사진이 없는 상품은 일러스트로 나온다. 이름·가격은 scripts/gen-data.mjs 의 OVERRIDES 에서 사진에 맞춘다.
const ids = (list: string[], file: string) => Object.fromEntries(list.map((k) => [k, file]));
export const PRODUCT_IMAGES: Record<string, string> = {
  ...ids(["P1001", "P1002"], "olo-lineup.webp"),
  ...ids(["P1021", "P1022"], "verde-serum.webp"),
  ...ids(["P1035", "P1036"], "soma-barrier-cream.webp"),
  ...ids(["P1037", "P1038"], "alba-gel-cream.webp"),
  ...ids(["P1079"], "elan-vital.webp"),
  ...ids(["P1096", "P1097", "P1098", "P1099", "P1100", "P1101"], "plan-cushion.webp"),
  ...ids(["P1043", "P1044"], "soma-sun.webp"),
  ...ids(["P1091", "P1092", "P1093", "P1094", "P1095"], "jade-blush.jpg"),
  ...ids(["P1102", "P1103", "P1104", "P1105", "P1106", "P1107", "P1108"], "aura-foundation.webp"),
  ...ids(["P1061"], "lip-nude.jpg"),
  ...ids(["P1065", "P1085"], "lip-tint.webp"),
};
export const HAS_PHOTO = (id: string) => id in PRODUCT_IMAGES;

// 호버하면 보여줄 질감·발색 컷: 상품 ID → 파일명 (public/products/). 예: P1035: "soma-texture.jpg"
export const PRODUCT_HOVER: Record<string, string> = {
  ...ids(["P1035", "P1036"], "soma-cream-texture.webp"),
  ...ids(["P1043", "P1044"], "soma-sun-texture.webp"),
  ...ids(["P1037", "P1038"], "alba-texture.webp"),
  ...ids(["P1021", "P1022"], "verde-texture.webp"),
  ...ids(["P1001", "P1002"], "olo-texture.webp"),
  ...ids(["P1102", "P1103", "P1104", "P1105", "P1106", "P1107", "P1108"], "aura-texture.webp"),
  ...ids(["P1065", "P1085"], "lip-tint-texture.webp"),
  ...ids(["P1096", "P1097", "P1098", "P1099", "P1100", "P1101"], "plan-cushion-texture.webp"),
  ...ids(["P1091", "P1092", "P1093", "P1094", "P1095"], "jade-blush-texture.webp"),
};

export const HAS_HOVER = (id: string) => id in PRODUCT_HOVER && id in PRODUCT_IMAGES;

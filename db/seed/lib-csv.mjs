import { readFileSync } from "node:fs";
// 따옴표 안의 쉼표와 줄바꿈을 처리하는 CSV 파서
export function readCsv(path) {
  const t = readFileSync(path, "utf8").replace(/^\uFEFF/, "");
  const rows = [];
  let row = [], f = "", quoted = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (quoted) {
      if (c !== '"') f += c;
      else if (t[i + 1] === '"') { f += '"'; i++; }
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; }
    else if (c !== "\r") f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [head, ...body] = rows;
  body.forEach((r, i) => { if (r.length !== head.length) throw new Error(`${path}: ${i + 2}번째 레코드의 컬럼 수가 다름`); });
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}

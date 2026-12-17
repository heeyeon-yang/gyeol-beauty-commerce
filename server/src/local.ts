// 로컬 개발 서버: http://localhost:8787/chat
import { createServer } from "node:http";
import { existsSync, readFileSync } from "node:fs";

// server/.env 읽기 (있을 때만)
if (existsSync(".env")) for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
  if (m && m[2] && !(m[1] in process.env)) process.env[m[1]] = m[2];
}
const { config } = await import("./config.js");
const { handler } = await import("./handler.js");

createServer(async (req, res) => {
  let body = "";
  for await (const c of req) body += c;
  if (!req.url?.startsWith("/chat")) { res.writeHead(404).end(); return; }
  const r = await handler({ requestContext: { http: { method: req.method, sourceIp: req.socket.remoteAddress } }, body });
  res.writeHead(r.statusCode, r.headers).end(r.body);
}).listen(config.port, () => console.log(`gyeol chat api → http://localhost:${config.port}/chat  (AI_MODE=${config.mode})`));

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 4174;
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8" };

http.createServer((req, res) => {
  const urlPath = new URL(req.url, `http://${req.headers.host || "localhost"}`).pathname;
  if (urlPath === "/health") {
    res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify({ ok: true, app: "TazaAula AI" }));
  }
  let relative;
  try { relative = decodeURIComponent(urlPath === "/" ? "/index.html" : urlPath); }
  catch { res.writeHead(400); return res.end("Сұраным пішімі дұрыс емес."); }
  const file = path.resolve(ROOT, `.${relative}`);
  if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end("Forbidden"); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }); return res.end("Файл табылмады."); }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "x-content-type-options": "nosniff" });
    res.end(data);
  });
}).listen(PORT, "0.0.0.0", () => console.log(`TazaAula AI: http://localhost:${PORT}`));

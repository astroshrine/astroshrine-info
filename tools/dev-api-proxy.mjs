// Local development only: the backend's CORS allows https://*.astroshrine.in, so a page on localhost cannot read
// /v1/horoscope/daily. This forwards that one public GET and adds the CORS header. panchang.js uses it only when the
// page is served from localhost. Run: npm run dev (starts it next to the static server).
import http from "node:http";

const BACKEND = "https://app-backend-production-a782.up.railway.app";
const PORT = 3011;

http.createServer(async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    if (req.method !== "GET" || !req.url.startsWith("/v1/horoscope/daily")) {
        res.writeHead(404).end();
        return;
    }
    try {
        const r = await fetch(BACKEND + req.url);
        res.writeHead(r.status, { "Content-Type": r.headers.get("content-type") || "application/json" });
        res.end(Buffer.from(await r.arrayBuffer()));
    } catch (e) {
        res.writeHead(502, { "Content-Type": "application/json" }).end(JSON.stringify({ error: String(e) }));
    }
}).listen(PORT, () => console.log(`dev API proxy on http://localhost:${PORT}`));
